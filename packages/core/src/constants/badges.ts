import type { PillarKey } from "./pillars";

/** How a badge is earned, checked on the server (Part 48). */
export type BadgeRule =
  | { readonly kind: "streak"; readonly days: number }
  | { readonly kind: "tracker_total"; readonly metric: string; readonly total: number }
  | { readonly kind: "tracker_value"; readonly metric: string; readonly value: number }
  | { readonly kind: "count"; readonly event: string; readonly times: number }
  | { readonly kind: "rank"; readonly rank: string };

export interface BadgeDefinition {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  /** A lucide icon name (Flame is kept for streak badges only). */
  readonly icon: string;
  readonly pillar: PillarKey | null;
  readonly rule: BadgeRule;
}

/** About 20 badges, including the four PLAN.md names. */
export const BADGES: readonly BadgeDefinition[] = [
  {
    slug: "first-step",
    title: "First Step",
    description: "Finished your first lesson.",
    icon: "Footprints",
    pillar: null,
    rule: { kind: "count", event: "lesson_completed", times: 1 },
  },
  {
    slug: "7-day-streak",
    title: "Seven Straight",
    description: "Checked in seven days in a row.",
    icon: "Flame",
    pillar: "character",
    rule: { kind: "streak", days: 7 },
  },
  {
    slug: "30-day-discipline",
    title: "30-Day Discipline",
    description: "Checked in thirty days in a row.",
    icon: "Flame",
    pillar: "character",
    rule: { kind: "streak", days: 30 },
  },
  {
    slug: "100-day-discipline",
    title: "100 Days",
    description: "Checked in a hundred days in a row.",
    icon: "Flame",
    pillar: "character",
    rule: { kind: "streak", days: 100 },
  },
  {
    slug: "first-approach",
    title: "First Approach",
    description: "Logged your first approach.",
    icon: "Handshake",
    pillar: "connection",
    rule: { kind: "tracker_total", metric: "approaches", total: 1 },
  },
  {
    slug: "conversation-starter",
    title: "Conversation Starter",
    description: "Started 50 conversations.",
    icon: "MessagesSquare",
    pillar: "connection",
    rule: { kind: "tracker_total", metric: "conversations", total: 50 },
  },
  {
    slug: "1000-pushups",
    title: "1,000 Pushups",
    description: "Logged 1,000 pushups in total.",
    icon: "Dumbbell",
    pillar: "strength",
    rule: { kind: "tracker_total", metric: "pushups", total: 1000 },
  },
  {
    slug: "iron-month",
    title: "Iron Month",
    description: "Trained twelve times in thirty days.",
    icon: "Dumbbell",
    pillar: "strength",
    rule: { kind: "count", event: "workout_logged", times: 12 },
  },
  {
    slug: "early-riser",
    title: "Early Riser",
    description: "Woke early twenty times.",
    icon: "Sunrise",
    pillar: "character",
    rule: { kind: "tracker_total", metric: "early_wakes", total: 20 },
  },
  {
    slug: "cold-water",
    title: "Cold Water",
    description: "Took thirty cold showers.",
    icon: "Snowflake",
    pillar: "character",
    rule: { kind: "tracker_total", metric: "cold_showers", total: 30 },
  },
  {
    slug: "debt-free",
    title: "Debt Free",
    description: "Logged a zero debt balance.",
    icon: "HandCoins",
    pillar: "mission",
    rule: { kind: "tracker_value", metric: "debt", value: 0 },
  },
  {
    slug: "first-thousand-saved",
    title: "First $1,000 Saved",
    description: "Logged savings of $1,000.",
    icon: "PiggyBank",
    pillar: "mission",
    rule: { kind: "tracker_value", metric: "savings", value: 1000 },
  },
  {
    slug: "bookworm",
    title: "Ten Books",
    description: "Finished ten books.",
    icon: "BookOpen",
    pillar: "mind",
    rule: { kind: "tracker_total", metric: "books_finished", total: 10 },
  },
  {
    slug: "honest-pages",
    title: "Honest Pages",
    description: "Wrote thirty journal entries.",
    icon: "NotebookPen",
    pillar: "mind",
    rule: { kind: "count", event: "journal_entry", times: 30 },
  },
  {
    slug: "mission-ready",
    title: "Mission Ready",
    description: "Completed fifty missions.",
    icon: "Target",
    pillar: null,
    rule: { kind: "count", event: "mission_done", times: 50 },
  },
  {
    slug: "reset-complete",
    title: "Reset Complete",
    description: "Finished the 7-Day Reset.",
    icon: "RotateCcw",
    pillar: null,
    rule: { kind: "count", event: "program_7-day-reset_completed", times: 1 },
  },
  {
    slug: "weekly-reviewer",
    title: "Honest Review",
    description: "Accepted four weekly reviews.",
    icon: "ClipboardCheck",
    pillar: "mind",
    rule: { kind: "count", event: "weekly_review_accepted", times: 4 },
  },
  {
    slug: "personal-code",
    title: "Code Written",
    description: "Wrote your personal code.",
    icon: "ScrollText",
    pillar: "character",
    rule: { kind: "count", event: "personal_code_written", times: 1 },
  },
  {
    slug: "faithful",
    title: "Faithful",
    description: "Logged prayer or meditation 30 days.",
    icon: "Sunrise",
    pillar: "spirit",
    rule: { kind: "count", event: "faith_logged", times: 30 },
  },
  {
    slug: "warrior-rank",
    title: "Warrior",
    description: "Reached the Warrior rank.",
    icon: "Shield",
    pillar: null,
    rule: { kind: "rank", rank: "warrior" },
  },
  {
    slug: "brother",
    title: "Brother",
    description: "Encouraged ten brothers in the feed.",
    icon: "Users",
    pillar: "connection",
    rule: { kind: "count", event: "reaction_given", times: 10 },
  },
];
