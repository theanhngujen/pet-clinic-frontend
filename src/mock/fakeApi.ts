import { http, HttpResponse } from "msw";
import type {
  ClinicResponse,
  CreateCustomerRequest,
  CustomerResponse,
  StaffMemberResponse,
} from "@/api/generatedTypes";

export const PASSWORD = "mat-khau-thu";
export const CORRELATION_ID = "61089ce7-8182-469f-b797-22c34365eb3d";

export const clinic: ClinicResponse = {
  id: "c1",
  name: "Pet Health Quận 1",
  address: "1 Lê Lợi",
  phone: "02838000000",
  active: true,
  version: 0,
};

export const lan = staffMember("lan", "CUSTOMER_SERVICE_STAFF", clinic.id);
export const minh = staffMember("minh", "CUSTOMER_SERVICE_STAFF", clinic.id);
export const admin = staffMember("admin", "ADMIN", null);
export const veterinarian = staffMember("bacsi", "VETERINARIAN", clinic.id);

function staffMember(
  username: string,
  role: StaffMemberResponse["role"],
  clinicId: string | null,
): StaffMemberResponse {
  return { id: `id-of-${username}`, username, role, clinicId, active: true, version: 0 };
}

export const hoa = customer("hoa", {
  name: "Nguyễn Thị Hoa",
  phoneNumber: "+84912345678",
  email: "hoa@example.com",
  address: "12 Nguyễn Huệ",
});
export const withoutName = customer("khong-ten", { name: null, phoneNumber: "+84987654321" });
export const foreigner = customer("foreigner", { name: "Ann", phoneNumber: "+14155552671" });

export function customer(
  key: string,
  details: Pick<CustomerResponse, "name" | "phoneNumber"> & Partial<CustomerResponse>,
): CustomerResponse {
  return {
    id: `id-of-${key}`,
    email: null,
    address: null,
    hasCustomerAccount: false,
    version: 0,
    ...details,
  };
}

/** What the API remembers between two requests. */
export interface FakeData {
  /** Whose refresh token the browser holds. */
  signedInAs: StaffMemberResponse | undefined;
  customers: CustomerResponse[];
  /** Tells a new Customer from the others. */
  newKey: () => string;
}

/** The part of the REST API that the app uses, with the refresh cookie of one browser. */
export class FakeApi {
  /** The phone numbers looked up, as the app sent them. */
  readonly lookups: (string | null)[] = [];
  /** The Customers the app asked to create. */
  readonly saves: CreateCustomerRequest[] = [];
  protected readonly accessTokens = new Map<string, StaffMemberResponse>();
  private issued = 0;

  readonly handlers = [
    http.post("*/api/v1/auth/staff/sign-in", async ({ request }) => {
      const { username, password } = (await request.json()) as Record<string, string>;
      const known = [lan, minh, admin, veterinarian].find((one) => one.username === username);
      if (!known || password !== PASSWORD) {
        return refuse(401, "invalid-credentials");
      }
      this.data.signedInAs = known;
      return this.issueAccessToken(known);
    }),
    http.post("*/api/v1/auth/staff/refresh", () =>
      this.data.signedInAs
        ? this.issueAccessToken(this.data.signedInAs)
        : refuse(401, "invalid-refresh-token"),
    ),
    http.post("*/api/v1/auth/staff/sign-out", () => {
      this.data.signedInAs = undefined;
      return new HttpResponse(null, { status: 204 });
    }),
    http.get("*/api/v1/staff/me", ({ request }) => {
      const sender = this.senderOf(request);
      return sender ? HttpResponse.json(sender) : refuse(401, "unauthenticated");
    }),
    http.get(`*/api/v1/clinics/${clinic.id}`, ({ request }) =>
      this.senderOf(request) ? HttpResponse.json(clinic) : refuse(401, "unauthenticated"),
    ),
    http.get("*/api/v1/customers", ({ request }) => {
      if (!this.senderOf(request)) {
        return refuse(401, "unauthenticated");
      }
      const phoneNumber = new URL(request.url).searchParams.get("phoneNumber");
      this.lookups.push(phoneNumber);
      const e164 = normalize(phoneNumber ?? "");
      return e164
        ? HttpResponse.json(this.data.customers.filter((one) => one.phoneNumber === e164))
        : refuse(400, "invalid-phone-number");
    }),
    http.post("*/api/v1/customers", async ({ request }) => {
      if (!this.senderOf(request)) {
        return refuse(401, "unauthenticated");
      }
      const save = (await request.json()) as CreateCustomerRequest;
      this.saves.push(save);
      const e164 = normalize(save.phoneNumber);
      if (this.data.customers.some((one) => one.phoneNumber === e164)) {
        return refuse(409, "duplicate-phone");
      }
      return HttpResponse.json(this.create(save), { status: 201 });
    }),
    http.get("*/api/v1/customers/:id", ({ request, params }) => {
      if (!this.senderOf(request)) {
        return refuse(401, "unauthenticated");
      }
      const found = this.data.customers.find(({ id }) => id === params.id);
      return found ? HttpResponse.json(found) : refuse(404, "customer-not-found");
    }),
  ];

  constructor(readonly data: FakeData) {}

  create({ name, phoneNumber }: CreateCustomerRequest): CustomerResponse {
    const created = customer(this.data.newKey(), {
      name,
      phoneNumber: normalize(phoneNumber) ?? phoneNumber,
    });
    this.data.customers = [...this.data.customers, created];
    return created;
  }

  senderOf(request: Request): StaffMemberResponse | undefined {
    return this.accessTokens.get(request.headers.get("Authorization") ?? "");
  }

  private issueAccessToken(owner: StaffMemberResponse) {
    this.issued += 1;
    const accessToken = `access-token-${this.issued}`;
    this.accessTokens.set(`Bearer ${accessToken}`, owner);
    return HttpResponse.json({ accessToken, tokenType: "Bearer", expiresIn: 900 });
  }
}

/** Reads a number as the API does, in the ways people here write one. */
export function normalize(phoneNumber: string): string | undefined {
  const compact = phoneNumber.replace(/[ .-]/g, "").replace(/^0/, "+84");
  return /^\+[1-9][0-9]{7,14}$/.test(compact) ? compact : undefined;
}

export function refuse(status: number, code: string, invalidFields: string[] = []) {
  const errors = invalidFields.map((field) => ({ field, message: "must be valid" }));
  return HttpResponse.json(
    { status, code, errors },
    {
      status,
      headers: {
        "Content-Type": "application/problem+json",
        "X-Correlation-Id": CORRELATION_ID,
      },
    },
  );
}
