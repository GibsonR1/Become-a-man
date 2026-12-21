/**
 * Every feature, its roadmap phase and whether it is wired to the real backend
 * (BUILD_PLAN §9, docs/QUESTIONS.md Q18). Stage D flips `wired` as each area is swapped to
 * Supabase; until then a production build hides it.
 */
const FLAG_LIST = [
  { key: "dashboard", phase: 1, wired: false },
  { key: "onboarding", phase: 1, wired: false },
  { key: "missions", phase: 1, wired: false },
  { key: "habits", phase: 1, wired: false },
  { key: "journal", phase: 1, wired: false },
  { key: "learn", phase: 1, wired: false },
  { key: "programs", phase: 1, wired: false },
  { key: "billing", phase: 1, wired: false },
  { key: "man_score_quiz", phase: 1, wired: false },
  { key: "waitlist", phase: 1, wired: false },
  { key: "trackers", phase: 1, wired: false },
  { key: "tools", phase: 1, wired: false },
  { key: "templates", phase: 1, wired: false },
  { key: "notifications", phase: 1, wired: false },
  { key: "library", phase: 2, wired: false },
  { key: "coach", phase: 2, wired: false },
  { key: "plan_generator", phase: 2, wired: false },
  { key: "daily_briefing", phase: 2, wired: false },
  { key: "weekly_review", phase: 2, wired: false },
  { key: "ask_library", phase: 2, wired: false },
  { key: "simulator", phase: 2, wired: false },
  { key: "detector", phase: 2, wired: false },
  { key: "journal_insights", phase: 2, wired: false },
  { key: "video", phase: 2, wired: false },
  { key: "brotherhood_feed", phase: 3, wired: false },
  { key: "challenges", phase: 3, wired: false },
  { key: "squads", phase: 3, wired: false },
  { key: "partners", phase: 3, wired: false },
  { key: "events", phase: 3, wired: false },
  { key: "forge", phase: 4, wired: false },
  { key: "referrals", phase: 4, wired: false },
  { key: "share_cards", phase: 4, wired: false },
  { key: "admin", phase: 1, wired: false },
  { key: "auth", phase: 1, wired: false },
  { key: "profile", phase: 1, wired: false },
  { key: "settings", phase: 1, wired: false },
  { key: "marketing", phase: 1, wired: false },
  { key: "repurpose", phase: 4, wired: false },
] as const satisfies readonly { key: string; phase: 1 | 2 | 3 | 4; wired: boolean }[];

export type FlagKey = (typeof FLAG_LIST)[number]["key"];

export interface FlagDefinition {
  readonly key: FlagKey;
  readonly phase: 1 | 2 | 3 | 4;
  /** True once the feature runs on the real backend. */
  readonly wired: boolean;
}

export const FLAGS: readonly FlagDefinition[] = FLAG_LIST;

export interface FlagEnvironment {
  readonly dataSource: "mock" | "supabase";
  /** Per-flag switches (from PostHog from Part 57). */
  readonly overrides?: Readonly<Partial<Record<FlagKey, boolean>>>;
}

const BY_KEY: ReadonlyMap<string, FlagDefinition> = new Map(FLAGS.map((flag) => [flag.key, flag]));

/**
 * Mock mode shows everything (overrides can still switch a feature off). Supabase mode
 * shows a feature only when it is wired and not switched off.
 */
export function isEnabled(key: FlagKey, env: FlagEnvironment): boolean {
  const flag = BY_KEY.get(key);
  if (!flag) return false;
  const override = env.overrides?.[key];
  if (env.dataSource === "mock") return override ?? true;
  return flag.wired && (override ?? true);
}
