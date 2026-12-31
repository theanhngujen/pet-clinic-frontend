import { createSlice } from "@reduxjs/toolkit";
import { getClinic } from "@/api/clinics";
import type { ClinicResponse } from "@/api/generatedTypes";
import { createLoadThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

/** The Clinic of the signed-in person. It is loaded once for each person who signs in. */
export interface ClinicState {
  own: Loadable<ClinicResponse>;
}

export const loadOwnClinic = createLoadThunk(
  "clinic/loadOwn",
  getClinic,
  ({ clinic: { own } }) => own.status === "idle" || own.status === "failed",
);

const clinicSlice = createSlice({
  name: "clinic",
  initialState: (): ClinicState => ({ own: NOT_LOADED }),
  reducers: {},
  extraReducers: (builder) => {
    trackLoad(builder, loadOwnClinic, "own");
  },
});

export const clinicReducer = clinicSlice.reducer;
