import type { TierKey } from "../constants/tiers";

export interface PeriodLimit {
  readonly count: number;
  readonly period: "week" | "month";
}

/** AI coach messages (Q24). Simulator and Detector count against the same limit. */
export const COACH_MESSAGE_LIMITS: Readonly<Record<TierKey, PeriodLimit | null>> = {
  free: { count: 10, period: "week" },
  core: { count: 300, period: "month" },
  pro: { count: 1000, period: "month" },
  forge: null,
};

/** Forge is unlimited with a fair-use alert to Gibson at this many a month (Q24). */
export const FORGE_FAIR_USE_ALERT = 3000;

/** Active habits (Q49): 3 on Free, no limit from Core. */
export const ACTIVE_HABIT_LIMITS: Readonly<Record<TierKey, number | null>> = {
  free: 3,
  core: null,
  pro: null,
  forge: null,
};

/** Programs running at once (Q47). */
export const ACTIVE_PROGRAM_LIMITS: Readonly<Record<TierKey, number>> = {
  free: 1,
  core: 3,
  pro: 3,
  forge: 3,
};

export const LIMITS = {
  coachMessages: COACH_MESSAGE_LIMITS,
  activeHabits: ACTIVE_HABIT_LIMITS,
  activePrograms: ACTIVE_PROGRAM_LIMITS,
} as const;

export type LimitKey = keyof typeof LIMITS;
