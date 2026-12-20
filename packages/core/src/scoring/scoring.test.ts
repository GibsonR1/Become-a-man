import { describe, expect, it } from "vitest";
import { activityScore, manScore, startingPillarScores, weakestPillar, weeklyPillarScore } from ".";

const RATING = { mind: 6, strength: 7, character: 8, connection: 4, mission: 5, spirit: 6 };

describe("Man Score (Q31)", () => {
  it("starts each pillar at self-rating × 10", () => {
    expect(startingPillarScores(RATING)).toEqual({
      mind: 60,
      strength: 70,
      character: 80,
      connection: 40,
      mission: 50,
      spirit: 60,
    });
  });

  it("scores a week as 40% rating plus 60% activity", () => {
    // 0.4 × 70 + 0.6 × 90 = 82
    expect(weeklyPillarScore({ previous: 60, rating: 7, activity: 90 })).toBe(82);
    // 0.4 × 40 + 0.6 × 25 = 31
    expect(weeklyPillarScore({ previous: 40, rating: 4, activity: 25 })).toBe(31);
  });

  it("uses last week's score when nothing was planned in the pillar", () => {
    // 0.4 × 50 + 0.6 × 70 = 62
    expect(weeklyPillarScore({ previous: 70, rating: 5, activity: null })).toBe(62);
  });

  it("keeps ratings and scores inside their ranges", () => {
    expect(weeklyPillarScore({ previous: 0, rating: 0, activity: 0 })).toBe(4);
    expect(weeklyPillarScore({ previous: 100, rating: 15, activity: 100 })).toBe(100);
  });

  it("averages the six pillars, rounded", () => {
    expect(manScore(startingPillarScores(RATING))).toBe(60);
    expect(
      manScore({ mind: 61, strength: 70, character: 80, connection: 40, mission: 50, spirit: 60 }),
    ).toBe(60);
    expect(
      manScore({ mind: 64, strength: 72, character: 81, connection: 38, mission: 55, spirit: 60 }),
    ).toBe(62);
  });

  it("finds the weakest pillar, first in plan order on a tie", () => {
    expect(weakestPillar(startingPillarScores(RATING))).toBe("connection");
    expect(
      weakestPillar({
        mind: 40,
        strength: 70,
        character: 80,
        connection: 40,
        mission: 50,
        spirit: 60,
      }),
    ).toBe("mind");
  });
});

describe("activityScore", () => {
  const items = [
    { pillar: "strength" as const, done: true },
    { pillar: "strength" as const, done: false },
    { pillar: "strength" as const, done: true },
    { pillar: "spirit" as const, done: true, faith: true },
    { pillar: "spirit" as const, done: false },
  ];

  it("is the share of planned items done in the pillar", () => {
    expect(activityScore(items, "strength", { faithOn: true })).toBe(67);
    expect(activityScore(items, "mind", { faithOn: true })).toBeNull();
  });

  it("leaves faith items out of Spirit when faith is off", () => {
    expect(activityScore(items, "spirit", { faithOn: true })).toBe(50);
    expect(activityScore(items, "spirit", { faithOn: false })).toBe(0);
  });
});
