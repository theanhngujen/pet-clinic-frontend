import { randomUUID } from "node:crypto";
import { test as base, request } from "@playwright/test";
import type {
  AccessTokenResponse,
  ClinicResponse,
  CreateClinicRequest,
  CreateStaffMemberRequest,
  StaffMemberResponse,
  StaffSignInRequest,
} from "../src/api/generatedApi";
import { readEnvironment } from "./environment";

/** Sends a request to the API as the Admin. */
type Post = <T>(path: string, body: object) => Promise<T>;

interface Prepared {
  asAdmin: Post;
  clinic: ClinicResponse;
  /** A Customer Service Staff member of the Clinic. */
  frontDesk: StaffSignInRequest;
}

/** Prepares a Clinic and its staff through the REST API, with names that no other run has used. */
export const test = base.extend<object, Prepared>({
  asAdmin: [
    async ({}, use) => {
      const { apiUrl, admin } = readEnvironment();
      const api = await request.newContext({ baseURL: apiUrl });
      const post = async <T>(path: string, body: object, headers = {}): Promise<T> => {
        const response = await api.post(path, { data: body, headers });
        if (!response.ok()) {
          throw new Error(`POST ${path} answered ${response.status()}: ${await response.text()}`);
        }
        return (await response.json()) as T;
      };

      const { accessToken } = await post<AccessTokenResponse>("/api/v1/auth/staff/sign-in", admin);
      await use((path, body) => post(path, body, { Authorization: `Bearer ${accessToken}` }));
      await api.dispose();
    },
    { scope: "worker" },
  ],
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
    async ({ asAdmin, clinic }, use) => {
      const account: CreateStaffMemberRequest = {
        username: `front-desk-${randomUUID()}`,
        password: randomUUID(),
        role: "CUSTOMER_SERVICE_STAFF",
        clinicId: clinic.id,
      };
      await asAdmin<StaffMemberResponse>("/api/v1/staff", account);
      await use(account);
    },
    { scope: "worker" },
  ],
});
