import { useEffect, useState } from "react";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { useLoad } from "@/hooks/useLoad";
import { loadInvoice } from "@/store/invoicesSlice";
import { type Loadable, NOT_LOADED } from "@/store/loadable";

const ASK_AGAIN_AFTER_MS = 1_000;
const TIMES_TO_ASK_AGAIN = 10;

/**
 * Loads the Invoice of a Visit. The API issues it shortly after the Visit was completed, so one that is not there yet
 * is asked for again for a while. Also tells whether that is going on.
 */
export function useAwaitedInvoice(
  visitId: string,
): [invoice: Loadable<InvoiceResponse>, isAwaited: boolean, reload: () => void] {
  const [invoice, load] = useLoad(loadInvoice, visitId, (state) => state.invoices.invoice);
  const [timesAsked, setTimesAsked] = useState(0);
  const isMissing = invoice.status === "failed" && invoice.error.code === "invoice-not-found";
  const asksAgain = isMissing && timesAsked < TIMES_TO_ASK_AGAIN;
  useEffect(() => {
    if (!asksAgain) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setTimesAsked((times) => times + 1);
      load();
    }, ASK_AGAIN_AFTER_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [asksAgain, load]);
  return [
    asksAgain ? NOT_LOADED : invoice,
    asksAgain || timesAsked > 0,
    () => {
      setTimesAsked(0);
      load();
    },
  ];
}
