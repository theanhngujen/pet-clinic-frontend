import { randomBytes } from "node:crypto";
import { type Api, signInToApi } from "../e2e-backend/api.ts";
import { readEnvironment } from "../e2e-backend/environment.ts";
import type {
  ClinicResponse,
  CreateClinicRequest,
  CreateMedicineRequest,
  CreateServiceRequest,
  MedicineResponse,
  OpeningHoursDay,
  ServiceCategoryResponse,
  ServiceResponse,
  SlotCapacitiesResponse,
  StaffMemberResponse,
} from "../src/api/generatedTypes.ts";

// Prepares a backend on this computer through its REST API, so that every screen has something to work with. What is
// already there stays as it is, so the command can be repeated. The README says how to run it.

const CLINIC = "Pet Health Quận 1";
const DAYS: OpeningHoursDay["dayOfWeek"][] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

/** Each Service Category with its Services. Prices are in VND. */
const SERVICES: Record<string, Omit<CreateServiceRequest, "serviceCategoryId">[]> = {
  "Khám bệnh": [
    { name: "Khám tổng quát", price: 150_000 },
    { name: "Xét nghiệm máu", price: 350_000 },
  ],
  "Tiêm phòng": [{ name: "Tiêm phòng dại", price: 200_000 }],
  Grooming: [
    {
      name: "Tắm và cắt tỉa",
      weightTiers: [
        { minWeightKg: 0, maxWeightKg: 5, price: 250_000 },
        { minWeightKg: 5, maxWeightKg: 15, price: 350_000 },
        { minWeightKg: 15, price: 500_000 },
      ],
    },
  ],
  "Phẫu thuật": [{ name: "Triệt sản", price: 1_200_000, requiresAnesthesia: true }],
};

const MEDICINES: CreateMedicineRequest[] = [
  { name: "Amoxicillin 250 mg", price: 6_000 },
  { name: "Meloxicam 1 mg", price: 12_000 },
];

/** Gives the active record with this name, or creates it. */
async function ensure<T extends { name: string; active: boolean }>(
  api: Api,
  path: string,
  // The caller says with `satisfies` which request this is.
  body: { name: string } & Record<string, unknown>,
): Promise<T> {
  const found = (await api.get<T[]>(path)).find((one) => one.active && one.name === body.name);
  console.log(`${found ? "Found  " : "Created"} ${body.name}`);
  return found ?? (await api.post<T>(path, body));
}

async function ensureStaffMember(
  api: Api,
  username: string,
  role: StaffMemberResponse["role"],
  clinicId: string,
): Promise<void> {
  const staff = await api.get<StaffMemberResponse[]>("/api/v1/staff");
  if (staff.some((one) => one.username === username)) {
    console.log(`Found   ${username}, whose password stays as it was`);
    return;
  }
  const password = randomBytes(9).toString("base64url");
  await api.post("/api/v1/staff", { username, password, role, clinicId });
  console.log(`Created ${username} (${role}) with the password ${password}`);
}

const { apiUrl, admin } = readEnvironment();
const api = await signInToApi(apiUrl, admin);

const clinic = await ensure<ClinicResponse>(api, "/api/v1/clinics", {
  name: CLINIC,
  address: "1 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
  phone: "028 3822 0000",
} satisfies CreateClinicRequest);

const categories: ServiceCategoryResponse[] = [];
for (const [name, services] of Object.entries(SERVICES)) {
  const category = await ensure<ServiceCategoryResponse>(api, "/api/v1/service-categories", {
    name,
  });
  categories.push(category);
  for (const service of services) {
    await ensure<ServiceResponse>(api, "/api/v1/services", {
      ...service,
      serviceCategoryId: category.id,
    } satisfies CreateServiceRequest);
  }
}
for (const medicine of MEDICINES) {
  await ensure<MedicineResponse>(api, "/api/v1/medicines", medicine);
}

const capacities = `/api/v1/clinics/${clinic.id}/slot-capacities`;
const current = await api.get<SlotCapacitiesResponse>(capacities);
if (current.slotCapacities.length === 0) {
  const { version } = await api.put<{ version: number }>(
    `/api/v1/clinics/${clinic.id}/opening-hours`,
    {
      days: DAYS.map((dayOfWeek) => ({ dayOfWeek, opensAt: "08:00", closesAt: "20:00" })),
      version: current.version,
    },
  );
  await api.put(capacities, {
    slotCapacities: categories.map(({ id }) => ({ serviceCategoryId: id, capacity: 2 })),
    version,
  });
  console.log("Opened the Clinic every day from 08:00 to 20:00, with 2 places in each Time Slot");
}

await ensureStaffMember(api, "letan.quan1", "CUSTOMER_SERVICE_STAFF", clinic.id);
await ensureStaffMember(api, "bacsi.quan1", "VETERINARIAN", clinic.id);
