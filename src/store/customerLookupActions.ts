import { nanoid } from "@reduxjs/toolkit";
import { apiErrorOf } from "@/api/apiError";
import { createCustomer, findCustomer } from "@/api/customers";
import type { CustomerResponse } from "@/api/generatedTypes";
import {
  type LookupAnswer,
  recheckAnswered,
  type RecheckReason,
  recheckSent,
  saved,
  saveFailed,
  saveSent,
  searchAnswered,
  searchSent,
} from "./customerLookupSlice";
import type { AppThunk } from "./store";

/** Looks up the number in the search field, unless that is on its way or a Customer is being created for it. */
export function search(): AppThunk<Promise<void>> {
  return async (dispatch, getState) => {
    const { phoneNumber, outcome, draft } = getState().customerLookup;
    if (outcome.kind === "searching" || draft) {
      return;
    }
    const request = nanoid();
    dispatch(searchSent({ request }));
    dispatch(searchAnswered({ request, answer: await dispatch(lookUp(phoneNumber)) }));
  };
}

/** Creates the Customer of the draft and returns them, or finds out whether they exist when the API did not. */
export function save(): AppThunk<Promise<CustomerResponse | undefined>> {
  return async (dispatch, getState, { http }) => {
    const { draft } = getState().customerLookup;
    if (draft?.step.kind !== "ready") {
      return undefined;
    }
    const request = nanoid();
    dispatch(saveSent({ request }));
    const { name, phoneNumber } = draft;
    try {
      const customer = await createCustomer(http, { name, phoneNumber });
      dispatch(saved({ request, customer }));
      return customer;
    } catch (failure) {
      const error = apiErrorOf(failure);
      if (error.code === "duplicate-phone") {
        await dispatch(recheck("duplicate"));
      } else {
        dispatch(saveFailed({ request, error }));
      }
    }
    return undefined;
  };
}

/** Looks the number of the draft up again, to learn whether it has a Customer by now. */
export function recheck(after: RecheckReason): AppThunk<Promise<void>> {
  return async (dispatch, getState) => {
    const { draft } = getState().customerLookup;
    if (!draft || draft.step.kind === "checking") {
      return;
    }
    const request = nanoid();
    dispatch(recheckSent({ request, after }));
    dispatch(recheckAnswered({ request, answer: await dispatch(lookUp(draft.phoneNumber)) }));
  };
}

function lookUp(phoneNumber: string): AppThunk<Promise<LookupAnswer>> {
  return async (_dispatch, _getState, { http }) => {
    try {
      return { customer: await findCustomer(http, phoneNumber) };
    } catch (failure) {
      return { error: apiErrorOf(failure) };
    }
  };
}
