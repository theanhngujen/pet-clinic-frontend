import { type ApiError, toApiError } from "../api/apiError";
import type {
  AccessTokenResponse,
  StaffMemberResponse,
  StaffSignInRequest,
} from "../api/generatedApi";

/*
 * The requests that start, continue and end a Sign-In. They stay outside the generated API, which needs a signed-in
 * person and would show the password to the Redux developer tools.
 */

type Answer<T> = { data: T; error?: undefined } | { error: ApiError };

const STAFF_AUTH = "/api/v1/auth/staff";
const TIMEOUT_MS = 30_000;

export function requestSignIn(
  credentials: StaffSignInRequest,
): Promise<Answer<AccessTokenResponse>> {
  return request(`${STAFF_AUTH}/sign-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}

/** The browser sends the refresh token along in a cookie that scripts cannot read. */
export function requestRefresh(): Promise<Answer<AccessTokenResponse>> {
  return request(`${STAFF_AUTH}/refresh`, { method: "POST" });
}

export function requestSignOut(): Promise<Answer<unknown>> {
  return request(`${STAFF_AUTH}/sign-out`, { method: "POST" });
}

export function requestStaffMember(accessToken: string): Promise<Answer<StaffMemberResponse>> {
  return request("/api/v1/staff/me", { headers: { Authorization: `Bearer ${accessToken}` } });
}

async function request<T>(path: string, init: RequestInit): Promise<Answer<T>> {
  let response: Response | undefined;
  try {
    response = await fetch(new URL(path, window.location.origin), {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await response.text();
    if (response.ok) {
      return { data: (text === "" ? undefined : JSON.parse(text)) as T };
    }
    return { error: toApiError(response, parsedOrUndefined(text)) };
  } catch {
    return { error: toApiError(response, undefined) };
  }
}

/** A proxy in front of the API may refuse with a page instead of JSON. */
function parsedOrUndefined(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
