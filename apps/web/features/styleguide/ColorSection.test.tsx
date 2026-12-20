import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { COLOR_ROLES } from "@bam/ui/tokens";
import { ColorSection } from "./ColorSection";

// docs/BUILD_PLAN.md §6.1: contrast on bg / surface / raised for every text token.
const PLAN_TABLE: Record<"dark" | "light", Record<string, [string, string, string]>> = {
  dark: {
    text: ["15.7", "14.0", "12.4"],
    "text-muted": ["7.1", "6.3", "5.6"],
    "text-subtle": ["5.8", "5.2", "4.6"],
    "accent-text": ["8.3", "7.4", "6.6"],
    "accent-graphic": ["5.9", "5.3", "4.7"],
    steel: ["5.4", "4.8", "4.3"],
    "steel-text": ["7.8", "7.0", "6.2"],
    success: ["7.4", "6.6", "5.9"],
    warning: ["8.5", "7.6", "6.7"],
    danger: ["6.3", "5.6", "5.0"],
    "border-input": ["3.9", "3.4", "3.0"],
  },
  light: {
    text: ["16.1", "17.8", "15.0"],
    "text-muted": ["7.1", "7.9", "6.6"],
    "text-subtle": ["4.9", "5.4", "4.6"],
    "accent-text": ["4.9", "5.5", "4.6"],
    "accent-graphic": ["3.6", "4.0", "3.4"],
    steel: ["5.7", "6.3", "5.3"],
    "steel-text": ["7.0", "7.8", "6.5"],
    success: ["5.8", "6.4", "5.4"],
    warning: ["5.4", "5.9", "5.0"],
    danger: ["5.9", "6.5", "5.5"],
    "border-input": ["3.6", "4.0", "3.4"],
  },
};

describe("ColorSection contrast column", () => {
  it.each(["dark", "light"] as const)("matches the BUILD_PLAN table to 1 decimal (%s)", (theme) => {
    const { container } = render(<ColorSection />);
    for (const [role, [onBg, onSurface, onRaised]] of Object.entries(PLAN_TABLE[theme])) {
      const cell = container.querySelector(`[data-testid="contrast-${theme}-${role}"]`);
      expect(cell, `${theme} ${role}`).not.toBeNull();
      expect(cell).toHaveTextContent(
        `${onBg} on bg · ${onSurface} on surface · ${onRaised} on raised`,
      );
      expect(cell).toHaveTextContent(/passes/);
    }
  });

  it("shows on-accent contrast on the bronze fill to 2 decimals, as the plan states it", () => {
    const { container } = render(<ColorSection />);
    const dark = container.querySelector('[data-testid="contrast-dark-on-accent"]');
    expect(dark).toHaveTextContent("5.95 on accent · 7.50 on accent-hover");
    const light = container.querySelector('[data-testid="contrast-light-on-accent"]');
    expect(light).toHaveTextContent("5.52 on accent · 6.96 on accent-hover");
  });

  it("labels every swatch list by theme", () => {
    const { getByRole } = render(<ColorSection />);
    expect(
      within(getByRole("list", { name: "dark theme colours" })).getAllByRole("listitem"),
    ).toHaveLength(COLOR_ROLES.length);
    expect(
      within(getByRole("list", { name: "light theme colours" })).getAllByRole("listitem"),
    ).toHaveLength(COLOR_ROLES.length);
  });
});
