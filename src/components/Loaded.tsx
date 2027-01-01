import type { ReactNode } from "react";
import type { ApiError } from "@/api/apiError";
import type { Loadable } from "@/store/loadable";
import { ApiErrorAlert } from "./ApiErrorAlert";

interface Props<T> {
  loaded: Loadable<T>;
  loading: string;
  failed: string;
  /** Shown when there is no such record. An address with something else than an id has none either. */
  missing?: ReactNode;
  onRetry: () => void;
  children: (data: T) => ReactNode;
}

/** Shows what was loaded from the API, or how far that is. */
export function Loaded<T>({ loaded, loading, failed, missing, onRetry, children }: Props<T>) {
  if (loaded.status === "done") {
    return children(loaded.data);
  }
  if (loaded.status !== "failed") {
    return <p className="text-muted">{loading}</p>;
  }
  return missing !== undefined && isMissing(loaded.error) ? (
    missing
  ) : (
    <ApiErrorAlert message={failed} error={loaded.error} onRetry={onRetry} />
  );
}

function isMissing({ status }: ApiError): boolean {
  return status === 404 || status === 400;
}
