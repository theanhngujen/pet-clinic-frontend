import type { AxiosResponse } from "axios";
import { type ApiError, apiErrorOf } from "./apiError";
import type {
  AccessTokenResponse,
  StaffMemberResponse,
  StaffSignInRequest,
} from "./generatedTypes";
import { createHttp } from "./http";

/*
 * The requests that start, continue and end a Sign-In. A refused refresh must not start another one, so they do not
 * go through the requests of a signed-in person.
 */

type Answer<T> = { data: T; error?: undefined } | { error: ApiError };

const STAFF_AUTH = "/api/v1/auth/staff";
const http = createHttp();

export function requestSignIn(
  credentials: StaffSignInRequest,
): Promise<Answer<AccessTokenResponse>> {
  return answerOf(http.post(`${STAFF_AUTH}/sign-in`, credentials));
}

/** The browser sends the refresh token along in a cookie that scripts cannot read. */
export function requestRefresh(): Promise<Answer<AccessTokenResponse>> {
  return answerOf(http.post(`${STAFF_AUTH}/refresh`));
}

export function requestSignOut(): Promise<Answer<unknown>> {
  return answerOf(http.post(`${STAFF_AUTH}/sign-out`));
}

export function requestStaffMember(accessToken: string): Promise<Answer<StaffMemberResponse>> {
  return answerOf(
    http.get("/api/v1/staff/me", { headers: { Authorization: `Bearer ${accessToken}` } }),
  );
}

async function answerOf<T>(request: Promise<AxiosResponse<T>>): Promise<Answer<T>> {
  try {
    return { data: (await request).data };
  } catch (failure) {
    return { error: apiErrorOf(failure) };
  }
}
