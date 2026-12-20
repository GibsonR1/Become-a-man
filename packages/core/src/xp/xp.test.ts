import { describe, expect, it } from "vitest";
import { progressToNextRank, rankForXp, XP_RULES, xpFor } from ".";

describe("XP (Q04)", () => {
  it("awards the Q04 amounts", () => {
    expect(xpFor("lesson_completed")).toBe(20);
    expect(xpFor("mission_done")).toBe(30);
    expect(xpFor("weekly_review_accepted")).toBe(25);
    expect(xpFor("streak_7")).toBe(50);
    expect(xpFor("streak_30")).toBe(200);
    expect(xpFor("program_completed")).toBe(300);
    expect(Object.keys(XP_RULES)).toHaveLength(8);
  });

  it("caps habit XP at 50 a day", () => {
    expect(xpFor("habit_ticked", { earnedToday: 0 })).toBe(5);
    expect(xpFor("habit_ticked", { earnedToday: 45 })).toBe(5);
    expect(xpFor("habit_ticked", { earnedToday: 48 })).toBe(2);
    expect(xpFor("habit_ticked", { earnedToday: 50 })).toBe(0);
  });

  it("counts one journal entry a day", () => {
    expect(xpFor("journal_entry", { earnedToday: 0 })).toBe(10);
    expect(xpFor("journal_entry", { earnedToday: 10 })).toBe(0);
  });

  it("uncapped actions ignore what was earned today", () => {
    expect(xpFor("mission_done", { earnedToday: 900 })).toBe(30);
  });
});

describe("ranks (Q04 thresholds)", () => {
  it.each([
    [0, "recruit"],
    [499, "recruit"],
    [500, "initiate"],
    [1499, "initiate"],
    [1500, "warrior"],
    [4000, "builder"],
    [8999, "builder"],
    [9000, "leader"],
    [18000, "patriarch"],
    [99999, "patriarch"],
  ] as const)("%i XP is %s", (xp, rank) => {
    expect(rankForXp(xp)).toBe(rank);
  });

  it("measures progress to the next rank", () => {
    expect(progressToNextRank(1240)).toEqual({
      rank: "initiate",
      next: "warrior",
      nextThreshold: 1500,
      percent: 74,
    });
    expect(progressToNextRank(0)).toEqual({
      rank: "recruit",
      next: "initiate",
      nextThreshold: 500,
      percent: 0,
    });
    expect(progressToNextRank(20000)).toEqual({
      rank: "patriarch",
      next: null,
      nextThreshold: null,
      percent: 100,
    });
  });
});
