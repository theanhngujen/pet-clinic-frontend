import type { AxiosInstance } from "axios";
import type { ClinicResponse } from "./generatedTypes";

export async function getClinic(http: AxiosInstance, id: string): Promise<ClinicResponse> {
  return (await http.get<ClinicResponse>(`/api/v1/clinics/${id}`)).data;
}
