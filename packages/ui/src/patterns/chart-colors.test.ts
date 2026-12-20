import { contrastRatio } from "@bam/core";
import { describe, expect, it } from "vitest";
import { color } from "../tokens/tokens";
import { CHART_COLOR, colorVar } from "./chart-colors";

const GROUNDS = ["bg", "surface", "surface-raised"] as const;

describe("chart colours", () => {
  it("keeps series, comparison and reference marks at 3:1 or more in both themes", () => {
    for (const theme of ["dark", "light"] as const) {
      const scale = color[theme];
      for (const mark of ["series", "compare", "reference"] as const) {
        for (const ground of GROUNDS) {
          expect(
            contrastRatio(scale[CHART_COLOR[mark]], scale[ground]),
            `${theme} ${mark} on ${ground}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("keeps every pillar mark at 3:1 or more, since chips and labels draw it as a graphic", () => {
    for (const theme of ["dark", "light"] as const) {
      const scale = color[theme];
      for (const role of [
        "pillar-mind",
        "pillar-strength",
        "pillar-character",
        "pillar-connection",
        "pillar-mission",
        "pillar-spirit",
      ] as const) {
        for (const ground of GROUNDS) {
          expect(
            contrastRatio(scale[role], scale[ground]),
            `${theme} ${role} on ${ground}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("tells series and comparison apart for people without colour vision too", () => {
    // Different roles, and the comparison is dashed (HexagonChart) and named in a legend.
    expect(CHART_COLOR.series).not.toBe(CHART_COLOR.compare);
  });

  it("points SVG attributes at the generated CSS variables", () => {
    expect(colorVar("accent-graphic")).toBe("var(--bam-color-accent-graphic)");
  });
});
