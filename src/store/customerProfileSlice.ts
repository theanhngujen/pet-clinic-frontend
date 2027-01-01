import { createSlice } from "@reduxjs/toolkit";
import { changePhoneNumber, editCustomer, getCustomer, listPets } from "@/api/customers";
import type { CustomerResponse, PetResponse } from "@/api/generatedTypes";
import { createApiThunk, type Loadable, NOT_LOADED, replaced, trackLoad } from "./loadable";

export interface CustomerProfileState {
  customer: Loadable<CustomerResponse>;
  /** The active Pets of the Customer. */
  pets: Loadable<PetResponse[]>;
}

/** The Customer with this id. */
export const loadCustomer = createApiThunk("customerProfile/loadCustomer", getCustomer);
export const loadPetsOfCustomer = createApiThunk("customerProfile/loadPets", listPets);
export const saveCustomerDetails = createApiThunk("customerProfile/saveDetails", editCustomer);
export const savePhoneNumber = createApiThunk("customerProfile/savePhoneNumber", changePhoneNumber);

const customerProfileSlice = createSlice({
  name: "customerProfile",
  initialState: (): CustomerProfileState => ({ customer: NOT_LOADED, pets: NOT_LOADED }),
  reducers: {},
  extraReducers: (builder) => {
    for (const saved of [saveCustomerDetails.fulfilled, savePhoneNumber.fulfilled]) {
      builder.addCase(saved, (state, { payload }) => {
        state.customer = replaced(state.customer, payload);
      });
    }
    trackLoad(builder, loadCustomer, "customer");
    trackLoad(builder, loadPetsOfCustomer, "pets");
  },
});

export const customerProfileReducer = customerProfileSlice.reducer;
