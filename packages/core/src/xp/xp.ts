import { RANK_KEYS, RANK_THRESHOLDS, type RankKey } from "../constants/ranks";

/** XP per action and daily caps (docs/QUESTIONS.md Q04). XP is only ever awarded on the server. */
export const XP_RULES = {
  lesson_completed: { xp: 20, dailyCap: null },
  mission_done: { xp: 30, dailyCap: null },
  habit_ticked: { xp: 5, dailyCap: 50 },
  journal_entry: { xp: 10, dailyCap: 10 },
  weekly_review_accepted: { xp: 25, dailyCap: null },
  streak_7: { xp: 50, dailyCap: null },
  streak_30: { xp: 200, dailyCap: null },
  program_completed: { xp: 300, dailyCap: null },
} as const satisfies Record<string, { xp: number; dailyCap: number | null }>;

export type XpAction = keyof typeof XP_RULES;

export interface XpContext {
  /** XP already earned today from this action. */
  readonly earnedToday: number;
}

/** XP to award for one action, after the daily cap. */
export function xpFor(action: XpAction, context: XpContext = { earnedToday: 0 }): number {
  const rule = XP_RULES[action];
  if (rule.dailyCap === null) return rule.xp;
  return Math.max(0, Math.min(rule.xp, rule.dailyCap - context.earnedToday));
}

export function rankForXp(xp: number): RankKey {
  let rank: RankKey = "recruit";
  for (const key of RANK_KEYS) if (xp >= RANK_THRESHOLDS[key]) rank = key;
  return rank;
}

export interface RankProgress {
  readonly rank: RankKey;
  readonly next: RankKey | null;
  /** XP needed for the next rank; null at the top. */
  readonly nextThreshold: number | null;
  /** 0 to 100 through the current rank; 100 at the top. */
  readonly percent: number;
}

export function progressToNextRank(xp: number): RankProgress {
  const rank = rankForXp(xp);
  const index = RANK_KEYS.indexOf(rank);
  const next = RANK_KEYS[index + 1] ?? null;
  if (!next) return { rank, next: null, nextThreshold: null, percent: 100 };
  const from = RANK_THRESHOLDS[rank];
  const to = RANK_THRESHOLDS[next];
  return { rank, next, nextThreshold: to, percent: Math.floor(((xp - from) / (to - from)) * 100) };
}
