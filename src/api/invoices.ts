import type { AxiosInstance } from "axios";
import type { ClinicDay } from "./appointments";
import type {
  EditInvoiceRequest,
  InvoiceResponse,
  PaymentLinkResponse,
  RefundRequest,
} from "./generatedTypes";

const pathOf = (id: string) => `/api/v1/invoices/${id}`;

/** The Invoice of a Visit. The API issues it shortly after the Visit was completed. */
export async function getInvoiceOfVisit(
  http: AxiosInstance,
  visitId: string,
): Promise<InvoiceResponse> {
  return (await http.get<InvoiceResponse>(`/api/v1/visits/${visitId}/invoice`)).data;
}

/** The Invoices of the Clinic that were paid or refunded on this day, each once. */
export async function listInvoicesOfDay(
  http: AxiosInstance,
  { clinicId, date }: ClinicDay,
): Promise<InvoiceResponse[]> {
  return (
    await http.get<InvoiceResponse[]>(`/api/v1/clinics/${clinicId}/invoices`, { params: { date } })
  ).data;
}

/** Charges these lines only. One that is left out is charged nothing until an edit brings it back. */
export async function editInvoice(
  http: AxiosInstance,
  { id, ...edit }: EditInvoiceRequest & { id: string },
): Promise<InvoiceResponse> {
  return (await http.put<InvoiceResponse>(pathOf(id), edit)).data;
}

export interface CashPayment {
  id: string;
  visitId: string;
  /** The whole total of the Invoice. The API refuses any other amount. */
  amount: number;
}

export async function payInCash(
  http: AxiosInstance,
  { id, amount }: CashPayment,
): Promise<InvoiceResponse> {
  return (await http.post<InvoiceResponse>(`${pathOf(id)}/cash-payments`, { amount })).data;
}

/**
 * Looks whether the Invoice is paid after the answer to a payment got lost. Its Payment Method tells whether that was
 * with the cash, since a transfer may have arrived meanwhile.
 */
export async function findPayment(
  http: AxiosInstance,
  { visitId }: CashPayment,
): Promise<InvoiceResponse | null> {
  const invoice = await getInvoiceOfVisit(http, visitId);
  return invoice.state === "UNPAID" ? null : invoice;
}

export type InvoiceRefund = RefundRequest & { id: string; visitId: string };

export async function refundInvoice(
  http: AxiosInstance,
  { id, reason, method }: InvoiceRefund,
): Promise<InvoiceResponse> {
  return (await http.post<InvoiceResponse>(`${pathOf(id)}/refunds`, { reason, method })).data;
}

/** Looks whether the Invoice is refunded after the answer to a Refund got lost. */
export async function findRefund(
  http: AxiosInstance,
  { visitId }: InvoiceRefund,
): Promise<InvoiceResponse | null> {
  const invoice = await getInvoiceOfVisit(http, visitId);
  return invoice.state === "REFUNDED" ? invoice : null;
}

/** An Invoice as it stands now. An edit cancels its Payment Link, so the next version needs another one. */
export interface InvoiceVersion {
  id: string;
  version: number;
}

/** The open Payment Link of the Invoice, or a new one when it has none. */
export async function openPaymentLink(
  http: AxiosInstance,
  { id }: InvoiceVersion,
): Promise<PaymentLinkResponse> {
  return (await http.post<PaymentLinkResponse>(`${pathOf(id)}/payment-links`)).data;
}
