import { createSlice } from "@reduxjs/toolkit";
import {
  bookAppointment,
  cancelAppointment,
  checkInAppointment,
  findBooked,
  listAppointments,
  listTimeSlots,
} from "@/api/appointments";
import type { ClinicAppointmentResponse, TimeSlotResponse } from "@/api/generatedTypes";
import { createApiThunk, type Loadable, NOT_LOADED, replacedIn, trackLoad } from "./loadable";

export interface AppointmentsState {
  /** The Appointments of the day on screen. */
  day: Loadable<ClinicAppointmentResponse[]>;
  /** What can be booked on the day that the booking is for. */
  timeSlots: Loadable<TimeSlotResponse[]>;
}

export const loadAppointments = createApiThunk("appointments/loadDay", listAppointments);
export const loadTimeSlots = createApiThunk("appointments/loadTimeSlots", listTimeSlots);
export const saveBooking = createApiThunk("appointments/book", bookAppointment);
export const checkBooking = createApiThunk("appointments/checkBooking", findBooked);
export const saveCancellation = createApiThunk("appointments/cancel", cancelAppointment);
export const saveCheckIn = createApiThunk("appointments/checkIn", checkInAppointment);

const appointmentsSlice = createSlice({
  name: "appointments",
  initialState: (): AppointmentsState => ({ day: NOT_LOADED, timeSlots: NOT_LOADED }),
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(saveCancellation.fulfilled, (state, { payload }) => {
      state.day = replacedIn(state.day, payload);
    });
    trackLoad(builder, loadAppointments, "day");
    trackLoad(builder, loadTimeSlots, "timeSlots");
  },
});

export const appointmentsReducer = appointmentsSlice.reducer;
