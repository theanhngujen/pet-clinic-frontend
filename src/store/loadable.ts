import {
  type ActionReducerMapBuilder,
  type AsyncThunk,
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

export type LoadThunk<T, Arg> = AsyncThunk<T, Arg, ThunkConfig>;

/** A request to the API that loads something. Its actions hold the argument, so it is not for secrets. */
export function createLoadThunk<T, Arg>(
  type: string,
  request: (http: AxiosInstance, arg: Arg) => Promise<T>,
  shouldLoad: (state: RootState) => boolean = () => true,
): LoadThunk<T, Arg> {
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
export function trackLoad<Field extends string, T, Arg>(
  builder: ActionReducerMapBuilder<Record<Field, Loadable<T>>>,
  thunk: LoadThunk<T, Arg>,
  field: Field,
): void {
  type State = Draft<Record<Field, Loadable<T>>>;
  const put = (state: State, value: Loadable<T>) => {
    (state as Record<Field, Loadable<T>>)[field] = value;
  };
  const isLatest = (state: State, request: string) => {
    const current = (state as Record<Field, Loadable<T>>)[field];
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

function keyOf(arg: unknown): string {
  return JSON.stringify(arg);
}
