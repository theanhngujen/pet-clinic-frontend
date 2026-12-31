import type { Language } from "@/i18n/i18n";

const LOCALE = { vi: "vi-VN", en: "en-US" } as const;

/** Shows an amount in whole VND, such as `150.000 ₫`. */
export function displayVnd(amount: number, language: Language): string {
  return new Intl.NumberFormat(LOCALE[language], { style: "currency", currency: "VND" }).format(
    amount,
  );
}

/** Shows a weight such as `6,4 kg`. */
export function displayWeight(weightKg: number, language: Language): string {
  return `${new Intl.NumberFormat(LOCALE[language]).format(weightKg)} kg`;
}

/** Writes a number for a field, such as `6,4`. {@link readDecimal} reads it again. */
export function decimalText(value: number, language: Language): string {
  return new Intl.NumberFormat(LOCALE[language], { useGrouping: false }).format(value);
}

/** Reads a number that was typed with a decimal comma or point, such as `6,4`. */
export function readDecimal(typed: string): number {
  return Number(typed.trim().replace(",", "."));
}
