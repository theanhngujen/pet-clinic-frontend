import { HttpResponse } from "msw";
import type { RecordWeightRequest, StartVisitRequest, VisitResponse } from "@/api/generatedTypes";
import { displayDateOf } from "@/utils/dates";
import { issueInvoice } from "./invoiceHandlers";
import { type FakeApi, FRONT_DESK, refuse, STAFF } from "./fakeApi";
import {
  clinic,
  type FakeDb,
  priceOf,
  servicePerformed,
  services,
  staff,
  veterinarian,
  visit,
} from "./sampleData";

const earliestFirst = (one: VisitResponse, other: VisitResponse) =>
  one.startedAt.localeCompare(other.startedAt);

/** Visits of the Clinic with the Services performed. */
export function visitHandlers(api: FakeApi) {
  /** Answers a change to an open Visit. */
  const onOpenVisit = (
    method: "post" | "put" | "delete",
    path: string,
    answer: (call: {
      found: VisitResponse;
      params: Record<string, string>;
      body: unknown;
      db: FakeDb;
    }) => Response,
  ) =>
    api.on(method, `/visits/:id${path}`, FRONT_DESK, ({ params, body, db }) => {
      const found = db.visits.find(({ id }) => id === params.id);
      if (!found) {
        return refuse(404, "visit-not-found");
      }
      return found.state === "OPEN"
        ? answer({ found, params, body, db })
        : refuse(409, "visit-not-open");
    });

  return [
    api.on("get", "/services", STAFF, () => HttpResponse.json(services)),
    api.on("get", `/clinics/${clinic.id}/visits/open`, FRONT_DESK, ({ db }) =>
      HttpResponse.json(db.visits.filter(({ state }) => state === "OPEN").sort(earliestFirst)),
    ),
    api.on("get", `/clinics/${clinic.id}/visits`, FRONT_DESK, ({ query, db }) => {
      const [year, month, day] = (query.get("date") ?? "").split("-");
      return HttpResponse.json(
        db.visits
          .filter(
            ({ clinicId, startedAt }) =>
              clinicId === clinic.id && displayDateOf(startedAt) === `${day}/${month}/${year}`,
          )
          .sort(earliestFirst),
      );
    }),
    api.on("post", `/clinics/${clinic.id}/visits`, FRONT_DESK, ({ body, db }) => {
      const { petId, veterinarianId, emergency } = body as StartVisitRequest;
      const pet = db.pets.find(({ id }) => id === petId);
      const chosen = staff.find(
        ({ id, role }) => id === veterinarianId && role === veterinarian.role,
      );
      if (pet?.status !== "ACTIVE") {
        return pet ? refuse(409, "pet-not-active") : refuse(404, "pet-not-found");
      }
      if (!chosen) {
        return refuse(404, "veterinarian-not-found");
      }
      const started = visit(api.storage.newId(), pet, {
        emergency,
        veterinarianId,
        veterinarianUsername: chosen.username,
      });
      db.visits.push(started);
      return HttpResponse.json(started, { status: 201 });
    }),
    onOpenVisit("put", "/weight", ({ found, body, db }) => {
      const { weightKg, version } = body as RecordWeightRequest;
      if (version !== found.version) {
        return refuse(409, "concurrent-modification");
      }
      found.weightKg = weightKg;
      found.version += 1;
      for (const performed of db.servicesPerformed.filter(({ visitId }) => visitId === found.id)) {
        const service = services.find(({ id }) => id === performed.serviceId);
        if (service?.price === null && performed.priceOverrideReason === null) {
          performed.price = performed.listPrice = priceOf(service, weightKg);
        }
      }
      return HttpResponse.json(found);
    }),
    onOpenVisit("post", "/complete", ({ found, db }) => {
      if (found.weightKg === null) {
        return refuse(409, "weight-not-recorded");
      }
      if (found.surgeries.some(({ finishedAt }) => finishedAt === null)) {
        return refuse(409, "surgery-not-finished");
      }
      found.state = "COMPLETED";
      found.completedAt = new Date().toISOString();
      const appointment = db.appointments.find(({ id }) => id === found.appointmentId);
      if (appointment) {
        appointment.state = "COMPLETED";
      }
      issueInvoice(db, api.storage.newId(), found);
      return HttpResponse.json(found);
    }),
    api.on("get", "/visits/:id/services", STAFF, ({ params, db }) =>
      HttpResponse.json(db.servicesPerformed.filter(({ visitId }) => visitId === params.id)),
    ),
    onOpenVisit("post", "/services", ({ found, body, db }) => {
      const service = services.find(({ id }) => id === (body as { serviceId: string }).serviceId);
      if (!service) {
        return refuse(404, "service-not-found");
      }
      if (service.price === null && found.weightKg === null) {
        return refuse(409, "weight-not-recorded");
      }
      if (service.requiresAnesthesia) {
        return refuse(409, "anesthesia-consent-missing");
      }
      const price = priceOf(service, found.weightKg);
      const added = servicePerformed(api.storage.newId(), service, found.id, price);
      db.servicesPerformed.push(added);
      return HttpResponse.json(added, { status: 201 });
    }),
    onOpenVisit("delete", "/services/:performedId", ({ params, db }) => {
      const removed = db.servicesPerformed.find(({ id }) => id === params.performedId);
      if (!removed) {
        return refuse(404, "service-performed-not-found");
      }
      if (!removed.addedByHand) {
        return refuse(409, "service-not-added-by-hand");
      }
      db.servicesPerformed = db.servicesPerformed.filter((one) => one !== removed);
      const { id, visitId, serviceId, serviceName } = removed;
      return HttpResponse.json({
        id,
        visitId,
        serviceId,
        serviceName,
        removedBy: "id-of-lan",
        removedAt: new Date().toISOString(),
      });
    }),
  ];
}
