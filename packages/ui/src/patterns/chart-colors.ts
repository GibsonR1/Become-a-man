import type { ColorRole } from "../tokens/tokens";

/**
 * Colour roles for chart marks (docs/BUILD_PLAN.md §6.1, §6.7 item 9). Series and comparison
 * marks need 3:1 against bg, surface and raised in both themes (WCAG 1.4.11), which
 * chart-colors.test.ts checks. The comparison is steel: a muted context colour, always drawn
 * dashed and named in a legend, so it never relies on hue alone. Gridlines are decorative.
 */
export const CHART_COLOR = {
  series: "accent-graphic",
  compare: "steel",
  reference: "text-muted",
  grid: "border",
} as const satisfies Record<string, ColorRole>;

/** The CSS variable for a colour role, for SVG attributes that cannot take a class. */
export function colorVar(role: ColorRole): string {
  return `var(--bam-color-${role})`;
}
