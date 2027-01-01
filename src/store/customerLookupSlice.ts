import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { displayPhoneNumber } from "@/utils/phoneNumber";
import { saveCustomerDetails, savePhoneNumber } from "./customerProfileSlice";
import type { ApiError } from "@/api/apiError";
import type { CustomerResponse } from "@/api/generatedTypes";

/** The last lookup and the draft of a new Customer. They stay while the person works, so that they can come back. */
export interface CustomerLookupState {
  /** The number in the search field, as typed. */
  phoneNumber: string;
  outcome: LookupOutcome;
  /** The Customer being created for a number that nobody has yet. */
  draft: CustomerDraft | null;
}

export type LookupOutcome =
  | { kind: "none" }
  | { kind: "searching"; request: string }
  | { kind: "invalid" }
  | { kind: "failed"; error: ApiError }
  | { kind: "empty"; phoneNumber: string }
  | { kind: "match"; customer: CustomerResponse; reason: MatchReason };

/** Why this Customer is shown: the search, or what became of the draft. */
export type MatchReason = "searched" | "created" | "duplicate" | "recovered";

export interface CustomerDraft {
  /** The number of the empty lookup, exactly as it was sent. */
  phoneNumber: string;
  name: string;
  step: DraftStep;
  invalidFields: DraftField[];
}

export type DraftField = "name" | "phoneNumber";

export type DraftStep =
  /** The number was looked up and has no Customer. A refused save may be sent again. */
  | { kind: "ready"; stillEmpty?: boolean; refusal?: ApiError }
  | { kind: "saving"; request: string }
  /** Looking the number up again, to learn whether the Customer exists by now. */
  | { kind: "checking"; request: string; after: RecheckReason }
  | { kind: "unchecked"; after: RecheckReason; checkFailed: boolean; error: ApiError };

/** The API knows the number already, or did not say whether it saved the Customer. */
export type RecheckReason = "duplicate" | "unknown";

export type LookupAnswer = { customer: CustomerResponse | null } | { error: ApiError };

const initialState: CustomerLookupState = {
  phoneNumber: "",
  outcome: { kind: "none" },
  draft: null,
};

