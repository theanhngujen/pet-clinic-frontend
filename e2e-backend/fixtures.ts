import { randomInt, randomUUID } from "node:crypto";
import { test as base } from "@playwright/test";
import type {
  ClinicResponse,
  CreateClinicRequest,
  CreateCustomerRequest,
  CreateMedicineRequest,
  CreateServiceRequest,
  CreateStaffMemberRequest,
  CustomerResponse,
  MedicineResponse,
  OpeningHoursDay,
  PetResponse,
  ServiceCategoryResponse,
  ServiceResponse,
  SlotCapacitiesResponse,
  StaffMemberResponse,
  StaffSignInRequest,
  VeterinarianResponse,
  VisitResponse,
} from "../src/api/generatedTypes";
import { type Api, signInToApi } from "./api";
import { readEnvironment } from "./environment";

interface Prepared {
  admin: StaffSignInRequest;
  asAdmin: Api;
  clinic: ClinicResponse;
  /** A Customer Service Staff member of the Clinic. */
  frontDesk: StaffSignInRequest;
  asFrontDesk: Api;
  /** Creates a Customer with this phone number at the front desk, as a colleague would. */
  createCustomer: (phoneNumber: string) => Promise<CreateCustomerRequest>;
  /** A Veterinarian of the Clinic. */
  veterinarian: StaffSignInRequest;
  /** Can be booked at the Clinic every day of the week. */
  serviceCategory: ServiceCategoryResponse;
  /** Services of that category: at one price, by Weight Tier, and one that needs anesthesia. */
  services: { fixed: ServiceResponse; byWeight: ServiceResponse; anesthetized: ServiceResponse };
  medicine: MedicineResponse;
  /** Completes a Visit that is charged for the Service at one price and 10 times the Medicine. */
  completeVisit: () => Promise<VisitResponse>;
}

const DAYS: OpeningHoursDay["dayOfWeek"][] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

