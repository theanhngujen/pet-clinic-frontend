import { createSlice } from "@reduxjs/toolkit";
import { getClinic, listServiceCategories, listVeterinarians } from "@/api/clinics";
import type {
  ClinicResponse,
  ServiceCategoryResponse,
  VeterinarianResponse,
} from "@/api/generatedTypes";
import { createApiThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

/** The Clinic of the signed-in person, which is loaded once for each of them, and what can be chosen there. */
export interface ClinicState {
  own: Loadable<ClinicResponse>;
  veterinarians: Loadable<VeterinarianResponse[]>;
  serviceCategories: Loadable<ServiceCategoryResponse[]>;
}

export const loadOwnClinic = createApiThunk(
  "clinic/loadOwn",
  getClinic,
  ({ clinic: { own } }) => own.status === "idle" || own.status === "failed",
);

export const loadVeterinarians = createApiThunk("clinic/loadVeterinarians", listVeterinarians);
export const loadServiceCategories = createApiThunk(
  "clinic/loadServiceCategories",
  listServiceCategories,
);

const clinicSlice = createSlice({
  name: "clinic",
  initialState: (): ClinicState => ({
    own: NOT_LOADED,
    veterinarians: NOT_LOADED,
    serviceCategories: NOT_LOADED,
  }),
  reducers: {},
  extraReducers: (builder) => {
    trackLoad(builder, loadOwnClinic, "own");
    trackLoad(builder, loadVeterinarians, "veterinarians");
    trackLoad(builder, loadServiceCategories, "serviceCategories");
  },
});

export const clinicReducer = clinicSlice.reducer;
