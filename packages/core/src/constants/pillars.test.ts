import { describe, expect, it } from "vitest";
import { PILLAR_KEYS, PILLAR_NAMES } from "./pillars";

describe("PILLAR_KEYS", () => {
  it("lists exactly the six pillars in plan order", () => {
    expect(PILLAR_KEYS).toEqual([
      "mind",
      "strength",
      "character",
      "connection",
      "mission",
      "spirit",
    ]);
  });

  it("has no duplicates", () => {
    expect(new Set(PILLAR_KEYS).size).toBe(PILLAR_KEYS.length);
  });
});

describe("PILLAR_NAMES", () => {
  it("names every pillar in plan order", () => {
    expect(PILLAR_KEYS.map((key) => PILLAR_NAMES[key])).toEqual([
      "Mind",
      "Strength",
      "Character",
      "Connection",
      "Mission",
      "Spirit",
    ]);
  });
});
