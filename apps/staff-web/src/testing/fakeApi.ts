import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ClinicResponse, StaffMemberResponse } from "../api/generatedApi";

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

/** The part of the REST API that a Sign-In needs, with the refresh cookie of one browser. */
class FakeApi {
  /** Whose refresh token the browser holds. */
  signedInAs: StaffMemberResponse | undefined;
  /** What the app sent, such as `POST /api/v1/auth/staff/refresh`. */
  readonly requests: string[] = [];
  private readonly accessTokens = new Map<string, StaffMemberResponse>();
  private issued = 0;

  readonly server = setupServer(
    http.all("*", ({ request }) => {
      this.requests.push(`${request.method} ${new URL(request.url).pathname}`);
    }),
    http.post("*/api/v1/auth/staff/sign-in", async ({ request }) => {
      const { username, password } = (await request.json()) as Record<string, string>;
      const known = [lan, minh, admin, veterinarian].find((one) => one.username === username);
      if (!known || password !== PASSWORD) {
        return refuse(401, "invalid-credentials");
      }
      this.signedInAs = known;
      return this.issueAccessToken(known);
    }),
    http.post("*/api/v1/auth/staff/refresh", () =>
      this.signedInAs
        ? this.issueAccessToken(this.signedInAs)
        : refuse(401, "invalid-refresh-token"),
    ),
    http.post("*/api/v1/auth/staff/sign-out", () => {
      this.signedInAs = undefined;
      return new HttpResponse(null, { status: 204 });
    }),
    http.get("*/api/v1/staff/me", ({ request }) => {
      const sender = this.senderOf(request);
      return sender ? HttpResponse.json(sender) : refuse(401, "unauthenticated");
    }),
    http.get(`*/api/v1/clinics/${clinic.id}`, ({ request }) =>
      this.senderOf(request) ? HttpResponse.json(clinic) : refuse(401, "unauthenticated"),
    ),
  );

  senderOf(request: Request): StaffMemberResponse | undefined {
    return this.accessTokens.get(request.headers.get("Authorization") ?? "");
  }

  expireAccessTokens(): void {
    this.accessTokens.clear();
  }

  countOf(request: string): number {
    return this.requests.filter((sent) => sent === request).length;
  }

  reset(): void {
    this.server.resetHandlers();
    this.signedInAs = undefined;
    this.requests.length = 0;
    this.accessTokens.clear();
  }

  private issueAccessToken(owner: StaffMemberResponse) {
    this.issued += 1;
    const accessToken = `access-token-${this.issued}`;
    this.accessTokens.set(`Bearer ${accessToken}`, owner);
    return HttpResponse.json({ accessToken, tokenType: "Bearer", expiresIn: 900 });
  }
}

export const api = new FakeApi();

export function refuse(status: number, code: string) {
  return HttpResponse.json(
    { status, code },
    {
      status,
      headers: {
        "Content-Type": "application/problem+json",
        "X-Correlation-Id": CORRELATION_ID,
      },
    },
  );
}
