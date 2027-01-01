import type { AxiosInstance } from "axios";
import type {
  CorrectMicrochipNumberRequest,
  EarlierMicrochipNumberResponse,
  EditPetRequest,
  PetRequest,
  PetResponse,
  PhotoUploadResponse,
  RecordMicrochipRequest,
  StartPhotoUploadRequest,
  VaccinationResponse,
  VisitResponse,
} from "./generatedTypes";
import { createHttp } from "./http";

const PETS = "/api/v1/pets";
const pathOf = (id: string) => `${PETS}/${encodeURIComponent(id)}`;

export async function addPet(
  http: AxiosInstance,
  { customerId, pet }: { customerId: string; pet: PetRequest },
): Promise<PetResponse> {
  return (await http.post<PetResponse>(`/api/v1/customers/${customerId}/pets`, pet)).data;
}

/** The Pet with this id, active or not. */
export async function getPet(http: AxiosInstance, id: string): Promise<PetResponse> {
  return (await http.get<PetResponse>(pathOf(id))).data;
}

/** The Pets with this Microchip number. Several can have it when all but one are no longer active. */
export async function findPetsByMicrochip(
  http: AxiosInstance,
  microchipNumber: string,
): Promise<PetResponse[]> {
  return (await http.get<PetResponse[]>(PETS, { params: { microchipNumber } })).data;
}

export async function editPet(
  http: AxiosInstance,
  { id, details }: { id: string; details: EditPetRequest },
): Promise<PetResponse> {
  return (await http.put<PetResponse>(pathOf(id), details)).data;
}

export async function markDeceased(http: AxiosInstance, id: string): Promise<PetResponse> {
  return (await http.post<PetResponse>(`${pathOf(id)}/mark-deceased`)).data;
}

export async function markNoLongerOwned(http: AxiosInstance, id: string): Promise<PetResponse> {
  return (await http.post<PetResponse>(`${pathOf(id)}/mark-no-longer-owned`)).data;
}

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 10_000_000;

/** A slow line needs longer for a photo than for any other request. */
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

/** Object storage belongs to someone else than the API, so it never gets the access token. */
const storage = createHttp();

/** Uploads a photo to object storage and then shows it for the Pet, which keeps its earlier photo until that moment. */
export async function changePhoto(
  http: AxiosInstance,
  { id, version, file }: { id: string; version: number; file: File },
): Promise<PetResponse> {
  const photo: StartPhotoUploadRequest = { contentType: file.type, sizeBytes: file.size };
  const { photoId, uploadUrl } = (
    await http.post<PhotoUploadResponse>(`${pathOf(id)}/photo-uploads`, photo)
  ).data;
  await storage.put(uploadUrl, file, {
    headers: { "Content-Type": file.type },
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return (await http.put<PetResponse>(`${pathOf(id)}/photo`, { photoId, version })).data;
}

export async function recordMicrochip(
  http: AxiosInstance,
  { id, microchip }: { id: string; microchip: RecordMicrochipRequest },
): Promise<PetResponse> {
  return (await http.post<PetResponse>(`${pathOf(id)}/microchip`, microchip)).data;
}

export async function correctMicrochip(
  http: AxiosInstance,
  { id, correction }: { id: string; correction: CorrectMicrochipNumberRequest },
): Promise<PetResponse> {
  return (await http.post<PetResponse>(`${pathOf(id)}/microchip/correct`, correction)).data;
}

/** The numbers that were corrected or replaced, latest first. */
export async function listEarlierMicrochipNumbers(
  http: AxiosInstance,
  petId: string,
): Promise<EarlierMicrochipNumberResponse[]> {
  return (
    await http.get<EarlierMicrochipNumberResponse[]>(`${pathOf(petId)}/microchip/earlier-numbers`)
  ).data;
}

/** The Vaccination Record of the Pet, from every Clinic. */
export async function listVaccinations(
  http: AxiosInstance,
  petId: string,
): Promise<VaccinationResponse[]> {
  return (await http.get<VaccinationResponse[]>(`${pathOf(petId)}/vaccinations`)).data;
}

/** The Visits of the Pet at every Clinic, latest started first, the open one included. */
export async function listVisitsOfPet(
  http: AxiosInstance,
  petId: string,
): Promise<VisitResponse[]> {
  return (await http.get<VisitResponse[]>(`${pathOf(petId)}/visits`)).data;
}
