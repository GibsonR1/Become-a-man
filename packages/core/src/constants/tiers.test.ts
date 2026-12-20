import { describe, expect, it } from "vitest";
import { LEVEL_KEYS, LEVEL_NAMES } from "./levels";
import { TIER_FULL_NAMES, TIER_KEYS, TIER_NAMES } from "./tiers";

describe("tiers", () => {
  it("lists the four tiers lowest first, with Q14 labels", () => {
    expect(TIER_KEYS).toEqual(["free", "core", "pro", "forge"]);
    expect(TIER_KEYS.map((key) => TIER_NAMES[key])).toEqual(["Free", "Core", "Pro", "Forge"]);
    expect(TIER_FULL_NAMES.pro).toBe("Pro (Inner Circle)");
    // "Recruit" is a rank only (Q14).
    expect(Object.values(TIER_FULL_NAMES).join(" ")).not.toMatch(/Recruit/);
  });
});

describe("levels", () => {
  it("names every level with the word level (Q15)", () => {
    expect(LEVEL_KEYS.map((key) => LEVEL_NAMES[key])).toEqual([
      "Foundation level",
      "Builder level",
      "Master level",
    ]);
  });
});
