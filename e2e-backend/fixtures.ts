import { randomInt, randomUUID } from "node:crypto";
import { test as base } from "@playwright/test";
import type {
  ClinicResponse,
  CreateClinicRequest,
  CreateCustomerRequest,
  CreateServiceRequest,
  CreateStaffMemberRequest,
  OpeningHoursDay,
  ServiceCategoryResponse,
  ServiceResponse,
  SlotCapacitiesResponse,
  StaffMemberResponse,
  StaffSignInRequest,
} from "../src/api/generatedTypes";
import { type Api, signInToApi } from "./api";
import { readEnvironment } from "./environment";

interface Prepared {
  admin: StaffSignInRequest;
  asAdmin: Api;
  clinic: ClinicResponse;
  /** A Customer Service Staff member of the Clinic. */
  frontDesk: StaffSignInRequest;
  /** Creates a Customer with this phone number at the front desk, as a colleague would. */
  createCustomer: (phoneNumber: string) => Promise<CreateCustomerRequest>;
  /** A Veterinarian of the Clinic. */
  veterinarian: StaffSignInRequest;
  /** Can be booked at the Clinic every day of the week. */
  serviceCategory: ServiceCategoryResponse;
  /** Services of that category: at one price, by Weight Tier, and one that needs anesthesia. */
  services: { fixed: ServiceResponse; byWeight: ServiceResponse; anesthetized: ServiceResponse };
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
  createCustomer: [
    async ({ frontDesk }, use) => {
      const asFrontDesk = await signInToApi(readEnvironment().apiUrl, frontDesk);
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
