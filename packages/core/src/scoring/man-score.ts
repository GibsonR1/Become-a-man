import { PILLAR_KEYS, type PillarKey } from "../constants/pillars";
import type { PillarScoreMap, SelfAssessment } from "../schemas/common";

/**
 * Man Score (docs/QUESTIONS.md Q31):
 * - starting pillar score = self-rating × 10;
 * - each week, pillar score = 40% of the latest self or review rating (×10) + 60% activity;
 * - Man Score = the rounded average of the six pillar scores.
 */

function clamp(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function startingPillarScores(selfAssessment: SelfAssessment): PillarScoreMap {
  const scores = {} as Record<PillarKey, number>;
  for (const key of PILLAR_KEYS) scores[key] = clamp(selfAssessment[key] * 10);
  return scores;
}

export interface WeeklyScoreInput {
  /** Last week's score, used for the activity part when nothing was planned in the pillar. */
  readonly previous: number;
  /** The latest self or AI review rating, 1 to 10. */
  readonly rating: number;
  /** Share of planned missions, habits and lessons done in the pillar, 0 to 100; null if none were planned. */
  readonly activity: number | null;
}

export function weeklyPillarScore({ previous, rating, activity }: WeeklyScoreInput): number {
  const ratingPart = Math.min(10, Math.max(1, rating)) * 10;
  const activityPart = activity ?? previous;
  return clamp(0.4 * ratingPart + 0.6 * activityPart);
}

export function manScore(scores: PillarScoreMap): number {
  const total = PILLAR_KEYS.reduce((sum, key) => sum + scores[key], 0);
  return Math.round(total / PILLAR_KEYS.length);
}

/** The lowest pillar; on a tie, the first in plan order. */
export function weakestPillar(scores: PillarScoreMap): PillarKey {
  let weakest: PillarKey = PILLAR_KEYS[0];
  for (const key of PILLAR_KEYS) if (scores[key] < scores[weakest]) weakest = key;
  return weakest;
}

export interface PlannedItem {
  readonly pillar: PillarKey;
  readonly done: boolean;
  /** A faith item (prayer, scripture, worship). */
  readonly faith?: boolean;
}

/**
 * The activity part for one pillar: share of planned items done, 0 to 100, or null if none
 * were planned. With faith off, Spirit counts only purpose, legacy and hobbies (Q31).
 */
export function activityScore(
  items: readonly PlannedItem[],
  pillar: PillarKey,
  options: { readonly faithOn: boolean },
): number | null {
  const counted = items.filter(
    (item) =>
      item.pillar === pillar && !(pillar === "spirit" && item.faith === true && !options.faithOn),
  );
  if (counted.length === 0) return null;
  return clamp((counted.filter((item) => item.done).length / counted.length) * 100);
}
