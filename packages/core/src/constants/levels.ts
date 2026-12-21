/** The three levels in every track (docs/PLAN.md → "Curriculum architecture"). */
export const LEVEL_KEYS = ["foundation", "builder", "master"] as const;

export type LevelKey = (typeof LEVEL_KEYS)[number];

/** Always "<Name> level" in the UI, so "Builder" is never mistaken for the rank (Q15). */
export const LEVEL_NAMES: Readonly<Record<LevelKey, string>> = {
  foundation: "Foundation level",
  builder: "Builder level",
  master: "Master level",
};
