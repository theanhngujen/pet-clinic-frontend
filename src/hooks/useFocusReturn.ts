import { useEffect, useState } from "react";

/** Gives the focus back to the control that opened the dialog, unless something else took it. */
export function useFocusReturn(): void {
  const [opener] = useState(() => document.activeElement);
  useEffect(
    () => () => {
      if (document.activeElement === document.body && opener instanceof HTMLElement) {
        opener.focus();
      }
    },
    [opener],
  );
}
