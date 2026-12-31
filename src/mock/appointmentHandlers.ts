import { HttpResponse } from "msw";
import type { BookAppointmentAtClinicRequest, TimeSlotResponse } from "@/api/generatedTypes";
import { today } from "@/utils/dates";
import { type FakeApi, FRONT_DESK, refuse, STAFF } from "./fakeApi";
import {
  appointment,
  clinic,
  type FakeDb,
  serviceCategories,
  staff,
  veterinarian,
  visit,
} from "./sampleData";

const CAPACITY = 2;

/** Every half hour from 08:00 to 18:00, except on Sundays. The times that have passed today stay, unlike in the API. */
function timeSlotsOn(date: string, serviceCategoryId: string, db: FakeDb): TimeSlotResponse[] {
  if (new Date(date).getUTCDay() === 0) {
    return [];
  }
  return Array.from({ length: 20 }, (_, index) => {
    const hour = String(8 + Math.floor(index / 2)).padStart(2, "0");
    const startsAt = `${date}T${hour}:${index % 2 === 0 ? "00" : "30"}`;
    const taken = db.appointments.filter(
      (one) =>
        one.startsAt === startsAt &&
        one.serviceCategoryId === serviceCategoryId &&
        one.state !== "CANCELLED",
    ).length;
    return { startsAt, remainingCapacity: Math.max(0, CAPACITY - taken) };
  });
}

/** Appointments of the Clinic, and what can be chosen for one. */
export function appointmentHandlers(api: FakeApi) {
  return [
    api.on("get", "/service-categories", STAFF, () => HttpResponse.json(serviceCategories)),
    api.on("get", `/clinics/${clinic.id}/veterinarians`, FRONT_DESK, () =>
      HttpResponse.json(
        staff
          .filter(({ role }) => role === veterinarian.role)
          .map(({ id, username }) => ({ id, username })),
      ),
    ),
    api.on("get", `/clinics/${clinic.id}/time-slots`, FRONT_DESK, ({ query, db }) =>
      HttpResponse.json(
        timeSlotsOn(query.get("date") ?? today(), query.get("serviceCategoryId") ?? "", db),
      ),
    ),
    api.on("get", `/clinics/${clinic.id}/appointments`, FRONT_DESK, ({ query, db }) => {
      const day = db.appointments.filter(({ startsAt }) =>
        startsAt.startsWith(query.get("date") ?? ""),
      );
      const starts = [...new Set(day.map(({ startsAt }) => startsAt))].sort();
      return HttpResponse.json(
        starts.map((startsAt) => ({
          startsAt,
          appointments: day.filter((one) => one.startsAt === startsAt),
        })),
      );
    }),
    api.on("post", `/clinics/${clinic.id}/appointments`, FRONT_DESK, ({ body, db }) => {
      const {
        petId,
        serviceCategoryId,
        startsAt,
        note = null,
      } = body as BookAppointmentAtClinicRequest;
      const pet = db.pets.find(({ id }) => id === petId);
      const slot = timeSlotsOn(startsAt.slice(0, 10), serviceCategoryId, db).find(
        (one) => one.startsAt === startsAt,
      );
      if (!pet) {
        return refuse(404, "pet-not-found");
      }
      if (pet.status !== "ACTIVE") {
        return refuse(409, "pet-not-active");
      }
      if (!slot) {
        return refuse(409, "time-slot-not-offered");
      }
      if (
        db.appointments.some(
          (one) => one.petId === petId && one.startsAt === startsAt && one.state === "BOOKED",
        )
      ) {
        return refuse(409, "pet-already-booked");
      }
      if (slot.remainingCapacity === 0) {
        return refuse(409, "slot-full");
      }
      const booked = appointment(api.storage.newId(), pet, startsAt, { serviceCategoryId, note });
      db.appointments.push(booked);
      return HttpResponse.json(booked, { status: 201 });
    }),
    api.on("post", "/appointments/:id/cancel", FRONT_DESK, ({ params, body, db }) => {
      const found = db.appointments.find(({ id }) => id === params.id);
      if (found?.state !== "BOOKED") {
        return refuse(409, "appointment-not-booked");
      }
      found.state = "CANCELLED";
      found.cancellationReason = (body as { reason: string }).reason;
      return HttpResponse.json(found);
    }),
    api.on("post", "/appointments/:id/check-in", FRONT_DESK, ({ params, body, db }) => {
      const found = db.appointments.find(({ id }) => id === params.id);
      const pet = db.pets.find(({ id }) => id === found?.petId);
      if (found?.state !== "BOOKED" || !pet) {
        return refuse(409, "appointment-not-booked");
      }
      const chosen = staff.find(
        ({ id }) => id === (body as { veterinarianId: string }).veterinarianId,
      );
      if (!chosen) {
        return refuse(404, "veterinarian-not-found");
      }
      found.state = "CHECKED_IN";
      const started = visit(api.storage.newId(), pet, {
        appointmentId: found.id,
        veterinarianId: chosen.id,
        veterinarianUsername: chosen.username,
      });
      db.visits.push(started);
      return HttpResponse.json({ visitId: started.id, appointment: found });
    }),
  ];
}
