/**
 * The six ranks, lowest first (docs/PLAN.md → "Engagement and gamification"; names from
 * docs/QUESTIONS.md Q04). XP thresholds and rules live with the XP logic (Part 08), not here.
 */
export const RANK_KEYS = [
  "recruit",
  "initiate",
  "warrior",
  "builder",
  "leader",
  "patriarch",
] as const;

export type RankKey = (typeof RANK_KEYS)[number];

/** Display name of each rank. The UI says "Builder rank" where "Builder" alone is ambiguous (Q15). */
export const RANK_NAMES: Readonly<Record<RankKey, string>> = {
  recruit: "Recruit",
  initiate: "Initiate",
  warrior: "Warrior",
  builder: "Builder",
  leader: "Leader",
  patriarch: "Patriarch",
};
