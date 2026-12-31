import { useCallback, useEffect } from "react";
import { type Loadable, loadedFor, type StartRequest } from "@/store/loadable";
import { type RootState, useAppDispatch, useAppSelector } from "@/store/store";

/**
 * Loads something from the API each time the component opens or the argument changes, which is null for a request
 * without one. Returns what is loaded for this
 * argument, and a function that loads it again.
 */
export function useLoad<T, Arg>(
  start: StartRequest<T, Arg>,
  arg: Arg,
  select: (state: RootState) => Loadable<T>,
): [Loadable<T>, () => void] {
  const dispatch = useAppDispatch();
  // An argument with several values is a new object each time, so its text tells whether it changed.
  const key = JSON.stringify(arg);
  const load = useCallback(() => {
    void dispatch(start(JSON.parse(key) as Arg));
  }, [dispatch, start, key]);
  useEffect(load, [load]);
  return [useAppSelector((state) => loadedFor(select(state), arg)), load];
}
