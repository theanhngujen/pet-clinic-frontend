import { useSearchParams } from "react-router";
import { isIsoDate, today } from "@/utils/dates";

/** The day in the address of the page, such as `?date=2026-12-31`, or else today in Vietnam. */
export function useDay(): [date: string, open: (date: string) => void] {
  const [params, setParams] = useSearchParams();
  const asked = params.get("date") ?? "";
  return [
    isIsoDate(asked) ? asked : today(),
    (date) => {
      setParams({ date });
    },
  ];
}
