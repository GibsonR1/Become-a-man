import { addDays, localDay, type IsoDate } from "../dates";

/**
 * Streaks (docs/QUESTIONS.md Q30): a day counts if at least one check-in action happened
 * (a habit tick, mission done or check-in). Today is still open, so a streak that reached
 * yesterday is alive but at risk until he logs today. No streak freezes.
 */

export interface StreakSummary {
  readonly current: number;
  readonly best: number;
  readonly loggedToday: boolean;
  /** Alive, but nothing logged yet today. */
  readonly atRisk: boolean;
}

function daySet(activityDays: Iterable<IsoDate>): Set<IsoDate> {
  return new Set(activityDays);
}

export function currentStreak(
  activityDays: Iterable<IsoDate>,
  today: Date,
  timeZone: string,
): number {
  const days = daySet(activityDays);
  const todayLocal = localDay(today, timeZone);
  let cursor = days.has(todayLocal) ? todayLocal : addDays(todayLocal, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreak(activityDays: Iterable<IsoDate>): number {
  const sorted = [...daySet(activityDays)].sort();
  let best = 0;
  let run = 0;
  let previous: IsoDate | null = null;
  for (const day of sorted) {
    run = previous !== null && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

export function streakSummary(
  activityDays: Iterable<IsoDate>,
  today: Date,
  timeZone: string,
): StreakSummary {
  const days = daySet(activityDays);
  const current = currentStreak(days, today, timeZone);
  const loggedToday = days.has(localDay(today, timeZone));
  return {
    current,
    best: Math.max(bestStreak(days), current),
    loggedToday,
    atRisk: current > 0 && !loggedToday,
  };
}
