import type { TierKey } from "../constants/tiers";

/**
 * The feature × tier matrix from the PLAN.md Business model table: each feature lists the
 * lowest tier that includes it. AI features the table doesn't place follow
 * docs/QUESTIONS.md Q57.
 */
export const FEATURE_MIN_TIER = {
  // Lessons
  "lessons.foundation_free_tracks": "free",
  "lessons.all_tracks": "core",
  "lessons.master_bonus": "pro",
  // Programs
  "programs.seven_day_reset": "free",
  "programs.all": "core",
  "programs.early_access": "pro",
  "programs.custom": "forge",
  // AI coach
  "coach.chat": "free",
  "coach.plan_generator": "free",
  "coach.daily_briefing": "free",
  "coach.ask_library": "free",
  "coach.weekly_review": "core",
  "coach.detector": "core",
  "coach.simulator": "pro",
  "coach.journal_insights": "pro",
  "coach.human_review": "forge",
  // Trackers, tools and templates
  "trackers.habits": "free",
  "tools.journal": "free",
  "trackers.all": "core",
  "tools.all": "core",
  "templates.all": "core",
  "export.data": "pro",
  // Community
  "community.read_feed": "free",
  "community.post": "core",
  "community.challenges": "core",
  "community.squads": "pro",
  "community.partner": "pro",
  "community.live_qa": "pro",
  // Forge
  "forge.private_group": "forge",
  "forge.weekly_calls": "forge",
  "forge.one_to_one": "forge",
  "forge.direct_messages": "forge",
} as const satisfies Record<string, TierKey>;

export type Feature = keyof typeof FEATURE_MIN_TIER;

export const FEATURES = Object.keys(FEATURE_MIN_TIER) as Feature[];