const customerLookupSlice = createSlice({
  name: "customerLookup",
  initialState,
  reducers: {
    phoneNumberChanged: (state, { payload }: PayloadAction<string>) => {
      state.phoneNumber = payload;
      state.outcome = { kind: "none" };
    },
    searchSent: (state, { payload }: PayloadAction<{ request: string }>) => {
      state.outcome = { kind: "searching", request: payload.request };
    },
    searchAnswered: (
      state,
      { payload }: PayloadAction<{ request: string; answer: LookupAnswer }>,
    ) => {
      // The number was edited since, or someone else works here now.
      if (state.outcome.kind !== "searching" || state.outcome.request !== payload.request) {
        return;
      }
      state.outcome = outcomeOf(payload.answer, state.phoneNumber);
    },
    draftOpened: (state) => {
      if (state.outcome.kind === "empty") {
        state.draft = {
          phoneNumber: state.outcome.phoneNumber,
          name: "",
          step: { kind: "ready" },
          invalidFields: [],
        };
      }
    },
    draftNameChanged: ({ draft }, { payload }: PayloadAction<string>) => {
      if (draft) {
        draft.name = payload;
        draft.invalidFields = draft.invalidFields.filter((field) => field !== "name");
      }
    },
    /** Goes back to the empty result, unless the number may have a Customer by now. */
    draftCancelled: (state) => {
      if (state.draft?.step.kind !== "ready") {
        state.outcome = { kind: "none" };
      }
      state.draft = null;
    },
    /** Leaves the number in the search field to be edited and looked up again. */
    numberChangeRequested: (state) => {
      state.outcome = { kind: "none" };
      state.draft = null;
    },
    saveSent: ({ draft }, { payload }: PayloadAction<{ request: string }>) => {
      if (draft) {
        draft.step = { kind: "saving", request: payload.request };
        draft.invalidFields = [];
      }
    },
    saved: (state, { payload }: PayloadAction<{ request: string; customer: CustomerResponse }>) => {
      if (isWaitingFor(state.draft, payload.request)) {
        state.outcome = { kind: "match", customer: payload.customer, reason: "created" };
        state.draft = null;
      }
    },
    saveFailed: ({ draft }, { payload }: PayloadAction<{ request: string; error: ApiError }>) => {
      if (draft && isWaitingFor(draft, payload.request)) {
        const { error } = payload;
        draft.invalidFields = invalidFieldsOf(error);
        draft.step = isRefusal(error)
          ? { kind: "ready", ...(draft.invalidFields.length === 0 && { refusal: error }) }
          : { kind: "unchecked", after: "unknown", checkFailed: false, error };
      }
    },
    recheckSent: (
      { draft },
      { payload }: PayloadAction<{ request: string; after: RecheckReason }>,
    ) => {
      if (draft) {
        draft.step = { kind: "checking", ...payload };
      }
    },
    recheckAnswered: (
      state,
      { payload }: PayloadAction<{ request: string; answer: LookupAnswer }>,
    ) => {
      const { draft } = state;
      if (draft?.step.kind !== "checking" || !isWaitingFor(draft, payload.request)) {
        return;
      }
      const { after } = draft.step;
      const { answer } = payload;
      if ("error" in answer) {
        draft.step = { kind: "unchecked", after, checkFailed: true, error: answer.error };
      } else if (answer.customer) {
        const reason = after === "duplicate" ? "duplicate" : "recovered";
        state.outcome = { kind: "match", customer: answer.customer, reason };
        state.draft = null;
      } else {
        draft.step = { kind: "ready", stillEmpty: true };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveCustomerDetails.fulfilled, ({ outcome }, { payload }) => {
        if (outcome.kind === "match" && outcome.customer.id === payload.id) {
          outcome.customer = payload;
        }
      })
      .addCase(savePhoneNumber.fulfilled, (state, { payload }) => {
        if (state.outcome.kind !== "match") {
          return;
        }
        const { customer } = state.outcome;
        if (customer.id === payload.id) {
          state.outcome.customer = payload;
          state.phoneNumber = displayPhoneNumber(payload.phoneNumber);
        } else if (customer.phoneNumber === payload.phoneNumber) {
          // The number was taken over from this Customer, who is deleted.
          state.outcome = { kind: "none" };
        }
      });
  },
});

export const {
  phoneNumberChanged,
  searchSent,
  searchAnswered,
  draftOpened,
  draftNameChanged,
  draftCancelled,
  numberChangeRequested,
  saveSent,
  saved,
  saveFailed,
  recheckSent,
  recheckAnswered,
} = customerLookupSlice.actions;
export const customerLookupReducer = customerLookupSlice.reducer;

function outcomeOf(answer: LookupAnswer, phoneNumber: string): LookupOutcome {
  if ("error" in answer) {
    return answer.error.status === 400
      ? { kind: "invalid" }
      : { kind: "failed", error: answer.error };
  }
  return answer.customer
    ? { kind: "match", customer: answer.customer, reason: "searched" }
    : { kind: "empty", phoneNumber };
}

/** Whether the draft still waits for the answer to this request, and nobody closed it meanwhile. */
function isWaitingFor(draft: CustomerDraft | null, request: string): boolean {
  return draft !== null && "request" in draft.step && draft.step.request === request;
}

/** Whether the API said no. Otherwise the Customer may have been created. */
function isRefusal({ status }: ApiError): boolean {
  return status !== null && status >= 400 && status < 500;
}

function invalidFieldsOf({ status, code, invalidFields }: ApiError): DraftField[] {
  if (code === "invalid-phone-number") {
    return ["phoneNumber"];
  }
  return status === 400
    ? (["name", "phoneNumber"] as const).filter((field) => invalidFields.includes(field))
    : [];
}
