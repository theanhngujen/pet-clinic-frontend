import type { AxiosInstance } from "axios";
import type { CreateCustomerRequest, CustomerResponse } from "./generatedTypes";

const CUSTOMERS = "/api/v1/customers";

/** The Customer with this number, or null. The API reads any common way to write one. */
export async function findCustomer(
  http: AxiosInstance,
  phoneNumber: string,
): Promise<CustomerResponse | null> {
  const { data } = await http.get<CustomerResponse[]>(CUSTOMERS, { params: { phoneNumber } });
  return data[0] ?? null;
}

export async function getCustomer(http: AxiosInstance, id: string): Promise<CustomerResponse> {
  return (await http.get<CustomerResponse>(`${CUSTOMERS}/${encodeURIComponent(id)}`)).data;
}

export async function createCustomer(
  http: AxiosInstance,
  customer: CreateCustomerRequest,
): Promise<CustomerResponse> {
  return (await http.post<CustomerResponse>(CUSTOMERS, customer)).data;
}
