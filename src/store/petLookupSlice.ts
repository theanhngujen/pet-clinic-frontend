import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PetResponse } from "@/api/generatedTypes";
import { findPetsByMicrochip } from "@/api/pets";
import { createApiThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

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
    trackLoad(builder, searchByMicrochip, "pets");
  },
});

export const { microchipNumberChanged } = petLookupSlice.actions;
export const petLookupReducer = petLookupSlice.reducer;
