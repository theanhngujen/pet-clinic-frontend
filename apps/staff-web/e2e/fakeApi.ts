import type { BrowserContext, Route } from "@playwright/test";
import type { StaffMemberResponse } from "../src/api/generatedApi";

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

/**
 * Answers the requests to the API for every tab of this browser. An access token is the name of the person it was
 * issued to, and the browser holds one refresh token for all tabs.
 */
export async function answerAsApi(context: BrowserContext): Promise<void> {
  let signedInAs: string | undefined;

  const issueAccessToken = (route: Route, username: string) =>
    route.fulfill({ json: { accessToken: username, tokenType: "Bearer", expiresIn: 900 } });
  const refuse = (route: Route, code: string) =>
    route.fulfill({ status: 401, json: { status: 401, code } });

  await context.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const sender = staff[request.headers().authorization?.replace("Bearer ", "") ?? ""];
    switch (`${request.method()} ${new URL(request.url()).pathname}`) {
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
      default:
        return route.abort();
    }
  });
}
