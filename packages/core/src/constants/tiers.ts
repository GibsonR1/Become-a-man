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

export interface TierPrice {
  /** USD per month. */
  readonly monthly: number;
  /** USD per year. */
  readonly yearly: number;
  /** Free trial length in days; 0 for none. */
  readonly trialDays: number;
}

/**
 * Prices from Q03 (USD, Stripe Tax on). Forge is never sold by checkout: it is an
 * application, a call and a Stripe invoice of $3,000 to $5,000 per 12 weeks.
 */
export const TIER_PRICES: Readonly<Record<Exclude<TierKey, "forge">, TierPrice>> = {
  free: { monthly: 0, yearly: 0, trialDays: 0 },
  core: { monthly: 19, yearly: 190, trialDays: 7 },
  pro: { monthly: 49, yearly: 490, trialDays: 0 },
};

export const FORGE_PRICE_RANGE = { min: 3000, max: 5000, weeks: 12 } as const;

/** The tier's position: free 0 < core 1 < pro 2 < forge 3. */
export function tierRank(tier: TierKey): number {
  return TIER_KEYS.indexOf(tier);
}

/** True when `tier` is `minimum` or higher. */
export function hasTier(tier: TierKey, minimum: TierKey): boolean {
  return tierRank(tier) >= tierRank(minimum);
}
