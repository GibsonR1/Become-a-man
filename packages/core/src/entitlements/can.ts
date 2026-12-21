import { hasTier, TIER_KEYS, type TierKey } from "../constants/tiers";
import { FEATURE_MIN_TIER, type Feature } from "./features";
import { LIMITS, type LimitKey } from "./limits";

/** True when `tier` includes `feature`. The UI uses it for locks; the server enforces with it. */
export function can(tier: TierKey, feature: Feature): boolean {
  return hasTier(tier, FEATURE_MIN_TIER[feature]);
}

/** The lowest tier that includes `feature`, for "Upgrade to <Tier>". */
export function requiredTierFor(feature: Feature): TierKey {
  return FEATURE_MIN_TIER[feature];
}

/** The tier's value for a limit; null means unlimited. */
export function limitFor<K extends LimitKey>(tier: TierKey, limit: K): (typeof LIMITS)[K][TierKey] {
  return LIMITS[limit][tier];
}

/** Every tier that includes the feature, lowest first. */
export function tiersWith(feature: Feature): TierKey[] {
  return TIER_KEYS.filter((tier) => can(tier, feature));
}

/**
 * Lesson access by level: the Foundation level of the six free-preview tracks is open to
 * everyone; every other lesson needs Core. Master-level *bonus* content is Pro.
 */
export function canOpenLesson(
  tier: TierKey,
  lesson: {
    readonly level: "foundation" | "builder" | "master";
    readonly freePreview: boolean;
    readonly bonus?: boolean;
  },
): boolean {
  if (lesson.bonus) return can(tier, "lessons.master_bonus");
  if (lesson.level === "foundation" && lesson.freePreview)
    return can(tier, "lessons.foundation_free_tracks");
  return can(tier, "lessons.all_tracks");
}
