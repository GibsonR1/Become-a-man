import { describe, expect, it } from "vitest";
import { RANK_KEYS, RANK_NAMES } from "./ranks";

describe("ranks", () => {
  it("lists the six ranks lowest first", () => {
    expect(RANK_KEYS).toEqual(["recruit", "initiate", "warrior", "builder", "leader", "patriarch"]);
  });

  it("names every rank, capitalised", () => {
    expect(RANK_KEYS.map((key) => RANK_NAMES[key])).toEqual([
      "Recruit",
      "Initiate",
      "Warrior",
      "Builder",
      "Leader",
      "Patriarch",
    ]);
  });
});
