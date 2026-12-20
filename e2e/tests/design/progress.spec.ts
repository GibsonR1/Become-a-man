import { expect, test, type Page } from "@playwright/test";

const tag = { tag: ["@part06"] };

/** Names of the CSS animations running (or held by fill) inside the progress patterns. */
function patternAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const roots = document.querySelectorAll(
      '[data-testid="hexagon-chart"], [data-testid="badge-glow"], [data-rank]',
    );
    return [...roots].flatMap((root) =>
      root
        .getAnimations({ subtree: true })
        .map((animation) =>
          animation instanceof CSSAnimation ? animation.animationName : "other",
        ),
    );
  });
}

test("the hexagon grows in and a new badge glows when motion is allowed", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/styleguide");
  await expect.poll(() => patternAnimations(page)).toContain("bam-hex-draw");
  expect(await patternAnimations(page)).toContain("bam-badge-glow");
});

test("with reduced motion no chart or badge animates", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/styleguide");
  await page.getByTestId("hexagon-chart").first().waitFor();
  expect(await patternAnimations(page)).toEqual([]);

  // Recharts draws its line with a growing dash; with reduced motion the line is whole at once.
  const curve = page.locator(".recharts-line-curve").first();
  await curve.waitFor();
  expect(await curve.getAttribute("stroke-dasharray")).toBeNull();
});

test("the hexagon's View as table works from the keyboard", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const sample = page.getByTestId("hexagon-samples").getByTestId("hexagon-chart").first();
  const toggle = sample.getByRole("button", { name: "View as table" });
  await toggle.focus();
  await page.keyboard.press("Enter");

  await expect(sample.getByRole("button", { name: "Hide table" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const table = sample.getByRole("table", { name: "Man Score by pillar" });
  await expect(table).toBeVisible();
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await expect(table.locator("tbody tr").nth(3)).toContainText("Connection");

  await page.keyboard.press("Space");
  await expect(sample.getByRole("button", { name: "View as table" })).toBeFocused();
});

test("a chart's tooltip follows the arrow keys", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const plot = page.getByTestId("metric-chart-plot").first();
  const surface = plot.locator('[tabindex="0"]').first();
  await surface.focus();
  await expect(surface).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(plot.locator(".recharts-tooltip-wrapper")).toContainText(/\d{1,2} (Nov|Dec) 2026/);
  await expect(plot.locator(".recharts-tooltip-wrapper")).toContainText(" h");
});

test("View data opens a table with all 30 days", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const figure = page.getByRole("figure", { name: "Pages read" });
  await figure.getByText("View data").click();
  const table = figure.getByRole("table", { name: "Pages read, last 30 days" });
  await expect(table).toBeVisible();
  await expect(table.locator("tbody tr")).toHaveCount(30);
});

test("hexagon labels never overlap at 375 px", tag, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/styleguide");
  for (const chart of await page
    .getByTestId("hexagon-samples")
    .getByTestId("hexagon-chart")
    .all()) {
    const boxes = await chart
      .locator("[data-label]")
      .evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect()));
    if (boxes.length === 0) continue;
    const card = await chart.boundingBox();
    if (!card) throw new Error("hexagon has no box");
    for (const [i, a] of boxes.entries()) {
      expect(a.left, "label inside the chart's box").toBeGreaterThanOrEqual(card.x - 0.5);
      expect(a.right).toBeLessThanOrEqual(card.x + card.width + 0.5);
      for (const b of boxes.slice(i + 1)) {
        const overlap =
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        expect(overlap, "two hexagon labels overlap").toBe(false);
      }
    }
  }
});
