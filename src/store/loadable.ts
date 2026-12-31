import {
  type ActionReducerMapBuilder,
  type AsyncThunk,
  type AsyncThunkAction,
  createAsyncThunk,
  type Draft,
} from "@reduxjs/toolkit";
import type { AxiosInstance } from "axios";
import { type ApiError, apiErrorOf } from "@/api/apiError";
import type { AppServices, RootState } from "./store";

/** What a screen has loaded from the API. Data never stays beside the error of a later request. */
export type Loadable<T> =
  | { status: "idle" }
  | { status: "loading"; key: string; request: string }
  | { status: "done"; key: string; data: T }
  | { status: "failed"; key: string; error: ApiError };

export const NOT_LOADED = { status: "idle" } as const;

interface ThunkConfig {
  state: RootState;
  extra: AppServices;
  rejectValue: ApiError;
}

export type ApiThunk<T, Arg> = AsyncThunk<T, Arg, ThunkConfig>;

/** Starts such a request, for hooks that work with any of them. */
export type StartRequest<T, Arg> = (arg: Arg) => AsyncThunkAction<T, Arg, ThunkConfig>;

/** A request to the API that loads or changes something. Its actions hold the argument, so it is not for secrets. */
export function createApiThunk<T, Arg>(
  type: string,
  request: (http: AxiosInstance, arg: Arg) => Promise<T>,
  shouldLoad: (state: RootState) => boolean = () => true,
): ApiThunk<T, Arg> {
  return createAsyncThunk<T, Arg, ThunkConfig>(
    type,
    async (arg, { extra, rejectWithValue }) => {
      try {
        return await request(extra.http, arg);
      } catch (failure) {
        return rejectWithValue(apiErrorOf(failure));
      }
    },
    { condition: (_, { getState }) => shouldLoad(getState()) },
  );
}

/** Keeps what the thunk loads in this field. Only the answer to the latest request counts. */
export function trackLoad<Field extends string, State extends Record<Field, Loadable<T>>, T, Arg>(
  builder: ActionReducerMapBuilder<State>,
  thunk: ApiThunk<T, Arg>,
  field: Field,
): void {
  // A draft of the state has the same fields, which TypeScript cannot tell for a state it does not know.
  const fieldsOf = (state: Draft<State>) => state as Record<Field, Loadable<T>>;
  const put = (state: Draft<State>, value: Loadable<T>) => {
    fieldsOf(state)[field] = value;
  };
  const isLatest = (state: Draft<State>, request: string) => {
    const current = fieldsOf(state)[field];
    return current.status === "loading" && current.request === request;
  };
  builder
    .addCase(thunk.pending, (state, { meta }) => {
      put(state, { status: "loading", key: keyOf(meta.arg), request: meta.requestId });
    })
    .addCase(thunk.fulfilled, (state, { meta, payload }) => {
      if (isLatest(state, meta.requestId)) {
        put(state, { status: "done", key: keyOf(meta.arg), data: payload });
      }
    })
    .addCase(thunk.rejected, (state, { meta, payload }) => {
      if (isLatest(state, meta.requestId)) {
        put(state, {
          status: "failed",
          key: keyOf(meta.arg),
          error: payload ?? apiErrorOf(undefined),
        });
      }
    });
}

/** What was loaded for this argument, and nothing of what was loaded for another one. */
export function loadedFor<T>(loadable: Loadable<T>, arg: unknown): Loadable<T> {
  return loadable.status !== "idle" && loadable.key === keyOf(arg) ? loadable : NOT_LOADED;
}

/** Shows the record that the API returned after a change, if the screen still shows it. */
export function replaced<T extends { id: string }>(shown: Loadable<T>, record: T): Loadable<T> {
  return shown.status === "done" && shown.data.id === record.id
    ? { ...shown, data: record }
    : shown;
}

/** The same for a list of records. */
export function replacedIn<T extends { id: string }>(
  shown: Loadable<T[]>,
  record: T,
): Loadable<T[]> {
  return shown.status === "done"
    ? { ...shown, data: shown.data.map((one) => (one.id === record.id ? record : one)) }
    : shown;
}

function keyOf(arg: unknown): string {
  return JSON.stringify(arg);
}
