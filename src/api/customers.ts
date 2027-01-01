import type { AxiosInstance } from "axios";
import type {
  ChangePhoneNumberRequest,
  CreateCustomerRequest,
  CustomerResponse,
  EditCustomerDetailsRequest,
  PetResponse,
} from "./generatedTypes";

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

export async function editCustomer(
  http: AxiosInstance,
  { id, details }: { id: string; details: EditCustomerDetailsRequest },
): Promise<CustomerResponse> {
  return (await http.put<CustomerResponse>(`${CUSTOMERS}/${id}`, details)).data;
}

/** Also closes the Customer Account, and takes the number over from a Customer who never had a Pet. */
export async function changePhoneNumber(
  http: AxiosInstance,
  { id, change }: { id: string; change: ChangePhoneNumberRequest },
): Promise<CustomerResponse> {
  return (await http.post<CustomerResponse>(`${CUSTOMERS}/${id}/change-phone-number`, change)).data;
}

/** The active Pets of a Customer. Those who died or have another owner are left out. */
export async function listPets(http: AxiosInstance, customerId: string): Promise<PetResponse[]> {
  return (await http.get<PetResponse[]>(`${CUSTOMERS}/${encodeURIComponent(customerId)}/pets`))
    .data;
}
