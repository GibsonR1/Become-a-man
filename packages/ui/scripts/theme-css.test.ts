// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildThemeCss, THEME_CSS_PATH } from "./theme-css";
import { fluidSize } from "../src/tokens/render-theme-css";

describe("theme.css", () => {
  it("is up to date with tokens.ts (run `pnpm --filter @bam/ui tokens` if this fails)", async () => {
    expect(readFileSync(THEME_CSS_PATH, "utf8")).toBe(await buildThemeCss());
  });
});

describe("fluidSize", () => {
  it("returns a fixed rem size when both ends match", () => {
    expect(fluidSize(16, 16)).toBe("1rem");
  });

  it("hits the minimum at 375 px and the maximum at 1280 px", () => {
    const value = fluidSize(44, 72);
    const match = /clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)/.exec(value);
    expect(match).not.toBeNull();
    const [, min, base, vw, max] = (match ?? []).map(Number);
    expect(min).toBe(2.75);
    expect(max).toBe(4.5);
    expect((base ?? 0) * 16 + ((vw ?? 0) / 100) * 375).toBeCloseTo(44, 1);
    expect((base ?? 0) * 16 + ((vw ?? 0) / 100) * 1280).toBeCloseTo(72, 1);
  });
});
