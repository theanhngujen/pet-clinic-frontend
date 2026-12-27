import type { UnknownAction } from "@reduxjs/toolkit";
import type { ApiError } from "@/api/apiError";
import { generatedApi, type StaffSignInRequest } from "@/api/generatedApi";
import {
  requestRefresh,
  requestSignIn,
  requestSignOut,
  requestStaffMember,
} from "@/api/signInRequests";
import {
  isSamePerson,
  personLeft,
  type SignInState,
  signedIn,
  signedOut,
  signingOut,
  signOutFailed,
  starting,
  unreachable,
} from "./signInSlice";
import type { AppThunk } from "./store";

/** Finds out whether someone is signed in: on a page load, and again after the API could not be reached. */
export function start(): AppThunk<Promise<void>> {
  return async (dispatch) => {
    dispatch(starting());
    await dispatch(refreshSignIn());
  };
}

/** Signs the person in, or returns why the API refused. The credentials are not kept. */
export function signIn(credentials: StaffSignInRequest): AppThunk<Promise<ApiError | undefined>> {
  return async (dispatch, _, { announce, openFirstPageUnlessAllowed }) => {
    const answer = await requestSignIn(credentials);
    if (answer.error) {
      return answer.error;
    }
    const next = await signInWith(answer.data.accessToken);
    if (next.status === "signed-in") {
      openFirstPageUnlessAllowed(next.staffMember.role);
    }
    dispatch(changeTo(next));
    announce("signed-in");
    return undefined;
  };
}

/** Signs the current person out, so that someone else can sign in. */
export function switchUser(): AppThunk<Promise<void>> {
  return async (dispatch, _, app) => {
    dispatch(leave(signingOut()));
    app.openFirstPage();
    // A refresh still on its way would put the cookie back that the sign-out removes.
    await app.refreshing;
    const { error } = await requestSignOut();
    if (error) {
      dispatch(signOutFailed(error));
      return;
    }
    dispatch(signedOut({ ended: false }));
    app.announce("signed-out");
  };
}

/** Someone signed in on another tab, which replaced the refresh token of this one. */
export function followSignIn(): AppThunk<Promise<void>> {
  return async (dispatch, getState, app) => {
    await app.refreshing;
    if (getState().signIn.status !== "signed-in") {
      dispatch(starting());
    }
    await dispatch(refreshSignIn());
  };
}

/** The person signed out on another tab. */
export function followSignOut(): AppThunk {
  return (dispatch, _, { openFirstPage }) => {
    dispatch(leave(signedOut({ ended: false })));
    openFirstPage();
  };
}

/**
 * Gets the next access token and the person it belongs to. Requests that fail together share one refresh. Returns why
 * it failed, unless the API answered that the Sign-In is over.
 */
export function refreshSignIn(): AppThunk<Promise<ApiError | undefined>> {
  return (dispatch, getState, app) => {
    app.refreshing ??= (async () => {
      const before = getState().signIn;
      const answer = await requestRefresh();
      const next = answer.error
        ? afterRefusal(answer.error, before)
        : await signInWith(answer.data.accessToken, before);
      // The person may have signed out, or someone else in, while the refresh was on its way.
      if (getState().signIn === before) {
        dispatch(changeTo(next));
      }
      return next.status === "unreachable" ? next.error : undefined;
    })().finally(() => {
      app.refreshing = undefined;
    });
    return app.refreshing;
  };
}

async function signInWith(accessToken: string, before?: SignInState): Promise<SignInState> {
  const answer = await requestStaffMember(accessToken);
  return answer.error
    ? afterRefusal(answer.error, before)
    : { status: "signed-in", staffMember: answer.data, accessToken };
}

function afterRefusal(error: ApiError, before?: SignInState): SignInState {
  return error.status === 401
    ? { status: "signed-out", ended: before?.status === "signed-in" }
    : { status: "unreachable", error };
}

/** Moves on to the answer of the API, and clears the memory unless the same person goes on working. */
function changeTo(next: SignInState): AppThunk {
  return (dispatch, getState, { openFirstPage }) => {
    const current = getState().signIn;
    if (next.status === "unreachable") {
      // Without a connection the person stays signed in, and the request that needed the refresh shows the error.
      if (current.status !== "signed-in") {
        dispatch(unreachable(next.error));
      }
    } else if (next.status === "signed-out") {
      dispatch(leave(signedOut({ ended: next.ended })));
    } else if (next.status === "signed-in") {
      const { staffMember, accessToken } = next;
      const action = signedIn({ staffMember, accessToken });
      if (current.status === "signed-in" && !isSamePerson(current.staffMember, staffMember)) {
        dispatch(leave(action));
        openFirstPage();
      } else {
        dispatch(action);
      }
    }
  };
}

/** Takes the pages of the current person off the screen, then forgets what the API answered them. */
function leave(action: UnknownAction): AppThunk {
  return (dispatch) => {
    dispatch(action);
    dispatch(personLeft());
    dispatch(generatedApi.util.resetApiState());
  };
}
