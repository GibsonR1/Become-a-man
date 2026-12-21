import type { TierKey } from "./tiers";

export interface ProgramDefinition {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly days: number;
  readonly tier: TierKey;
}

/**
 * The catalog programs: the 7-Day Reset (free, Q13) plus the six from PLAN.md
 * "Programs" (Core and above). Lengths are drafts Gibson can change.
 */
export const PROGRAMS: readonly ProgramDefinition[] = [
  {
    slug: "7-day-reset",
    title: "7-Day Reset",
    summary: "Seven days to take back your mornings, your body and your word.",
    days: 7,
    tier: "free",
  },
  {
    slug: "30-day-reset",
    title: "30-Day Reset",
    summary: "Thirty days of daily standards across all six pillars.",
    days: 30,
    tier: "core",
  },
  {
    slug: "discipline-bootcamp",
    title: "Discipline Bootcamp",
    summary: "Twenty-one days of hard, simple standards kept every day.",
    days: 21,
    tier: "core",
  },
  {
    slug: "confidence-and-approach",
    title: "Confidence and Approach",
    summary: "Thirty days of social reps, from small talk to asking her out with respect.",
    days: 30,
    tier: "core",
  },
  {
    slug: "career-launch",
    title: "Career Launch",
    summary: "Thirty days to a CV, a pitch and three real conversations.",
    days: 30,
    tier: "core",
  },
  {
    slug: "marriage-ready-man",
    title: "Marriage-Ready Man",
    summary: "Thirty days on character, money and the habits a wife can trust.",
    days: 30,
    tier: "core",
  },
  {
    slug: "redemption-road",
    title: "Redemption Road",
    summary: "Thirty days to own the past, make amends and rebuild.",
    days: 30,
    tier: "core",
  },
];
