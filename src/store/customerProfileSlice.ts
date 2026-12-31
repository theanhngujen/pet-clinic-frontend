import { createSlice } from "@reduxjs/toolkit";
import { getCustomer } from "@/api/customers";
import type { CustomerResponse } from "@/api/generatedTypes";
import { createLoadThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

export interface CustomerProfileState {
  customer: Loadable<CustomerResponse>;
}

/** The Customer with this id. */
export const loadCustomer = createLoadThunk("customerProfile/loadCustomer", getCustomer);

const customerProfileSlice = createSlice({
  name: "customerProfile",
  initialState: (): CustomerProfileState => ({ customer: NOT_LOADED }),
  reducers: {},
  extraReducers: (builder) => {
    trackLoad(builder, loadCustomer, "customer");
  },
});

export const customerProfileReducer = customerProfileSlice.reducer;
