import { describe, expect, it } from "vitest";
import { contrastRatio, parseHex, relativeLuminance } from "./contrast";

// Pairs and ratios from docs/BUILD_PLAN.md §6.1 (rounded to 1 decimal there).
const PLAN_PAIRS: [string, string, string, number][] = [
  ["dark text on bg", "#EDE8DF", "#0E0F11", 15.7],
  ["dark text-muted on surface", "#A39D93", "#1A1C20", 6.3],
  ["dark accent-text on raised", "#D4A257", "#23262B", 6.6],
  ["light text on surface", "#16181B", "#FFFFFF", 17.8],
  ["light text-subtle on bg", "#6E6961", "#F6F3EE", 4.9],
  ["light danger on raised", "#A33A32", "#EFEBE4", 5.5],
  ["dark border-input on raised", "#6B7079", "#23262B", 3.0],
];

describe("contrastRatio", () => {
  it.each(PLAN_PAIRS)("matches the BUILD_PLAN table: %s", (_name, fg, bg, expected) => {
    expect(contrastRatio(fg, bg).toFixed(1)).toBe(expected.toFixed(1));
  });

  it("matches the table's 5.95 for on-accent text on the bronze fill", () => {
    expect(contrastRatio("#0E0F11", "#B8863B").toFixed(2)).toBe("5.95");
  });

  it("is 21 for black on white and 1 for a colour on itself", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#B8863B", "#B8863B")).toBe(1);
  });

  it("does not depend on argument order", () => {
    expect(contrastRatio("#0E0F11", "#EDE8DF")).toBe(contrastRatio("#EDE8DF", "#0E0F11"));
  });
});

describe("parseHex and relativeLuminance", () => {
  it("accepts short and long forms, with or without #", () => {
    expect(parseHex("#fff")).toEqual([255, 255, 255]);
    expect(parseHex("0e0f11")).toEqual([14, 15, 17]);
  });

  it("rejects values that are not hex colours", () => {
    expect(() => parseHex("rgb(0, 0, 0)")).toThrow(/Not a hex colour/);
    expect(() => parseHex("#12345")).toThrow(/Not a hex colour/);
  });

  it("puts black at 0 and white at 1", () => {
    expect(relativeLuminance("#000")).toBe(0);
    expect(relativeLuminance("#fff")).toBeCloseTo(1, 10);
  });
});
