import type { SerializedError } from "@reduxjs/toolkit";

/** Why a request to the API failed. */
export interface ApiError {
  /** The HTTP status, or null when no answer arrived. */
  status: number | null;
  /** The machine-readable reason, such as `invalid-credentials`. */
  code: string | null;
  /** Finds the request in the logs of the backend. */
  correlationId: string | null;
  /** The fields of the request that the API did not accept, such as `name`. */
  invalidFields: string[];
}

/** How long to wait for an answer. After that nobody knows whether the API applied the request. */
export const TIMEOUT_MS = 30_000;

/** @param response the refusal, or undefined when no answer arrived. */
export function toApiError(response: Response | undefined, body: unknown): ApiError {
  const problem = typeof body === "object" && body !== null ? (body as Problem) : {};
  return {
    status: response?.status ?? null,
    code: typeof problem.code === "string" ? problem.code : null,
    correlationId: response?.headers.get("X-Correlation-Id") ?? null,
    invalidFields: Array.isArray(problem.errors)
      ? problem.errors.map(({ field }: { field: string }) => field)
      : [],
  };
}

/** Why a request of the generated API failed, also when it was cancelled before an answer arrived. */
export function apiErrorOf(error: ApiError | SerializedError): ApiError {
  return "status" in error ? error : toApiError(undefined, undefined);
}

/** The problem details of the API, which the contract does not describe. */
interface Problem {
  code?: unknown;
  errors?: unknown;
}
