import { useCallback, useEffect, useRef } from "react";

/** Tells whether the component is still on screen, for after an answer of the API. */
export function useIsShown(): () => boolean {
  const shown = useRef(false);
  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);
  return useCallback(() => shown.current, []);
}
