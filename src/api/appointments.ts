import type { AxiosInstance } from "axios";
import type {
  BookAppointmentAtClinicRequest,
  CheckedInAppointmentResponse,
  ClinicAppointmentResponse,
  TimeSlotAppointmentsResponse,
  TimeSlotResponse,
} from "./generatedTypes";

const appointmentsOf = (clinicId: string) => `/api/v1/clinics/${clinicId}/appointments`;

/** A day at a Clinic, such as `2026-12-31`. */
export interface ClinicDay {
  clinicId: string;
  date: string;
}

/** The Appointments of the day in every state, earliest first. */
export async function listAppointments(
  http: AxiosInstance,
  { clinicId, date }: ClinicDay,
): Promise<ClinicAppointmentResponse[]> {
  const { data } = await http.get<TimeSlotAppointmentsResponse[]>(appointmentsOf(clinicId), {
    params: { date },
  });
  return data.flatMap(({ appointments }) => appointments);
}

/** The Time Slots that the Clinic offers on this day, the full ones included. */
export async function listTimeSlots(
  http: AxiosInstance,
  { clinicId, ...params }: ClinicDay & { serviceCategoryId: string },
): Promise<TimeSlotResponse[]> {
  return (await http.get<TimeSlotResponse[]>(`/api/v1/clinics/${clinicId}/time-slots`, { params }))
    .data;
}

export interface Booking {
  clinicId: string;
  appointment: BookAppointmentAtClinicRequest;
}

export async function bookAppointment(
  http: AxiosInstance,
  { clinicId, appointment }: Booking,
): Promise<ClinicAppointmentResponse> {
  return (await http.post<ClinicAppointmentResponse>(appointmentsOf(clinicId), appointment)).data;
}

/** Looks for the Appointment of a booking whose answer got lost. */
export async function findBooked(
  http: AxiosInstance,
  { clinicId, appointment: { petId, serviceCategoryId, startsAt } }: Booking,
): Promise<ClinicAppointmentResponse | null> {
  const day = await listAppointments(http, { clinicId, date: startsAt.slice(0, 10) });
  return (
    day.find(
      (one) =>
        one.state === "BOOKED" &&
        one.petId === petId &&
        one.serviceCategoryId === serviceCategoryId &&
        one.startsAt === startsAt,
    ) ?? null
  );
}

export async function cancelAppointment(
  http: AxiosInstance,
  { id, reason }: { id: string; reason: string },
): Promise<ClinicAppointmentResponse> {
  return (
    await http.post<ClinicAppointmentResponse>(`/api/v1/appointments/${id}/cancel`, { reason })
  ).data;
}

/** The Pet arrived. Starts its Visit with this Veterinarian. */
export async function checkInAppointment(
  http: AxiosInstance,
  { id, veterinarianId }: { id: string; veterinarianId: string },
): Promise<CheckedInAppointmentResponse> {
  return (
    await http.post<CheckedInAppointmentResponse>(`/api/v1/appointments/${id}/check-in`, {
      veterinarianId,
    })
  ).data;
}
