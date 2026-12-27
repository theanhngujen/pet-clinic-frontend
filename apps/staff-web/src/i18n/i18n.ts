import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { type Translation, vi } from "./vi";

export type Language = "vi" | "en";

declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: Translation };
  }
}

/** The choice is kept for everyone who uses this browser. */
const LANGUAGE_KEY = "pet-health.language";

/** Starts in Vietnamese, or in the language chosen earlier on this browser. */
export async function startI18n(): Promise<void> {
  const language: Language = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "vi";
  await i18next.use(initReactI18next).init({
    lng: language,
    fallbackLng: "vi",
    resources: { vi: { translation: vi }, en: { translation: en } },
    // React escapes what it renders.
    interpolation: { escapeValue: false },
  });
  document.documentElement.lang = language;
}

export async function changeLanguage(language: Language): Promise<void> {
  localStorage.setItem(LANGUAGE_KEY, language);
  await i18next.changeLanguage(language);
  document.documentElement.lang = language;
}
