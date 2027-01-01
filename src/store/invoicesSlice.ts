import { createSlice, type Draft } from "@reduxjs/toolkit";
import type { InvoiceResponse, PaymentLinkResponse } from "@/api/generatedTypes";
import {
  editInvoice,
  findPayment,
  findRefund,
  getInvoiceOfVisit,
  listInvoicesOfDay,
  openPaymentLink,
  payInCash,
  refundInvoice,
} from "@/api/invoices";
import { createApiThunk, type Loadable, NOT_LOADED, trackLoad } from "./loadable";

export interface InvoicesState {
  /** The Invoice on screen. */
  invoice: Loadable<InvoiceResponse>;
  /** What its transfer can be made with. */
  paymentLink: Loadable<PaymentLinkResponse>;
  /** The Invoices that were paid or refunded on the day on screen. */
  day: Loadable<InvoiceResponse[]>;
}

export const loadInvoice = createApiThunk("invoices/load", getInvoiceOfVisit);
/** Reads the Invoice on screen again without taking it away meanwhile. */
export const refreshInvoice = createApiThunk("invoices/refresh", getInvoiceOfVisit);
export const loadPaymentLink = createApiThunk("invoices/loadPaymentLink", openPaymentLink);
export const loadInvoicesOfDay = createApiThunk("invoices/loadDay", listInvoicesOfDay);

export const saveInvoice = createApiThunk("invoices/edit", editInvoice);
export const saveCashPayment = createApiThunk("invoices/payInCash", payInCash);
export const checkCashPayment = createApiThunk("invoices/checkPayment", findPayment);
export const saveRefund = createApiThunk("invoices/refund", refundInvoice);
export const checkRefund = createApiThunk("invoices/checkRefund", findRefund);

const invoicesSlice = createSlice({
  name: "invoices",
  initialState: (): InvoicesState => ({
    invoice: NOT_LOADED,
    paymentLink: NOT_LOADED,
    day: NOT_LOADED,
  }),
  reducers: {},
  extraReducers: (builder) => {
    for (const { fulfilled } of [refreshInvoice, saveInvoice, saveCashPayment, saveRefund]) {
      builder.addCase(fulfilled, (state, { payload }) => {
        show(state, payload);
      });
    }
    for (const { fulfilled } of [checkCashPayment, checkRefund]) {
      builder.addCase(fulfilled, (state, { payload }) => {
        if (payload) {
          show(state, payload);
        }
      });
    }
    trackLoad(builder, loadInvoice, "invoice");
    trackLoad(builder, loadPaymentLink, "paymentLink");
    trackLoad(builder, loadInvoicesOfDay, "day");
  },
});

/** An answer that was on its way while the Invoice changed must not bring back what it was before. */
function show(state: Draft<InvoicesState>, invoice: InvoiceResponse): void {
  const shown = state.invoice;
  if (
    shown.status === "done" &&
    shown.data.id === invoice.id &&
    shown.data.version <= invoice.version
  ) {
    shown.data = invoice;
  }
}

export const invoicesReducer = invoicesSlice.reducer;
