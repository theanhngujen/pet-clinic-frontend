import { http, HttpResponse, type HttpHandler } from "msw";
import type {
  CreateCustomerRequest,
  CustomerResponse,
  StaffMemberResponse,
} from "@/api/generatedTypes";
import { appointmentHandlers } from "./appointmentHandlers";
import { customerHandlers } from "./customerHandlers";
import { invoiceHandlers } from "./invoiceHandlers";
import { petHandlers } from "./petHandlers";
import { visitHandlers } from "./visitHandlers";
import { clinic, customer, type FakeDb, PASSWORD, staff } from "./sampleData";

export const CORRELATION_ID = "61089ce7-8182-469f-b797-22c34365eb3d";

/** Where the data stays between two requests. */
export interface FakeStorage {
  read: () => FakeDb;
  write: (db: FakeDb) => void;
  newId: () => string;
}

type Role = StaffMemberResponse["role"];

/** A request of a signed-in person whose role allows it. */
interface Call {
  sender: StaffMemberResponse;
  /** The values in the path, such as the `id`. */
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
  db: FakeDb;
}

export const STAFF: Role[] = ["ADMIN", "VETERINARIAN", "CUSTOMER_SERVICE_STAFF"];
export const FRONT_DESK: Role[] = ["CUSTOMER_SERVICE_STAFF"];
export const FRONT_DESK_AND_ADMIN: Role[] = ["ADMIN", "CUSTOMER_SERVICE_STAFF"];

/** The part of the REST API that the app uses, with the refresh cookie of one browser. */
export class FakeApi {
  /** The phone numbers looked up, as the app sent them. */
  readonly lookups: (string | null)[] = [];
  /** The Customers the app asked to create. */
  readonly saves: CreateCustomerRequest[] = [];
  protected readonly accessTokens = new Map<string, StaffMemberResponse>();
  private issued = 0;

  readonly handlers: HttpHandler[];

  constructor(readonly storage: FakeStorage) {
    this.handlers = [
      ...this.signInHandlers(),
      this.on("get", `/clinics/${clinic.id}`, STAFF, () => HttpResponse.json(clinic)),
      ...customerHandlers(this),
      ...petHandlers(this),
      ...appointmentHandlers(this),
      ...visitHandlers(this),
      ...invoiceHandlers(this),
    ];
  }

  /** Answers a request below `/api/v1` for these roles, and keeps what the answer changed. */
  on(
    method: "get" | "post" | "put" | "delete",
    path: string,
    roles: Role[],
    answer: (call: Call) => Response,
  ): HttpHandler {
    return http[method](`*/api/v1${path}`, async ({ request, params }) => {
      const sender = this.senderOf(request);
      if (!sender) {
        return refuse(401, "unauthenticated");
      }
      if (!roles.includes(sender.role)) {
        return refuse(403, "access-denied");
      }
      const text = await request.text();
      const db = this.storage.read();
      const response = answer({
        sender,
        params: params as Record<string, string>,
        query: new URL(request.url).searchParams,
        body: text === "" ? undefined : JSON.parse(text),
        db,
      });
      this.storage.write(db);
      return response;
    });
  }

  create({ name, phoneNumber }: CreateCustomerRequest): CustomerResponse {
    const created = customer(this.storage.newId(), {
      name,
      phoneNumber: normalize(phoneNumber) ?? phoneNumber,
    });
    this.change((db) => db.customers.push(created));
    return created;
  }

  change(change: (db: FakeDb) => void): void {
    const db = this.storage.read();
    change(db);
    this.storage.write(db);
  }

  senderOf(request: Request): StaffMemberResponse | undefined {
    return this.accessTokens.get(request.headers.get("Authorization") ?? "");
  }

  private signInHandlers(): HttpHandler[] {
    return [
      http.post("*/api/v1/auth/staff/sign-in", async ({ request }) => {
        const { username, password } = (await request.json()) as Record<string, string>;
        const known = staff.find((one) => one.username === username);
        if (!known || password !== PASSWORD) {
          return refuse(401, "invalid-credentials");
        }
        this.change((db) => (db.signedInAs = known));
        return this.issueAccessToken(known);
      }),
      http.post("*/api/v1/auth/staff/refresh", () => {
        const { signedInAs } = this.storage.read();
        return signedInAs
          ? this.issueAccessToken(signedInAs)
          : refuse(401, "invalid-refresh-token");
      }),
      http.post("*/api/v1/auth/staff/sign-out", () => {
        this.change((db) => (db.signedInAs = undefined));
        return new HttpResponse(null, { status: 204 });
      }),
      this.on("get", "/staff/me", STAFF, ({ sender }) => HttpResponse.json(sender)),
    ];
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
