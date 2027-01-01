import { useTranslation } from "react-i18next";
import type { ApiError } from "@/api/apiError";
import { type Translation, vi } from "@/i18n/vi";

export type RefusalCode = keyof Translation["refusal"];

/** Whether the app can explain why the API said no. */
export function isExplained(code: string | null): code is RefusalCode {
  return code !== null && code in vi.refusal;
}

/** Explains why the API said no, or says in general that it did. */
export function useRefusal(): (error: ApiError) => string {
  const { t } = useTranslation();
  return ({ code }) => t(isExplained(code) ? `refusal.${code}` : "change.refused");
}
