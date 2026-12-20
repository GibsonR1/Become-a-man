const NUMBER = new Intl.NumberFormat("en-US");
// UTC, so the server and the browser print the same day whatever their time zone.
const SHORT_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const LONG_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** 1240 → "1,240". */
export function formatNumber(value: number): string {
  return NUMBER.format(value);
}

function toDate(isoDate: string): Date {
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Not an ISO date: ${isoDate}`);
  return date;
}

/** "2026-12-03" → "3 Dec". */
export function formatShortDate(isoDate: string): string {
  return SHORT_DATE.format(toDate(isoDate));
}

/** "2026-12-03" → "3 Dec 2026". */
export function formatLongDate(isoDate: string): string {
  return LONG_DATE.format(toDate(isoDate));
}

/** Keeps a score inside 0–100; anything that is not a finite number counts as 0. */
export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
