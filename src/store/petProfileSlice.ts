import { createSlice } from "@reduxjs/toolkit";
import type {
  EarlierMicrochipNumberResponse,
  PetResponse,
  VaccinationResponse,
  VisitResponse,
} from "@/api/generatedTypes";
import {
  addPet,
  changePhoto,
  correctMicrochip,
  editPet,
  getPet,
  listEarlierMicrochipNumbers,
  listVaccinations,
  listVisitsOfPet,
  markDeceased,
  markNoLongerOwned,
  recordMicrochip,
} from "@/api/pets";
import {
  createApiThunk,
  type Loadable,
  NOT_LOADED,
  replaced,
  replacedIn,
  trackLoad,
} from "./loadable";
import { saveCompletion, saveWeight } from "./visitsSlice";

export interface PetProfileState {
  pet: Loadable<PetResponse>;
  earlierMicrochipNumbers: Loadable<EarlierMicrochipNumberResponse[]>;
  vaccinations: Loadable<VaccinationResponse[]>;
  visits: Loadable<VisitResponse[]>;
}

export const loadPet = createApiThunk("petProfile/loadPet", getPet);
export const loadEarlierMicrochipNumbers = createApiThunk(
  "petProfile/loadEarlierMicrochipNumbers",
  listEarlierMicrochipNumbers,
);
export const loadVaccinations = createApiThunk("petProfile/loadVaccinations", listVaccinations);
export const loadVisitsOfPet = createApiThunk("petProfile/loadVisits", listVisitsOfPet);

export const saveNewPet = createApiThunk("petProfile/add", addPet);
export const savePetDetails = createApiThunk("petProfile/saveDetails", editPet);
export const savePhoto = createApiThunk("petProfile/savePhoto", changePhoto);
export const saveDeceased = createApiThunk("petProfile/markDeceased", markDeceased);
export const saveNoLongerOwned = createApiThunk("petProfile/markNoLongerOwned", markNoLongerOwned);
export const saveMicrochip = createApiThunk("petProfile/recordMicrochip", recordMicrochip);
export const saveCorrectMicrochip = createApiThunk("petProfile/correctMicrochip", correctMicrochip);

const petProfileSlice = createSlice({
  name: "petProfile",
  initialState: (): PetProfileState => ({
    pet: NOT_LOADED,
    earlierMicrochipNumbers: NOT_LOADED,
    vaccinations: NOT_LOADED,
    visits: NOT_LOADED,
  }),
  reducers: {},
  extraReducers: (builder) => {
    for (const { fulfilled } of [
      savePetDetails,
      savePhoto,
      saveDeceased,
      saveNoLongerOwned,
      saveMicrochip,
      saveCorrectMicrochip,
    ]) {
      builder.addCase(fulfilled, (state, { payload }) => {
        state.pet = replaced(state.pet, payload);
      });
    }
    for (const { fulfilled } of [saveWeight, saveCompletion]) {
      builder.addCase(fulfilled, (state, { payload }) => {
        state.visits = replacedIn(state.visits, payload);
      });
    }
    trackLoad(builder, loadPet, "pet");
    trackLoad(builder, loadEarlierMicrochipNumbers, "earlierMicrochipNumbers");
    trackLoad(builder, loadVaccinations, "vaccinations");
    trackLoad(builder, loadVisitsOfPet, "visits");
  },
});

export const petProfileReducer = petProfileSlice.reducer;
