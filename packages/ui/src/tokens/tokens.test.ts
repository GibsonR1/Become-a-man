import { contrastRatio } from "@bam/core";
import { describe, expect, it } from "vitest";
import * as tokens from "./tokens";

describe("tokens", () => {
  it("matches the recorded token set (update deliberately with -u when the design changes)", () => {
    expect(tokens).toMatchSnapshot();
  });

  it("gives every colour role a hex value in both themes", () => {
    for (const theme of ["dark", "light"] as const) {
      for (const role of tokens.COLOR_ROLES) {
        expect(tokens.color[theme][role], `${theme} ${role}`).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  it("keeps every contrast role at its minimum on bg, surface and raised", () => {
    for (const theme of ["dark", "light"] as const) {
      const scale = tokens.color[theme];
      for (const role of tokens.TEXT_COLOR_ROLES) {
        const minimum = tokens.CONTRAST_MINIMUM[role] ?? 4.5;
        for (const ground of ["bg", "surface", "surface-raised"] as const) {
          expect(
            contrastRatio(scale[role], scale[ground]),
            `${theme} ${role} on ${ground}`,
          ).toBeGreaterThanOrEqual(minimum);
        }
      }
    }
  });

  it("keeps on-accent text readable on the bronze fill and its hover", () => {
    for (const theme of ["dark", "light"] as const) {
      const scale = tokens.color[theme];
      expect(contrastRatio(scale["on-accent"], scale.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(scale["on-accent"], scale["accent-hover"])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the focus ring at 3:1 or more against the page", () => {
    for (const theme of ["dark", "light"] as const) {
      expect(
        contrastRatio(tokens.color[theme]["focus-ring"], tokens.color[theme].bg),
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it("reserves Flame for streaks: Spirit uses Sunrise", () => {
    expect(tokens.pillarIcon.spirit).toBe("Sunrise");
    expect(Object.values(tokens.pillarIcon)).not.toContain("Flame");
  });
});
