import { randomInt, randomUUID } from "node:crypto";
import { test as base, request } from "@playwright/test";
import type {
  AccessTokenResponse,
  ClinicResponse,
  CreateClinicRequest,
  CreateCustomerRequest,
  CreateStaffMemberRequest,
  StaffMemberResponse,
  StaffSignInRequest,
} from "../src/api/generatedTypes";
import { readEnvironment } from "./environment";

/** Sends a request to the API as one person. */
type Post = <T>(path: string, body: object) => Promise<T>;

interface Prepared {
  admin: StaffSignInRequest;
  asAdmin: Post;
  clinic: ClinicResponse;
  /** A Customer Service Staff member of the Clinic. */
  frontDesk: StaffSignInRequest;
  /** Creates a Customer with this phone number at the front desk, as a colleague would. */
  createCustomer: (phoneNumber: string) => Promise<CreateCustomerRequest>;
  /** A Veterinarian of the Clinic. */
  veterinarian: StaffSignInRequest;
}

/** Prepares a Clinic and its staff through the REST API, with names that no other run has used. */
export const test = base.extend<object, Prepared>({
  admin: [async ({}, use) => use(readEnvironment().admin), { scope: "worker" }],
  asAdmin: [async ({ admin }, use) => withApiAs(admin, use), { scope: "worker" }],
  clinic: [
    async ({ asAdmin }, use) => {
      const clinic: CreateClinicRequest = {
        name: `Pet Health ${randomUUID()}`,
        address: "1 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
        phone: "028 3822 0000",
      };
      await use(await asAdmin("/api/v1/clinics", clinic));
    },
    { scope: "worker" },
  ],
  frontDesk: [
    async ({ asAdmin, clinic }, use) =>
      use(await createStaffMember(asAdmin, clinic, "CUSTOMER_SERVICE_STAFF")),
    { scope: "worker" },
  ],
  createCustomer: [
    async ({ frontDesk }, use) =>
      withApiAs(frontDesk, (post) =>
        use(async (phoneNumber) => {
          const customer: CreateCustomerRequest = { name: `Hoa ${randomUUID()}`, phoneNumber };
          await post("/api/v1/customers", customer);
          return customer;
        }),
      ),
    { scope: "worker" },
  ],
  veterinarian: [
    async ({ asAdmin, clinic }, use) =>
      use(await createStaffMember(asAdmin, clinic, "VETERINARIAN")),
    { scope: "worker" },
  ],
});

/** A Vietnamese mobile number such as `0912345678`. With 100 million of them, another run hardly ever had the same. */
export function randomPhoneNumber(): string {
  return `09${String(randomInt(1e8)).padStart(8, "0")}`;
}

async function withApiAs(
  person: StaffSignInRequest,
  act: (post: Post) => Promise<void>,
): Promise<void> {
  const api = await request.newContext({ baseURL: readEnvironment().apiUrl });
  const post = async <T>(path: string, body: object, headers = {}): Promise<T> => {
    const response = await api.post(path, { data: body, headers });
    if (!response.ok()) {
      throw new Error(`POST ${path} answered ${response.status()}: ${await response.text()}`);
    }
    return (await response.json()) as T;
  };

  const { accessToken } = await post<AccessTokenResponse>("/api/v1/auth/staff/sign-in", person);
  await act((path, body) => post(path, body, { Authorization: `Bearer ${accessToken}` }));
  await api.dispose();
}

async function createStaffMember(
  asAdmin: Post,
  clinic: ClinicResponse,
  role: StaffMemberResponse["role"],
): Promise<StaffSignInRequest> {
  const person: StaffSignInRequest = {
    username: `${role.toLowerCase()}-${randomUUID()}`,
    password: randomUUID(),
  };
  const account: CreateStaffMemberRequest = { ...person, role, clinicId: clinic.id };
  await asAdmin<StaffMemberResponse>("/api/v1/staff", account);
  return person;
}
