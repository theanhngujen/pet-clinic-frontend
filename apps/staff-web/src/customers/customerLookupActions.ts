import { nanoid } from "@reduxjs/toolkit";
import { apiErrorOf } from "../api/apiError";
import { type CustomerResponse, generatedApi } from "../api/generatedApi";
import type { AppThunk } from "../store";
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
  return async (dispatch, getState) => {
    const { draft } = getState().customerLookup;
    if (draft?.step.kind !== "ready") {
      return undefined;
    }
    const request = nanoid();
    dispatch(saveSent({ request }));
    const { name, phoneNumber } = draft;
    const { data: customer, error } = await dispatch(
      generatedApi.endpoints.customerCreate.initiate(
        { createCustomerRequest: { name, phoneNumber } },
        { track: false },
      ),
    );
    if (customer) {
      dispatch(saved({ request, customer }));
      return customer;
    }
    const refusal = apiErrorOf(error);
    if (refusal.code === "duplicate-phone") {
      await dispatch(recheck("duplicate"));
    } else {
      dispatch(saveFailed({ request, error: refusal }));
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

/** The Customer with this number. The API reads any common way to write one. */
function lookUp(phoneNumber: string): AppThunk<Promise<LookupAnswer>> {
  return async (dispatch) => {
    const result = await dispatch(
      generatedApi.endpoints.customerFindByPhoneNumber.initiate(
        { phoneNumber },
        { forceRefetch: true, subscribe: false },
      ),
    );
    // After a failure the result still has the data of an earlier lookup, so the data alone proves nothing.
    return result.isSuccess
      ? { customer: result.data[0] ?? null }
      : { error: apiErrorOf(result.error ?? {}) };
  };
}
