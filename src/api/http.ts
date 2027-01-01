import axios, { type AxiosInstance, type AxiosResponse } from "axios";
import { isSamePerson, type SignInState } from "@/store/signInSlice";
import { type ApiError, RequestFailed, toApiError } from "./apiError";

/** How long to wait for an answer. After that nobody knows whether the API applied the request. */
const TIMEOUT_MS = 30_000;

declare module "axios" {
  interface InternalAxiosRequestConfig {
    /** Whose Sign-In the request was sent with. */
    sentAs?: SignInState;
    /** The request was refused once, and is on its way with the next access token. */
    isRepeated?: boolean;
  }
}

/** The Sign-In of the app, which hands it over when it starts. This module does not know the store. */
export interface SignInAccess {
  current: () => SignInState;
  /** Gets the next access token. Requests that fail together share one refresh. Returns why it failed. */
  refresh: () => Promise<ApiError | undefined>;
}

/** Sends requests that need no Sign-In, or that begin or end one. A 401 is an answer like any other here. */
export function createHttp(): AxiosInstance {
  const http = createInstance();
  http.interceptors.response.use(readBody, (failure: unknown) => {
    throw failed(failure);
  });
  return http;
}

/**
 * Sends requests as the signed-in person. When the API no longer accepts the access token, it refreshes the Sign-In
 * once and sends the request again. The API refused it before applying it, so repeating a state change is safe too.
 */
export function createSignedInHttp(signIn: SignInAccess): AxiosInstance {
  const http = createInstance();
  http.interceptors.request.use((config) => {
    const current = signIn.current();
    if (current.status === "signed-in") {
      config.headers.set("Authorization", `Bearer ${current.accessToken}`);
    }
    config.sentAs = current;
    return config;
  });
  http.interceptors.response.use(readBody, async (failure: unknown) => {
    const refusal = failed(failure);
    const config = axios.isAxiosError(failure) ? failure.config : undefined;
    if (refusal.reason.status !== 401 || !config?.sentAs || config.isRepeated) {
      throw refusal;
    }
    // Another request may have refreshed the Sign-In while this one was on its way.
    if (!hasNewAccessToken(config.sentAs, signIn.current())) {
      const refreshError = await signIn.refresh();
      if (refreshError) {
        throw new RequestFailed(refreshError);
      }
    }
    // By now someone else may be signed in, and the API would record the request under their name.
    if (!hasNewAccessToken(config.sentAs, signIn.current())) {
      throw refusal;
    }
    config.isRepeated = true;
    return http.request(config);
  });
  return http;
}

function createInstance(): AxiosInstance {
  return axios.create({
    baseURL: window.location.origin,
    timeout: TIMEOUT_MS,
    responseType: "text",
    // The body is read below, where the status of the answer is known.
    transformResponse: [],
  });
}

/** The error of axios holds the headers and the body of the request, so only this one leaves the module. */
function failed(failure: unknown): RequestFailed {
  const response = axios.isAxiosError<unknown>(failure) ? failure.response : undefined;
  return new RequestFailed(toApiError(response, parsedOrUndefined(response?.data)));
}

function readBody(response: AxiosResponse<unknown>): AxiosResponse<unknown> {
  if (typeof response.data === "string") {
    const { data } = response;
    response.data = data === "" ? undefined : parsedOrUndefined(data);
    if (data !== "" && response.data === undefined) {
      throw new RequestFailed(toApiError(response, undefined));
    }
  }
  return response;
}

/** A proxy in front of the API may answer with a page instead of JSON. */
function parsedOrUndefined(body: unknown): unknown {
  try {
    return typeof body === "string" ? JSON.parse(body) : undefined;
  } catch {
    return undefined;
  }
}

function hasNewAccessToken(sender: SignInState, current: SignInState): boolean {
  return (
    sender.status === "signed-in" &&
    current.status === "signed-in" &&
    isSamePerson(sender.staffMember, current.staffMember) &&
    sender.accessToken !== current.accessToken
  );
}
