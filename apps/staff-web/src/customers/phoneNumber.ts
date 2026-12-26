import { parsePhoneNumberFromString } from "libphonenumber-js/min";

/** Shows a Vietnamese number as people dial it, such as `0912 345 678`, and any other in international form. */
export function displayPhoneNumber(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164);
  if (!parsed) {
    return e164;
  }
  return parsed.country === "VN" ? parsed.formatNational() : parsed.formatInternational();
}

/** The longest number the API reads, separators included. */
export const MAX_PHONE_NUMBER_LENGTH = 32;
