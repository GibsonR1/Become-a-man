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

/**
 * Display name of each pillar. Renaming a pillar (docs/QUESTIONS.md Q01) is a change here
 * and in content/pillars.json only.
 */
export const PILLAR_NAMES: Readonly<Record<PillarKey, string>> = {
  mind: "Mind",
  strength: "Strength",
  character: "Character",
  connection: "Connection",
  mission: "Mission",
  spirit: "Spirit",
};
