import { configureStore, type ThunkAction, type UnknownAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import type { ApiError } from "./api/apiError";
import { generatedApi, type StaffMemberResponse } from "./api/generatedApi";
import { customerLookupReducer } from "./customers/customerLookupSlice";
import { signInReducer } from "./signIn/signInSlice";

/** What a tab tells the other tabs of the app about the Sign-In they share. */
export type Announcement = "signed-in" | "signed-out";

/** What the actions need from the app around the store. */
export interface AppServices {
  openFirstPage: () => void;
  /** Keeps the page of the address open for someone who just signed in, if their role may see it. */
  openFirstPageUnlessAllowed: (role: StaffMemberResponse["role"]) => void;
  announce: (announcement: Announcement) => void;
  /** The refresh on its way, for others to wait for. */
  refreshing?: Promise<ApiError | undefined> | undefined;
}

export function createStore(services: AppServices) {
  return configureStore({
    reducer: {
      signIn: signInReducer,
      customerLookup: customerLookupReducer,
      [generatedApi.reducerPath]: generatedApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: services } }).concat(generatedApi.middleware),
    devTools: import.meta.env.DEV,
  });
}

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<Result = void> = ThunkAction<Result, RootState, AppServices, UnknownAction>;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
