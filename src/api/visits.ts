import type { AxiosInstance } from "axios";
import type { ClinicDay } from "./appointments";
import type {
  RemovedServiceResponse,
  ServiceCategoryResponse,
  ServicePerformedResponse,
  ServiceResponse,
  StartVisitRequest,
  VisitResponse,
} from "./generatedTypes";

const pathOf = (id: string) => `/api/v1/visits/${id}`;

/** The Visits of the Pets that are at the Clinic now, earliest started first. */
export async function listOpenVisits(
  http: AxiosInstance,
  clinicId: string,
): Promise<VisitResponse[]> {
  return (await http.get<VisitResponse[]>(`/api/v1/clinics/${clinicId}/visits/open`)).data;
}

/** The Visits that started on this day, open and completed, earliest first. */
export async function listVisitsOfDay(
  http: AxiosInstance,
  { clinicId, date }: ClinicDay,
): Promise<VisitResponse[]> {
  return (
    await http.get<VisitResponse[]>(`/api/v1/clinics/${clinicId}/visits`, { params: { date } })
  ).data;
}

export interface VisitStart {
  clinicId: string;
  visit: StartVisitRequest;
}

/** Starts a Visit without an Appointment. */
export async function startVisit(
  http: AxiosInstance,
  { clinicId, visit }: VisitStart,
): Promise<VisitResponse> {
  return (await http.post<VisitResponse>(`/api/v1/clinics/${clinicId}/visits`, visit)).data;
}

/**
 * Looks for the Visit of a start whose answer got lost. One like it that was open before is found too, and is then the
 * Visit to go on with.
 */
export async function findStarted(
  http: AxiosInstance,
  { clinicId, visit: { petId, veterinarianId, emergency } }: VisitStart,
): Promise<VisitResponse | null> {
  const open = await listOpenVisits(http, clinicId);
  return (
    open.findLast(
      (one) =>
        one.appointmentId === null &&
        one.petId === petId &&
        one.veterinarianId === veterinarianId &&
        one.emergency === emergency,
    ) ?? null
  );
}

export async function recordWeight(
  http: AxiosInstance,
  { id, ...weight }: { id: string; weightKg: number; version: number },
): Promise<VisitResponse> {
  return (await http.put<VisitResponse>(`${pathOf(id)}/weight`, weight)).data;
}

export async function completeVisit(http: AxiosInstance, id: string): Promise<VisitResponse> {
  return (await http.post<VisitResponse>(`${pathOf(id)}/complete`)).data;
}

/** The Services performed at the Visit, in the order they were added. */
export async function listServicesPerformed(
  http: AxiosInstance,
  visitId: string,
): Promise<ServicePerformedResponse[]> {
  return (await http.get<ServicePerformedResponse[]>(`${pathOf(visitId)}/services`)).data;
}

export interface AddedService {
  visitId: string;
  serviceId: string;
  /** The ids of the Services performed that were there before. */
  known: string[];
}

export async function addService(
  http: AxiosInstance,
  { visitId, serviceId }: AddedService,
): Promise<ServicePerformedResponse> {
  return (await http.post<ServicePerformedResponse>(`${pathOf(visitId)}/services`, { serviceId }))
    .data;
}

/** Looks for the Service whose answer got lost. The same Service can be performed several times at one Visit. */
export async function findAdded(
  http: AxiosInstance,
  { visitId, serviceId, known }: AddedService,
): Promise<ServicePerformedResponse | null> {
  const performed = await listServicesPerformed(http, visitId);
  return (
    performed.find(
      (one) => one.addedByHand && one.serviceId === serviceId && !known.includes(one.id),
    ) ?? null
  );
}

export async function removeService(
  http: AxiosInstance,
  { visitId, id }: { visitId: string; id: string },
): Promise<RemovedServiceResponse> {
  return (await http.delete<RemovedServiceResponse>(`${pathOf(visitId)}/services/${id}`)).data;
}

/** A Service with the name of its category. */
export type OfferedService = ServiceResponse & { serviceCategoryName: string };

/** The Services that can still be used. */
export async function listServices(http: AxiosInstance): Promise<OfferedService[]> {
  const [services, categories] = await Promise.all([
    http.get<ServiceResponse[]>("/api/v1/services"),
    http.get<ServiceCategoryResponse[]>("/api/v1/service-categories"),
  ]);
  return services.data
    .filter(({ active }) => active)
    .map((service) => ({
      ...service,
      serviceCategoryName:
        categories.data.find(({ id }) => id === service.serviceCategoryId)?.name ?? "",
    }));
}
