import { describe, expect, it } from "vitest";
import { TIER_KEYS, type TierKey } from "../constants/tiers";
import {
  can,
  canOpenLesson,
  FEATURES,
  limitFor,
  requiredTierFor,
  tiersWith,
  type Feature,
} from ".";

/**
 * The PLAN.md Business model table, row by row: [plan row, feature, Free, Core, Pro, Forge].
 * AI features the table doesn't place follow docs/QUESTIONS.md Q57.
 */
const TABLE: readonly [string, Feature, boolean, boolean, boolean, boolean][] = [
  [
    "Lessons: Foundation level of 6 starter tracks",
    "lessons.foundation_free_tracks",
    true,
    true,
    true,
    true,
  ],
  ["Lessons: all tracks, all levels", "lessons.all_tracks", false, true, true, true],
  ["Lessons: Master-level bonus content", "lessons.master_bonus", false, false, true, true],
  ["Programs: 7-Day Reset only", "programs.seven_day_reset", true, true, true, true],
  ["Programs: all programs", "programs.all", false, true, true, true],
  ["Programs: early access", "programs.early_access", false, false, true, true],
  ["Programs: custom program written for him", "programs.custom", false, false, false, true],
  ["AI coach: chat (with limits)", "coach.chat", true, true, true, true],
  ["AI: plan generator (Q57)", "coach.plan_generator", true, true, true, true],
  ["AI: daily briefing (Q57)", "coach.daily_briefing", true, true, true, true],
  ["AI: Ask the Library (Q57)", "coach.ask_library", true, true, true, true],
  ["AI: weekly review (Q57)", "coach.weekly_review", false, true, true, true],
  ["AI: Manipulation Detector (Q57)", "coach.detector", false, true, true, true],
  ["AI coach: Scenario Simulator", "coach.simulator", false, false, true, true],
  ["AI coach: Journal Insights", "coach.journal_insights", false, false, true, true],
  ["AI coach: human review", "coach.human_review", false, false, false, true],
  ["Trackers: habit tracker", "trackers.habits", true, true, true, true],
  ["Tools: journal", "tools.journal", true, true, true, true],
  ["Trackers: all trackers", "trackers.all", false, true, true, true],
  ["Tools: all tools", "tools.all", false, true, true, true],
  ["Templates", "templates.all", false, true, true, true],
  ["Data export", "export.data", false, false, true, true],
  ["Community: read-only feed", "community.read_feed", true, true, true, true],
  ["Community: post in the feed", "community.post", false, true, true, true],
  ["Community: challenges", "community.challenges", false, true, true, true],
  ["Community: squads", "community.squads", false, false, true, true],
  ["Community: accountability partner", "community.partner", false, false, true, true],
  ["Community: monthly live Q&A", "community.live_qa", false, false, true, true],
  ["Forge: private group with Gibson", "forge.private_group", false, false, false, true],
  ["Forge: weekly calls", "forge.weekly_calls", false, false, false, true],
  ["1-to-1: bi-weekly calls", "forge.one_to_one", false, false, false, true],
  ["1-to-1: direct messaging", "forge.direct_messages", false, false, false, true],
];

describe("can()", () => {
  it.each(TABLE)("%s", (_row, feature, ...expected) => {
    expect(TIER_KEYS.map((tier) => can(tier, feature))).toEqual(expected);
  });

  it("covers every feature in the matrix exactly once", () => {
    expect(TABLE.map(([, feature]) => feature).sort()).toEqual([...FEATURES].sort());
  });

  it("names the lowest tier that includes a feature", () => {
    expect(requiredTierFor("coach.simulator")).toBe("pro");
    expect(requiredTierFor("templates.all")).toBe("core");
    expect(tiersWith("export.data")).toEqual(["pro", "forge"]);
  });
});

describe("limitFor()", () => {
  it("follows Q24 for coach messages", () => {
    expect(limitFor("free", "coachMessages")).toEqual({ count: 10, period: "week" });
    expect(limitFor("core", "coachMessages")).toEqual({ count: 300, period: "month" });
    expect(limitFor("pro", "coachMessages")).toEqual({ count: 1000, period: "month" });
    expect(limitFor("forge", "coachMessages")).toBeNull();
  });

  it("follows Q49 for habits and Q47 for programs", () => {
    const habits: Record<TierKey, number | null> = { free: 3, core: null, pro: null, forge: null };
    for (const tier of TIER_KEYS) expect(limitFor(tier, "activeHabits")).toBe(habits[tier]);
    expect(limitFor("free", "activePrograms")).toBe(1);
    expect(limitFor("core", "activePrograms")).toBe(3);
  });
});

describe("canOpenLesson()", () => {
  it("opens free-preview Foundation lessons to everyone and the rest from Core", () => {
    expect(canOpenLesson("free", { level: "foundation", freePreview: true })).toBe(true);
    expect(canOpenLesson("free", { level: "foundation", freePreview: false })).toBe(false);
    expect(canOpenLesson("free", { level: "builder", freePreview: true })).toBe(false);
    expect(canOpenLesson("core", { level: "master", freePreview: false })).toBe(true);
    expect(canOpenLesson("core", { level: "master", freePreview: false, bonus: true })).toBe(false);
    expect(canOpenLesson("pro", { level: "master", freePreview: false, bonus: true })).toBe(true);
  });
});
