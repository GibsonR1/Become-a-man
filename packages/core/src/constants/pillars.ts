/**
 * The six pillars of the academy (docs/PLAN.md → "Curriculum architecture").
 * Every track, lesson, habit and score belongs to one of them.
 */
export const PILLAR_KEYS = [
  "mind",
  "strength",
  "character",
  "connection",
  "mission",
  "spirit",
] as const;

export type PillarKey = (typeof PILLAR_KEYS)[number];
