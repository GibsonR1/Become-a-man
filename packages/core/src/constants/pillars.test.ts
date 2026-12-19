import { describe, expect, it } from "vitest";
import { PILLAR_KEYS } from "./pillars";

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
