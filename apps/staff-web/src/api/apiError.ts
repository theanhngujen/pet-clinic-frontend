/** Why a request to the API failed. */
export interface ApiError {
  /** The HTTP status, or null when no answer arrived. */
  status: number | null;
  /** The machine-readable reason, such as `invalid-credentials`. */
  code: string | null;
  /** Finds the request in the logs of the backend. */
  correlationId: string | null;
}

/** @param response the refusal, or undefined when no answer arrived. */
export function toApiError(response: Response | undefined, body: unknown): ApiError {
  return {
    status: response?.status ?? null,
    code: codeIn(body),
    correlationId: response?.headers.get("X-Correlation-Id") ?? null,
  };
}

function codeIn(problem: unknown): string | null {
  if (typeof problem === "object" && problem !== null && "code" in problem) {
    return typeof problem.code === "string" ? problem.code : null;
  }
  return null;
}
