/**
 * The six ranks, lowest first (docs/PLAN.md → "Engagement and gamification"; names and XP
 * thresholds from docs/QUESTIONS.md Q04).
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

/** XP needed to reach each rank (Q04). */
export const RANK_THRESHOLDS: Readonly<Record<RankKey, number>> = {
  recruit: 0,
  initiate: 500,
  warrior: 1500,
  builder: 4000,
  leader: 9000,
  patriarch: 18000,
};
