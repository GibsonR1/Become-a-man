// @vitest-environment node
import { readFileSync } from "node:fs";
import { EMBLEM_SHIELD_PATH, EMBLEM_VIEWBOX } from "@bam/ui";
import { color } from "@bam/ui/tokens";
import { describe, expect, it } from "vitest";

const svg = readFileSync(new URL("./icon.svg", import.meta.url), "utf8");

describe("app/icon.svg", () => {
  it("draws the same shield as the Emblem component", () => {
    expect(svg).toContain(`viewBox="${EMBLEM_VIEWBOX}"`);
    expect(svg).toContain(`d="${EMBLEM_SHIELD_PATH}"`);
  });

  it("uses the dark theme's bg, accent and text tokens", () => {
    expect(svg).toContain(`fill="${color.dark.bg.toLowerCase()}"`);
    expect(svg).toContain(`stroke="${color.dark.accent.toLowerCase()}"`);
    expect(svg).toContain(`fill="${color.dark.text.toLowerCase()}"`);
  });

  it("has an accessible name", () => {
    expect(svg).toContain('aria-label="Become-A-Man"');
  });
});
