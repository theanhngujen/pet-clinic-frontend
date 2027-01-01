import type { InvoiceResponse } from "@/api/generatedTypes";
import { displayDate, displayDateOf } from "./dates";

type Settled = Pick<InvoiceResponse, "total" | "paymentMethod" | "paidAt" | "refund">;

/** What was received for an Invoice on this day, and what was refunded. */
export function moneyOn(
  date: string,
  { total, paidAt, refund }: Settled,
): { received: number; refunded: number } {
  const isOnDay = (moment: string | null | undefined) =>
    Boolean(moment) && displayDateOf(moment ?? "") === displayDate(date);
  return {
    received: isOnDay(paidAt) ? total : 0,
    refunded: isOnDay(refund?.refundedAt) ? total : 0,
  };
}

/** The Revenue of this day by Payment Method. A Refund comes off the one that its Invoice was paid with. */
export function revenueOn(
  date: string,
  invoices: Settled[],
): { CASH: number; BANK_TRANSFER: number } {
  const revenue = { CASH: 0, BANK_TRANSFER: 0 };
  for (const invoice of invoices) {
    const { received, refunded } = moneyOn(date, invoice);
    if (invoice.paymentMethod) {
      revenue[invoice.paymentMethod] += received - refunded;
    }
  }
  return revenue;
}
