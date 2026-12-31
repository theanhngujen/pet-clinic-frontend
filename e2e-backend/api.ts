import type { AccessTokenResponse, StaffSignInRequest } from "../src/api/generatedTypes";

/** Sends requests to the REST API as one person. */
export interface Api {
  get: <T>(path: string) => Promise<T>;
  post: <T>(path: string, body: object) => Promise<T>;
  put: <T>(path: string, body: object) => Promise<T>;
}

export async function signInToApi(apiUrl: string, person: StaffSignInRequest): Promise<Api> {
  const send = async <T>(method: string, path: string, body?: object, headers = {}) => {
    const response = await fetch(new URL(path, apiUrl), {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      body: body ? JSON.stringify(body) : null,
    });
    if (!response.ok) {
      throw new Error(`${method} ${path} answered ${response.status}: ${await response.text()}`);
    }
    return (await response.json()) as T;
  };

  const { accessToken } = await send<AccessTokenResponse>(
    "POST",
    "/api/v1/auth/staff/sign-in",
    person,
  );
  const headers = { Authorization: `Bearer ${accessToken}` };
  return {
    get: (path) => send("GET", path, undefined, headers),
    post: (path, body) => send("POST", path, body, headers),
    put: (path, body) => send("PUT", path, body, headers),
  };
}
