import type { BrowserContext, Route } from "@playwright/test";
import type {
  CreateCustomerRequest,
  CustomerResponse,
  StaffMemberResponse,
} from "../src/api/generatedTypes";

const clinic = { id: "c1", name: "Pet Health Quận 1" };

const staff: Record<string, StaffMemberResponse> = {
  lan: staffMember("lan"),
  minh: staffMember("minh"),
};

function staffMember(username: string): StaffMemberResponse {
  return {
    id: `id-of-${username}`,
    username,
    role: "CUSTOMER_SERVICE_STAFF",
    clinicId: clinic.id,
    active: true,
    version: 0,
  };
}

function customer(id: string, name: string, phoneNumber: string): CustomerResponse {
  return {
    id,
    name,
    phoneNumber,
    email: null,
    address: null,
    hasCustomerAccount: false,
    version: 0,
  };
}

/**
 * Answers the requests to the API for every tab of this browser. An access token is the name of the person it was
 * issued to, and the browser holds one refresh token for all tabs. Phone numbers are Vietnamese, without separators.
 */
export async function answerAsApi(context: BrowserContext): Promise<void> {
  let signedInAs: string | undefined;
  const customers = [customer("hoa", "Nguyễn Thị Hoa", "+84912345678")];

  const issueAccessToken = (route: Route, username: string) =>
    route.fulfill({ json: { accessToken: username, tokenType: "Bearer", expiresIn: 900 } });
  const refuse = (route: Route, code: string) =>
    route.fulfill({ status: 401, json: { status: 401, code } });

  await context.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const sender = staff[request.headers().authorization?.replace("Bearer ", "") ?? ""];
    const { pathname, searchParams } = new URL(request.url());
    const profile = customers.find(({ id }) => pathname === `/api/v1/customers/${id}`);
    if (request.method() === "GET" && profile) {
      return route.fulfill({ json: profile });
    }
    switch (`${request.method()} ${pathname}`) {
      case "POST /api/v1/auth/staff/sign-in": {
        const { username } = request.postDataJSON() as { username: string };
        signedInAs = username;
        return issueAccessToken(route, username);
      }
      case "POST /api/v1/auth/staff/refresh":
        return signedInAs
          ? issueAccessToken(route, signedInAs)
          : refuse(route, "invalid-refresh-token");
      case "POST /api/v1/auth/staff/sign-out":
        signedInAs = undefined;
        return route.fulfill({ status: 204 });
      case "GET /api/v1/staff/me":
        return sender ? route.fulfill({ json: sender }) : refuse(route, "unauthenticated");
      case `GET /api/v1/clinics/${clinic.id}`:
        return sender ? route.fulfill({ json: clinic }) : refuse(route, "unauthenticated");
      case "GET /api/v1/customers": {
        const e164 = searchParams.get("phoneNumber")?.replace(/^0/, "+84");
        return route.fulfill({ json: customers.filter((one) => one.phoneNumber === e164) });
      }
      case "POST /api/v1/customers": {
        const { name, phoneNumber } = request.postDataJSON() as CreateCustomerRequest;
        const created = customer("new", name, phoneNumber.replace(/^0/, "+84"));
        customers.push(created);
        return route.fulfill({ status: 201, json: created });
      }
      default:
        return route.abort();
    }
  });
}
