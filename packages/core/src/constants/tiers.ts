/**
 * Membership tiers, lowest first (docs/PLAN.md → "Business model"). Labels follow
 * docs/QUESTIONS.md Q14: "Recruit" is only a rank, never a tier.
 */
export const TIER_KEYS = ["free", "core", "pro", "forge"] as const;

export type TierKey = (typeof TIER_KEYS)[number];

/** The short label used on badges, locks and buttons ("Upgrade to Core"). */
export const TIER_NAMES: Readonly<Record<TierKey, string>> = {
  free: "Free",
  core: "Core",
  pro: "Pro",
  forge: "Forge",
};

/** The full name on pricing pages. */
export const TIER_FULL_NAMES: Readonly<Record<TierKey, string>> = {
  free: "Free",
  core: "Core",
  pro: "Pro (Inner Circle)",
  forge: "Forge",
};
