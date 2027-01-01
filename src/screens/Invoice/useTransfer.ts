import { useCallback, useEffect, useState } from "react";
import type { ApiError } from "@/api/apiError";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { loadPaymentLink, refreshInvoice, refreshPaymentLink } from "@/store/invoicesSlice";
import { loadedFor } from "@/store/loadable";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { usePolling } from "./usePolling";

const READ_INVOICE_AFTER_MS = 3_000;
/** PayOS is asked each time, so this happens less often. */
const ASK_PAYOS_AFTER_MS = 15_000;

/** Whether the bank was processing a transfer for this Invoice when PayOS was last asked. */
export function useIsTransferring({ id, state, version }: InvoiceResponse): boolean {
  return useAppSelector(({ invoices }) => {
    const link = loadedFor(invoices.paymentLink, { id, version });
    return (
      state === "UNPAID" &&
      link.status === "failed" &&
      link.error.code === "bank-transfer-in-progress"
    );
  });
}

/**
 * Keeps the Invoice on screen and its Payment Link up to date while this is active. Only the Invoice tells that the
 * money arrived, and only PayOS that it did not. Returns whether the Invoice could not be read just now.
 */
export function useTransferPolling(
  { id, visitId, version }: InvoiceResponse,
  isActive: boolean,
): boolean {
  const dispatch = useAppDispatch();
  const readInvoice = useCallback(() => dispatch(refreshInvoice(visitId)), [dispatch, visitId]);
  const askPayOs = useCallback(
    () => dispatch(refreshPaymentLink({ id, version })),
    [dispatch, id, version],
  );
  usePolling(askPayOs, ASK_PAYOS_AFTER_MS, isActive);
  return usePolling(readInvoice, READ_INVOICE_AFTER_MS, isActive);
}

export type TransferCheck =
  /** Nothing is on its way. */
  | { status: "none" }
  | { status: "checking" }
  /** PayOS did not say, so the person has to ask the Customer. */
  | { status: "unknown" }
  /** The person has to know this first, and may go on. */
  | { status: "warning"; error: ApiError }
  /** The change must wait, or the Invoice is not what the page shows. */
  | { status: "blocked"; error: ApiError; isOutdated: boolean };

const ALREADY_PAID: ApiError = {
  status: 409,
  code: "invoice-already-paid",
  correlationId: null,
  invalidFields: [],
};
const OUTDATED = ["invoice-already-paid", "invoice-not-found", "concurrent-modification"];

/**
 * Asks PayOS, when a dialog opens, whether a transfer is on its way that the change in the dialog would collide with.
 * It may have begun on another computer or in the app of the Customer. The API only tells when it is asked for the
 * Payment Link, which creates one if there is none.
 */
export function useTransferCheck({ id, state, total, version }: InvoiceResponse): TransferCheck {
  const dispatch = useAppDispatch();
  // The page may read the Invoice again while the dialog is open.
  const [asked] = useState({ id, version });
  // No bank transfers 0 VND.
  const [isNeeded] = useState(total > 0);
  const link = useAppSelector(({ invoices }) => loadedFor(invoices.paymentLink, asked));
  useEffect(() => {
    if (isNeeded) {
      void dispatch(loadPaymentLink(asked));
    }
  }, [dispatch, isNeeded, asked]);

  if (state !== "UNPAID") {
    return { status: "blocked", error: ALREADY_PAID, isOutdated: false };
  }
  if (!isNeeded || link.status === "done") {
    return { status: "none" };
  }
  if (link.status !== "failed") {
    return { status: "checking" };
  }
  const { error } = link;
  if (error.code === "bank-transfer-amount-differs") {
    return { status: "warning", error };
  }
  const isOutdated = OUTDATED.includes(error.code ?? "");
  return isOutdated || error.code === "bank-transfer-in-progress"
    ? { status: "blocked", error, isOutdated }
    : { status: "unknown" };
}

/** Whether the change must not be sent now. */
export function isBlocking({ status }: TransferCheck): boolean {
  return status === "checking" || status === "blocked";
}