/** Prepares a Clinic and its staff through the REST API, with names that no other run has used. */
export const test = base.extend<object, Prepared>({
  admin: [async ({}, use) => use(readEnvironment().admin), { scope: "worker" }],
  asAdmin: [
    async ({ admin }, use) => use(await signInToApi(readEnvironment().apiUrl, admin)),
    { scope: "worker" },
  ],
  clinic: [
    async ({ asAdmin }, use) => {
      const clinic: CreateClinicRequest = {
        name: `Pet Health ${randomUUID()}`,
        address: "1 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
        phone: "028 3822 0000",
      };
      await use(await asAdmin.post("/api/v1/clinics", clinic));
    },
    { scope: "worker" },
  ],
  frontDesk: [
    async ({ asAdmin, clinic }, use) =>
      use(await createStaffMember(asAdmin, clinic, "CUSTOMER_SERVICE_STAFF")),
    { scope: "worker" },
  ],
  asFrontDesk: [
    async ({ frontDesk }, use) => use(await signInToApi(readEnvironment().apiUrl, frontDesk)),
    { scope: "worker" },
  ],
  createCustomer: [
    async ({ asFrontDesk }, use) => {
      await use(async (phoneNumber) => {
        const customer: CreateCustomerRequest = { name: `Hoa ${randomUUID()}`, phoneNumber };
        await asFrontDesk.post("/api/v1/customers", customer);
        return customer;
      });
    },
    { scope: "worker" },
  ],
  veterinarian: [
    async ({ asAdmin, clinic }, use) =>
      use(await createStaffMember(asAdmin, clinic, "VETERINARIAN")),
    { scope: "worker" },
  ],
  serviceCategory: [
    async ({ asAdmin, clinic }, use) => {
      const category = await asAdmin.post<ServiceCategoryResponse>("/api/v1/service-categories", {
        name: `Khám bệnh ${randomUUID()}`,
      });
      const path = `/api/v1/clinics/${clinic.id}`;
      const { version } = await asAdmin.get<SlotCapacitiesResponse>(`${path}/slot-capacities`);
      const opened = await asAdmin.put<{ version: number }>(`${path}/opening-hours`, {
        days: DAYS.map((dayOfWeek) => ({ dayOfWeek, opensAt: "08:00", closesAt: "18:00" })),
        version,
      });
      await asAdmin.put(`${path}/slot-capacities`, {
        slotCapacities: [{ serviceCategoryId: category.id, capacity: 2 }],
        version: opened.version,
      });
      await use(category);
    },
    { scope: "worker" },
  ],
  services: [
    async ({ asAdmin, serviceCategory }, use) => {
      const create = (
        name: string,
        details: Omit<CreateServiceRequest, "name" | "serviceCategoryId">,
      ) =>
        asAdmin.post<ServiceResponse>("/api/v1/services", {
          name: `${name} ${randomUUID()}`,
          serviceCategoryId: serviceCategory.id,
          ...details,
        });
      await use({
        fixed: await create("Khám", { price: 150_000 }),
        byWeight: await create("Tắm", {
          weightTiers: [
            { minWeightKg: 0, maxWeightKg: 5, price: 200_000 },
            { minWeightKg: 5, maxWeightKg: null, price: 300_000 },
          ],
        }),
        anesthetized: await create("Cạo vôi răng", { price: 800_000, requiresAnesthesia: true }),
      });
    },
    { scope: "worker" },
  ],
  medicine: [
    async ({ asAdmin }, use) => {
      const medicine: CreateMedicineRequest = { name: `Amoxicillin ${randomUUID()}`, price: 5_000 };
      await use(await asAdmin.post("/api/v1/medicines", medicine));
    },
    { scope: "worker" },
  ],
  completeVisit: [
    async ({ asFrontDesk, clinic, veterinarian, services, medicine }, use) => {
      const asVeterinarian = await signInToApi(readEnvironment().apiUrl, veterinarian);
      const atClinic = `/api/v1/clinics/${clinic.id}`;
      await use(async () => {
        const customer = await asFrontDesk.post<CustomerResponse>("/api/v1/customers", {
          name: `Hoa ${randomUUID()}`,
          phoneNumber: randomPhoneNumber(),
        });
        const pet = await asFrontDesk.post<PetResponse>(`/api/v1/customers/${customer.id}/pets`, {
          name: "Mochi",
          species: "DOG",
        });
        const staff = await asFrontDesk.get<VeterinarianResponse[]>(`${atClinic}/veterinarians`);
        const started = await asFrontDesk.post<VisitResponse>(`${atClinic}/visits`, {
          petId: pet.id,
          veterinarianId: staff.find(({ username }) => username === veterinarian.username)?.id,
          emergency: false,
        });
        const visit = `/api/v1/visits/${started.id}`;
        await asFrontDesk.put(`${visit}/weight`, { weightKg: 4.5, version: started.version });
        await asFrontDesk.post(`${visit}/services`, { serviceId: services.fixed.id });
        await asVeterinarian.post(`${visit}/prescription/medicines`, {
          medicineId: medicine.id,
          dosage: "2 viên mỗi ngày",
          quantity: 10,
        });
        return asFrontDesk.post<VisitResponse>(`${visit}/complete`, {});
      });
    },
    { scope: "worker" },
  ],
});

/** A Vietnamese mobile number such as `0912345678`. With 100 million of them, another run hardly ever had the same. */
export function randomPhoneNumber(): string {
  return `09${String(randomInt(1e8)).padStart(8, "0")}`;
}

async function createStaffMember(
  asAdmin: Api,
  clinic: ClinicResponse,
  role: StaffMemberResponse["role"],
): Promise<StaffSignInRequest> {
  const person: StaffSignInRequest = {
    username: `${role.toLowerCase()}-${randomUUID()}`,
    password: randomUUID(),
  };
  const account: CreateStaffMemberRequest = { ...person, role, clinicId: clinic.id };
  await asAdmin.post<StaffMemberResponse>("/api/v1/staff", account);
  return person;
}
