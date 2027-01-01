import { createSlice } from "@reduxjs/toolkit";
import type { ServicePerformedResponse, VisitResponse } from "@/api/generatedTypes";
import {
  addService,
  completeVisit,
  findAdded,
  findStarted,
  listOpenVisits,
  listServices,
  listServicesPerformed,
  listVisitsOfDay,
  type OfferedService,
  recordWeight,
  removeService,
  startVisit,
} from "@/api/visits";
import { createApiThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

export interface VisitsState {
  /** The Visits of the Pets that are at the Clinic now. */
  open: Loadable<VisitResponse[]>;
  /** The Visits that started on the day on screen. */
  day: Loadable<VisitResponse[]>;
  /** The Services performed at the Visit on screen. */
  servicesPerformed: Loadable<ServicePerformedResponse[]>;
  /** What can be added. */
  services: Loadable<OfferedService[]>;
}

export const loadOpenVisits = createApiThunk("visits/loadOpen", listOpenVisits);
export const loadVisitsOfDay = createApiThunk("visits/loadDay", listVisitsOfDay);
export const loadServicesPerformed = createApiThunk(
  "visits/loadServicesPerformed",
  listServicesPerformed,
);
export const loadServices = createApiThunk("visits/loadServices", listServices);

export const saveVisitStart = createApiThunk("visits/start", startVisit);
export const checkVisitStart = createApiThunk("visits/checkStart", findStarted);
export const saveWeight = createApiThunk("visits/recordWeight", recordWeight);
export const saveCompletion = createApiThunk("visits/complete", completeVisit);
export const saveService = createApiThunk("visits/addService", addService);
export const checkService = createApiThunk("visits/checkService", findAdded);
export const saveServiceRemoval = createApiThunk("visits/removeService", removeService);

const visitsSlice = createSlice({
  name: "visits",
  initialState: (): VisitsState => ({
    open: NOT_LOADED,
    day: NOT_LOADED,
    servicesPerformed: NOT_LOADED,
    services: NOT_LOADED,
  }),
  reducers: {},
  extraReducers: (builder) => {
    trackLoad(builder, loadOpenVisits, "open");
    trackLoad(builder, loadVisitsOfDay, "day");
    trackLoad(builder, loadServicesPerformed, "servicesPerformed");
    trackLoad(builder, loadServices, "services");
  },
});

export const visitsReducer = visitsSlice.reducer;
