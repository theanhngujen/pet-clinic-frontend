import type { AxiosInstance } from "axios";
import type {
  ClinicResponse,
  ServiceCategoryResponse,
  VeterinarianResponse,
} from "./generatedTypes";

export async function getClinic(http: AxiosInstance, id: string): Promise<ClinicResponse> {
  return (await http.get<ClinicResponse>(`/api/v1/clinics/${id}`)).data;
}

/** The Veterinarians of the Clinic who can be assigned to a Visit. */
export async function listVeterinarians(
  http: AxiosInstance,
  clinicId: string,
): Promise<VeterinarianResponse[]> {
  return (await http.get<VeterinarianResponse[]>(`/api/v1/clinics/${clinicId}/veterinarians`)).data;
}

/** The Service Categories that can still be used. */
export async function listServiceCategories(
  http: AxiosInstance,
): Promise<ServiceCategoryResponse[]> {
  const { data } = await http.get<ServiceCategoryResponse[]>("/api/v1/service-categories");
  return data.filter(({ active }) => active);
}
