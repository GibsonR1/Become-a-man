import { describe, expect, it } from "vitest";
import { FLAGS, isEnabled, type FlagKey } from "./registry";

describe("feature flags", () => {
  it("lists every flag once, unwired before Stage D", () => {
    const keys = FLAGS.map((flag) => flag.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(FLAGS.filter((flag) => flag.wired)).toEqual([]);
  });

  it("shows everything in mock mode unless switched off", () => {
    expect(isEnabled("coach", { dataSource: "mock" })).toBe(true);
    expect(isEnabled("coach", { dataSource: "mock", overrides: { coach: false } })).toBe(false);
  });

  it("hides unwired features in supabase mode, even when switched on", () => {
    expect(isEnabled("habits", { dataSource: "supabase" })).toBe(false);
    expect(isEnabled("habits", { dataSource: "supabase", overrides: { habits: true } })).toBe(
      false,
    );
  });

  it("returns false for an unknown key", () => {
    expect(isEnabled("nope" as FlagKey, { dataSource: "mock" })).toBe(false);
  });
});
