import { describe, expect, it } from "vitest";
import { clampScore, formatLongDate, formatNumber, formatShortDate } from "./format";

describe("format", () => {
  it("groups thousands", () => {
    expect(formatNumber(1240)).toBe("1,240");
    expect(formatNumber(18000)).toBe("18,000");
  });

  it("prints dates in UTC so server and browser agree", () => {
    expect(formatShortDate("2026-12-03")).toBe("3 Dec");
    expect(formatLongDate("2026-12-03")).toBe("3 Dec 2026");
    expect(formatShortDate("2026-12-31T23:30:00Z")).toBe("31 Dec");
  });

  it("rejects a date that is not ISO", () => {
    expect(() => formatShortDate("yesterday")).toThrow(RangeError);
  });

  it("clamps scores into 0–100", () => {
    expect(clampScore(-5)).toBe(0);
    expect(clampScore(140)).toBe(100);
    expect(clampScore(Number.NaN)).toBe(0);
    expect(clampScore(42)).toBe(42);
  });
});
