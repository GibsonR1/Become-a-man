import type { PillarKey } from "./pillars";

/** Tracker entry types stored in tracker_entries (BUILD_PLAN §7.1 tracker_type). */
export const TRACKER_TYPES = [
  "workout",
  "body",
  "discipline",
  "money",
  "reading",
  "social",
  "faith",
  "skill",
] as const;

export type TrackerType = (typeof TRACKER_TYPES)[number];

export interface TrackerMetric {
  readonly key: string;
  readonly label: string;
  /** Unit shown after the value; empty for a plain count. */
  readonly unit: string;
}

export interface TrackerDefinition {
  readonly key: string;
  readonly title: string;
  readonly pillar: PillarKey;
  /** Where entries live: the habits table, the goals table, or tracker_entries by type. */
  readonly storage: "habits" | "goals" | TrackerType;
  readonly metrics: readonly TrackerMetric[];
}

/** The nine trackers from PLAN.md → "Trackers and tracksheets". */
export const TRACKERS: readonly TrackerDefinition[] = [
  {
    key: "habits",
    title: "Habit tracker",
    pillar: "character",
    storage: "habits",
    metrics: [{ key: "done", label: "Done", unit: "" }],
  },
  {
    key: "workout",
    title: "Workout log",
    pillar: "strength",
    storage: "workout",
    metrics: [
      { key: "sets", label: "Sets", unit: "" },
      { key: "reps", label: "Reps", unit: "" },
      { key: "weight", label: "Weight", unit: "kg" },
      { key: "personal_record", label: "Personal record", unit: "kg" },
    ],
  },
  {
    key: "body",
    title: "Body and health",
    pillar: "strength",
    storage: "body",
    metrics: [
      { key: "weight", label: "Weight", unit: "kg" },
      { key: "sleep", label: "Sleep", unit: "h" },
      { key: "steps", label: "Steps", unit: "steps" },
      { key: "water", label: "Water", unit: "l" },
      { key: "mood", label: "Mood", unit: "/5" },
      { key: "energy", label: "Energy", unit: "/5" },
    ],
  },
  {
    key: "discipline",
    title: "Discipline log",
    pillar: "character",
    storage: "discipline",
    metrics: [
      { key: "urges_resisted", label: "Urges resisted", unit: "" },
      { key: "no_phone_hours", label: "No-phone hours", unit: "h" },
      { key: "cold_showers", label: "Cold showers", unit: "" },
      { key: "early_wakes", label: "Early wakes", unit: "" },
    ],
  },
  {
    key: "goals",
    title: "Goal tracker",
    pillar: "mind",
    storage: "goals",
    metrics: [{ key: "percent", label: "Complete", unit: "%" }],
  },
  {
    key: "money",
    title: "Money tracker",
    pillar: "mission",
    storage: "money",
    metrics: [
      { key: "income", label: "Income", unit: "USD" },
      { key: "savings", label: "Savings", unit: "USD" },
      { key: "side_revenue", label: "Side-hustle revenue", unit: "USD" },
    ],
  },
  {
    key: "reading",
    title: "Reading log",
    pillar: "mind",
    storage: "reading",
    metrics: [
      { key: "pages", label: "Pages", unit: "pages" },
      { key: "books_finished", label: "Books finished", unit: "" },
    ],
  },
  {
    key: "social",
    title: "Social reps",
    pillar: "connection",
    storage: "social",
    metrics: [
      { key: "conversations", label: "Conversations started", unit: "" },
      { key: "approaches", label: "Approaches", unit: "" },
      { key: "contacts", label: "Networking contacts", unit: "" },
    ],
  },
  {
    key: "faith",
    title: "Faith log",
    pillar: "spirit",
    storage: "faith",
    metrics: [
      { key: "prayer", label: "Prayer", unit: "min" },
      { key: "scripture", label: "Scripture", unit: "min" },
      { key: "service", label: "Service", unit: "h" },
      { key: "attendance", label: "Worship attended", unit: "" },
    ],
  },
];
