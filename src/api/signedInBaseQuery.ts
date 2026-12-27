import {
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryMeta,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";
import { refreshSignIn } from "@/store/signInActions";
import { isSamePerson, type SignInState } from "@/store/signInSlice";
import type { AppDispatch, RootState } from "@/store/store";
import { type ApiError, TIMEOUT_MS, toApiError } from "./apiError";

type SignedInBaseQuery = BaseQueryFn<
  string | FetchArgs,
  unknown,
  ApiError,
  object,
  FetchBaseQueryMeta
>;

const send = fetchBaseQuery({
  baseUrl: window.location.origin,
  timeout: TIMEOUT_MS,
  prepareHeaders: (headers, { getState }) => {
    const signIn = signInOf(getState());
    if (signIn.status === "signed-in") {
      headers.set("Authorization", `Bearer ${signIn.accessToken}`);
    }
  },
});

const sendOnce: SignedInBaseQuery = async (args, api, extraOptions) => {
  const { data, error, meta } = await send(args, api, extraOptions);
  return error ? { error: toApiError(meta?.response, error.data), meta } : { data, meta };
};

/**
 * Sends a request as the signed-in person. When the API no longer accepts the access token, it refreshes the Sign-In
 * once and sends the request again. The API refused it before applying it, so repeating a state change is safe too.
 */
export const signedInBaseQuery: SignedInBaseQuery = async (args, api, extraOptions) => {
  const dispatch = api.dispatch as AppDispatch;
  const sender = signInOf(api.getState());
  const answer = await sendOnce(args, api, extraOptions);
  if (answer.error?.status !== 401) {
    return answer;
  }
  // Another request may have refreshed the Sign-In while this one was on its way.
  if (!hasNewAccessToken(sender, signInOf(api.getState()))) {
    const refreshError = await dispatch(refreshSignIn());
    if (refreshError) {
      return { error: refreshError };
    }
  }
  // By now someone else may be signed in, and the API would record the request under their name.
  return hasNewAccessToken(sender, signInOf(api.getState()))
    ? sendOnce(args, api, extraOptions)
    : answer;
};

function signInOf(state: unknown): SignInState {
  return (state as RootState).signIn;
}

function hasNewAccessToken(sender: SignInState, current: SignInState): boolean {
  return (
    sender.status === "signed-in" &&
    current.status === "signed-in" &&
    isSamePerson(sender.staffMember, current.staffMember) &&
    sender.accessToken !== current.accessToken
  );
}
