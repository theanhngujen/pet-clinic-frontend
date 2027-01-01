import { useEffect, useState } from "react";
import { refreshInvoice } from "@/store/invoicesSlice";
import { useAppDispatch } from "@/store/store";

const ASK_AGAIN_AFTER_MS = 3_000;

/** Keeps the Invoice on screen up to date while this is active. Returns whether the last try failed. */
export function useInvoicePolling(visitId: string, isActive: boolean): boolean {
  const dispatch = useAppDispatch();
  const [isFailing, setFailing] = useState(false);
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    let isOver = false;
    const ask = async () => {
      const action = await dispatch(refreshInvoice(visitId));
      // The effect may have ended while the answer was on its way.
      if (!isOver) {
        setFailing(action.meta.requestStatus === "rejected");
        timer = setTimeout(() => void ask(), ASK_AGAIN_AFTER_MS);
      }
    };
    let timer = setTimeout(() => void ask(), ASK_AGAIN_AFTER_MS);
    return () => {
      isOver = true;
      clearTimeout(timer);
      setFailing(false);
    };
  }, [dispatch, visitId, isActive]);
  return isFailing;
}
