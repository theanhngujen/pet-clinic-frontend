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

/** What a request rejects with. It holds nothing of the request, whose headers and body may be secret. */
export class RequestFailed extends Error {
  constructor(readonly reason: ApiError) {
    super("The request to the API failed");
  }
}

const NO_ANSWER: ApiError = { status: null, code: null, correlationId: null, invalidFields: [] };

/** @param response the refusal, or undefined when no answer arrived. */
export function toApiError(
  response: { status: number; headers: Record<string, unknown> } | undefined,
  body: unknown,
): ApiError {
  if (!response) {
    return NO_ANSWER;
  }
  const problem = typeof body === "object" && body !== null ? (body as Problem) : {};
  const correlationId = response.headers["x-correlation-id"];
  return {
    status: response.status,
    code: typeof problem.code === "string" ? problem.code : null,
    correlationId: typeof correlationId === "string" ? correlationId : null,
    invalidFields: Array.isArray(problem.errors)
      ? problem.errors.map(({ field }: { field: string }) => field)
      : [],
  };
}

/** Why the request failed that rejected with this. */
export function apiErrorOf(failure: unknown): ApiError {
  return failure instanceof RequestFailed ? failure.reason : NO_ANSWER;
}

/** The problem details of the API, which the contract does not describe. */
interface Problem {
  code?: unknown;
  errors?: unknown;
}
