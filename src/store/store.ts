import {
  combineReducers,
  configureStore,
  type ThunkAction,
  type UnknownAction,
} from "@reduxjs/toolkit";
import type { AxiosInstance } from "axios";
import { useDispatch, useSelector } from "react-redux";
import type { ApiError } from "@/api/apiError";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { appointmentsReducer } from "./appointmentsSlice";
import { clinicReducer } from "./clinicSlice";
import { customerLookupReducer } from "./customerLookupSlice";
import { customerProfileReducer } from "./customerProfileSlice";
import { invoicesReducer } from "./invoicesSlice";
import { petLookupReducer } from "./petLookupSlice";
import { petProfileReducer } from "./petProfileSlice";
import { personLeft, signInReducer } from "./signInSlice";
import { visitsReducer } from "./visitsSlice";

/** What a tab tells the other tabs of the app about the Sign-In they share. */
export type Announcement = "signed-in" | "signed-out";

/** What the actions need from the app around the store. */
export interface AppServices {
  /** Sends requests as the signed-in person. */
  http: AxiosInstance;
  openFirstPage: () => void;
  /** Keeps the page of the address open for someone who just signed in, if their role may see it. */
  openFirstPageUnlessAllowed: (role: StaffMemberResponse["role"]) => void;
  announce: (announcement: Announcement) => void;
  /** The refresh on its way, for others to wait for. */
  refreshing?: Promise<ApiError | undefined> | undefined;
}

const sliceReducer = combineReducers({
  signIn: signInReducer,
  clinic: clinicReducer,
  appointments: appointmentsReducer,
  customerLookup: customerLookupReducer,
  customerProfile: customerProfileReducer,
  invoices: invoicesReducer,
  petLookup: petLookupReducer,
  petProfile: petProfileReducer,
  visits: visitsReducer,
});

export type RootState = ReturnType<typeof sliceReducer>;

/**
 * Empties every slice but the Sign-In itself when the person who was working here is gone, so that no slice can forget
 * to. An answer to one of their requests finds nobody waiting for it afterwards.
 */
export function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  return sliceReducer(personLeft.match(action) ? { signIn: state?.signIn } : state, action);
}

export function createStore(services: AppServices) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: services } }),
    devTools: import.meta.env.DEV,
  });
}

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<Result = void> = ThunkAction<Result, RootState, AppServices, UnknownAction>;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
