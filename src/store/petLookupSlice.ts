import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PetResponse } from "@/api/generatedTypes";
import { findPetsByMicrochip } from "@/api/pets";
import { createApiThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";
import {
  saveCorrectMicrochip,
  saveDeceased,
  saveMicrochip,
  saveNoLongerOwned,
  savePetDetails,
} from "./petProfileSlice";

/** The search for a Pet by its Microchip, kept so that a person can come back to it. */
export interface PetLookupState {
  microchipNumber: string;
  pets: Loadable<PetResponse[]>;
}

export const searchByMicrochip = createApiThunk("petLookup/search", findPetsByMicrochip);

const petLookupSlice = createSlice({
  name: "petLookup",
  initialState: (): PetLookupState => ({ microchipNumber: "", pets: NOT_LOADED }),
  reducers: {
    /** The result belongs to the number before, so it goes. */
    microchipNumberChanged: (state, { payload }: PayloadAction<string>) => {
      state.microchipNumber = payload;
      state.pets = NOT_LOADED;
    },
  },
  extraReducers: (builder) => {
    for (const { fulfilled } of [
      savePetDetails,
      saveDeceased,
      saveNoLongerOwned,
      saveMicrochip,
      saveCorrectMicrochip,
    ]) {
      builder.addCase(fulfilled, ({ microchipNumber, pets }, { payload }) => {
        if (pets.status === "done") {
          const isListed = pets.data.some(({ id }) => id === payload.id);
          const known = isListed
            ? pets.data.map((one) => (one.id === payload.id ? payload : one))
            : [...pets.data, payload];
          // A Pet may just have got the number, or lost it to a correction.
          pets.data = known.filter(({ microchip }) => microchip?.number === microchipNumber);
        }
      });
    }
    trackLoad(builder, searchByMicrochip, "pets");
  },
});

export const { microchipNumberChanged } = petLookupSlice.actions;
export const petLookupReducer = petLookupSlice.reducer;
