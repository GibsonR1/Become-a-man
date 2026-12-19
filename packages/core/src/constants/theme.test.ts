import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES } from "./theme";

describe("theme constants", () => {
  it("defaults to dark, which is one of the supported themes", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(THEMES).toContain(DEFAULT_THEME);
  });

  it("supports exactly dark and light", () => {
    expect(THEMES).toEqual(["dark", "light"]);
  });

  it("uses a namespaced storage key", () => {
    expect(THEME_STORAGE_KEY).toMatch(/^bam-/);
  });
});
