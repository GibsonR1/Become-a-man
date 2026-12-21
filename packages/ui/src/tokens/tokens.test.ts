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

  it("keeps disabled button text at 3:1 or more at DISABLED_OPACITY", () => {
    // A disabled control is drawn at DISABLED_OPACITY over the page, so fill and text both blend.
    const blend = (fg: string, bg: string, alpha: number) => {
      const channels = (hex: string) =>
        [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
      const [f, b] = [channels(fg), channels(bg)];
      return `#${f
        .map((c, i) =>
          Math.round(alpha * c + (1 - alpha) * (b[i] ?? 0))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")}`;
    };
    for (const theme of ["dark", "light"] as const) {
      const scale = tokens.color[theme];
      const a = tokens.DISABLED_OPACITY;
      const pairs: [string, string, string][] = [
        ["primary", scale["on-accent"], scale.accent],
        ["destructive", scale.bg, scale.danger],
      ];
      for (const [name, text, fill] of pairs) {
        const ratio = contrastRatio(blend(text, scale.bg, a), blend(fill, scale.bg, a));
        expect(ratio, `${theme} ${name}`).toBeGreaterThanOrEqual(3);
      }
      expect(
        contrastRatio(blend(scale["steel-text"], scale.bg, a), scale.bg),
        `${theme} secondary`,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it("reserves Flame for streaks: Spirit uses Sunrise", () => {
    expect(tokens.pillarIcon.spirit).toBe("Sunrise");
    expect(Object.values(tokens.pillarIcon)).not.toContain("Flame");
  });
});
