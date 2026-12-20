/**
 * Calendar days in the member's time zone (docs/QUESTIONS.md Q30). A day ends at local
 * midnight. Days are ISO strings ("2026-12-18"), so DST never changes how many there are.
 */

export type IsoDate = string;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** The calendar day an instant falls on in `timeZone`. */
export function localDay(instant: Date, timeZone: string): IsoDate {
  const parts = formatterFor(timeZone).formatToParts(instant);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function toUtcNoon(day: IsoDate): Date {
  return new Date(`${day}T12:00:00Z`);
}

/** `day` moved by `days` calendar days. */
export function addDays(day: IsoDate, days: number): IsoDate {
  const date = toUtcNoon(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcNoon(to).getTime() - toUtcNoon(from).getTime()) / 86_400_000);
}

/** 1 = Monday … 7 = Sunday. */
export function isoWeekday(day: IsoDate): number {
  const weekday = toUtcNoon(day).getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

/** The Monday of the local week that contains `instant`. */
export function weekStart(instant: Date, timeZone: string): IsoDate {
  const day = localDay(instant, timeZone);
  return addDays(day, 1 - isoWeekday(day));
}

/** Every day from `from` to `to`, inclusive. */
export function dayRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const days: IsoDate[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}
