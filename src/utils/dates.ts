import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/vi";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

/** Vietnam has one time zone and no summer time. */
const VIETNAM_OFFSET_MINUTES = 7 * 60;
export const DATE_FORMAT = "DD/MM/YYYY";
const ISO_DATE = "YYYY-MM-DD";

const inVietnam = (moment?: string): Dayjs => dayjs.utc(moment).utcOffset(VIETNAM_OFFSET_MINUTES);

/** Shows a date such as `2023-04-12` as `12/04/2023`. */
export function displayDate(date: string): string {
  return dayjs(date).format(DATE_FORMAT);
}

/** Shows when something happened, in Vietnamese time whatever the time zone of the computer. */
export function displayMoment(moment: string): string {
  return inVietnam(moment).format(`${DATE_FORMAT} HH:mm`);
}

/** The Vietnamese date on which something happened. */
export function displayDateOf(moment: string): string {
  return inVietnam(moment).format(DATE_FORMAT);
}

/** Today in Vietnam, such as `2026-12-31`. */
export function today(): string {
  return inVietnam().format(ISO_DATE);
}

export function toIsoDate(date: Dayjs): string {
  return date.format(ISO_DATE);
}

export function fromIsoDate(date: string): Dayjs {
  return dayjs(date);
}

/** Whether a day of a calendar has yet to come in Vietnam. */
export function isInFuture(date: Dayjs): boolean {
  return toIsoDate(date) > today();
}
