import { useRef, useState } from "react";
import { type ApiError, apiErrorOf } from "@/api/apiError";
import type { StartRequest } from "@/store/loadable";
import { useAppDispatch } from "@/store/store";
import { useIsShown } from "./useIsShown";

type Answer<Result> = { result: Result; error?: undefined } | { error: ApiError };

/** Sends a change to the API, one at a time, and keeps why the last one failed. */
export function useChange<Result, Arg>(start: StartRequest<Result, Arg>) {
  const dispatch = useAppDispatch();
  const isShown = useIsShown();
  // Unlike the state, this also stops a second Enter before the next render.
  const isSending = useRef(false);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<ApiError>();

  /** Returns the answer, or nothing when the person has left the screen meanwhile or a change is still being sent. */
  async function send(arg: Arg): Promise<Answer<Result> | undefined> {
    if (isSending.current) {
      return undefined;
    }
    isSending.current = true;
    setPending(true);
    setError(undefined);
    const action = await dispatch(start(arg));
    isSending.current = false;
    if (!isShown()) {
      return undefined;
    }
    setPending(false);
    if (action.meta.requestStatus === "fulfilled") {
      return { result: action.payload as Result };
    }
    const failure = (action.payload as ApiError | undefined) ?? apiErrorOf(undefined);
    setError(failure);
    return { error: failure };
  }

  return { send, isPending, error };
}
