import { createAction, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApiError } from "../api/apiError";
import type { StaffMemberResponse } from "../api/generatedApi";

/** Whose Sign-In this tab uses. The access token lives here only, so that it is gone with the page (ADR 0004). */
export type SignInState =
  /** Finding out whether someone is signed in. */
  | { status: "starting" }
  /** The API did not say whether someone is signed in. */
  | { status: "unreachable"; error: ApiError }
  /** `ended` tells the person that the Sign-In they were using is over. */
  | { status: "signed-out"; ended: boolean }
  | { status: "signed-in"; staffMember: StaffMemberResponse; accessToken: string }
  | { status: "signing-out" }
  /** The browser still holds the refresh token, so a reload would sign the previous person in. */
  | { status: "sign-out-failed"; error: ApiError };

/** The person who was working here is gone. Every slice drops what it holds of Customers, drafts included. */
export const personLeft = createAction("signIn/personLeft");

const signInSlice = createSlice({
  name: "signIn",
  initialState: (): SignInState => ({ status: "starting" }),
  reducers: {
    starting: (): SignInState => ({ status: "starting" }),
    unreachable: (_, { payload }: PayloadAction<ApiError>): SignInState => ({
      status: "unreachable",
      error: payload,
    }),
    signedIn: (
      _,
      { payload }: PayloadAction<{ staffMember: StaffMemberResponse; accessToken: string }>,
    ): SignInState => ({ status: "signed-in", ...payload }),
    signedOut: (_, { payload }: PayloadAction<{ ended: boolean }>): SignInState => ({
      status: "signed-out",
      ended: payload.ended,
    }),
    signingOut: (): SignInState => ({ status: "signing-out" }),
    signOutFailed: (_, { payload }: PayloadAction<ApiError>): SignInState => ({
      status: "sign-out-failed",
      error: payload,
    }),
  },
});

export const { starting, unreachable, signedIn, signedOut, signingOut, signOutFailed } =
  signInSlice.actions;
export const signInReducer = signInSlice.reducer;

/** Whether what one of them has on screen may stay for the other: the same person, still in the same position. */
export function isSamePerson(one: StaffMemberResponse, other: StaffMemberResponse): boolean {
  return one.id === other.id && one.role === other.role && one.clinicId === other.clinicId;
}
