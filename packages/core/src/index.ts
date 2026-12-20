export { contrastRatio, parseHex, relativeLuminance } from "./color/contrast";

// Constants (docs/PLAN.md and the QUESTIONS.md defaults they follow).
export { BADGES, type BadgeDefinition, type BadgeRule } from "./constants/badges";
export { LEVEL_KEYS, LEVEL_NAMES, type LevelKey } from "./constants/levels";
export {
  PILLAR_KEYS,
  PILLAR_NAMES,
  PILLARS,
  type PillarDefinition,
  type PillarKey,
} from "./constants/pillars";
export { PROGRAMS, type ProgramDefinition } from "./constants/programs";
export { RANK_KEYS, RANK_NAMES, RANK_THRESHOLDS, type RankKey } from "./constants/ranks";
export {
  SITE_NAME,
  siteConfig,
  SOCIAL_NETWORKS,
  type SiteConfig,
  type SocialNetwork,
} from "./constants/site";
export { TEMPLATES, type TemplateDefinition } from "./constants/templates";
export { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES, type Theme } from "./constants/theme";
export {
  FORGE_PRICE_RANGE,
  hasTier,
  TIER_FULL_NAMES,
  TIER_KEYS,
  TIER_NAMES,
  TIER_PRICES,
  tierRank,
  type TierKey,
  type TierPrice,
} from "./constants/tiers";
export {
  TRACKER_TYPES,
  TRACKERS,
  type TrackerDefinition,
  type TrackerMetric,
  type TrackerType,
} from "./constants/trackers";
export { slugify, TRACKS, type TrackDefinition } from "./constants/tracks";

// Domain schemas and types.
export * from "./schemas";

// Business logic.
export {
  fail,
  fieldErrorsFrom,
  ok,
  type ActionError,
  type ActionErrorCode,
  type ActionResult,
} from "./actions";
export {
  CRISIS_RESOURCES,
  CRISIS_RESOURCES_VERIFIED_ON,
  crisisResourcesFor,
  FIND_A_HELPLINE_URL,
  type CrisisResource,
} from "./ai/crisis-resources";
export { screenForCrisis, type CrisisScreen } from "./ai/crisis-rules";
export {
  addDays,
  dayRange,
  daysBetween,
  isoWeekday,
  localDay,
  weekStart,
  type IsoDate,
} from "./dates";
export * from "./entitlements";
export {
  FLAGS,
  isEnabled,
  type FlagDefinition,
  type FlagEnvironment,
  type FlagKey,
} from "./flags/registry";
export {
  activityScore,
  manScore,
  startingPillarScores,
  weakestPillar,
  weeklyPillarScore,
  type PlannedItem,
  type WeeklyScoreInput,
} from "./scoring";
export { bestStreak, currentStreak, streakSummary, type StreakSummary } from "./streaks";
export {
  progressToNextRank,
  rankForXp,
  XP_RULES,
  xpFor,
  type RankProgress,
  type XpAction,
  type XpContext,
} from "./xp";
