import { useEffect, useState } from "react";

/**
 * Asks again and again while this is active, each time so long after the last answer. Give it a function that stays the
 * same between renders. Returns whether the last try failed.
 */
export function usePolling(
  ask: () => Promise<{ meta: { requestStatus: "fulfilled" | "rejected" } }>,
  askAgainAfterMs: number,
  isActive: boolean,
): boolean {
  const [isFailing, setFailing] = useState(false);
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    let isOver = false;
    const askAgain = async () => {
      const action = await ask();
      // The effect may have ended while the answer was on its way.
      if (!isOver) {
        setFailing(action.meta.requestStatus === "rejected");
        timer = setTimeout(() => void askAgain(), askAgainAfterMs);
      }
    };
    let timer = setTimeout(() => void askAgain(), askAgainAfterMs);
    return () => {
      isOver = true;
      clearTimeout(timer);
      setFailing(false);
    };
  }, [ask, askAgainAfterMs, isActive]);
  return isFailing;
}
