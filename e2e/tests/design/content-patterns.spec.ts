import { expect, test, type Page } from "@playwright/test";

const tag = { tag: ["@part07"] };

/** The check's dash pattern, sampled over ~300 ms after Done is pressed. */
async function checkDrawSamples(page: Page): Promise<string[]> {
  const samples = page.getByTestId("mission-samples");
  await samples.getByRole("button", { name: /^Done: Start one conversation/ }).click();
  const path = samples.getByTestId("mission-check").first().locator("path");
  await path.waitFor();
  const seen: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    seen.push((await path.getAttribute("stroke-dasharray")) ?? "none");
    await page.waitForTimeout(40);
  }
  return [...new Set(seen)];
}

test("the habit grid moves focus with the arrow keys", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const grid = page.getByTestId("habit-grid-week");
  const cell = (habit: string, day: string) =>
    grid.getByRole("button", { name: `Mark '${habit}' done for ${day}` });

  await cell("Read 20 pages", "Monday 14 December").focus();
  await page.keyboard.press("ArrowRight");
  await expect(cell("Read 20 pages", "Tuesday 15 December")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(cell("Train", "Tuesday 15 December")).toBeFocused();
  await page.keyboard.press("End");
  await expect(cell("Train", "Sunday 20 December")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(cell("Train", "Monday 14 December")).toBeFocused();

  // Only one cell is in the tab order, so Tab leaves the grid.
  await expect(grid.locator('button[tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press("Space");
  await expect(cell("Train", "Monday 14 December")).toHaveAttribute("aria-pressed", "true");
});

test("the mission check springs in when motion is allowed", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/styleguide");
  expect((await checkDrawSamples(page)).length).toBeGreaterThan(1);
});

test("with reduced motion the mission check appears at once", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/styleguide");
  expect(await checkDrawSamples(page)).toEqual(["1 0"]);
  await expect(page.getByTestId("mission-samples").getByRole("status").first()).toHaveText(
    "Mission done. Plus 30 XP.",
  );
});

test("the comparison table scrolls inside its own box at 375 px", tag, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/styleguide");
  const region = page
    .getByTestId("comparison-sample")
    .getByRole("region", { name: "Compare plans" });
  const sizes = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
  expect(sizes.scroll).toBeGreaterThan(sizes.client);
  const pageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(pageOverflow).toBe(0);
});

test("a locked preview can't be focused; the upgrade link can", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const locked = page.getByTestId("locked-sample");
  // Focusing the preview's button does nothing: inert content can't take focus.
  const focused = await locked.getByTestId("locked-content").evaluate((el) => {
    el.querySelector("button")?.focus();
    return el.contains(document.activeElement);
  });
  expect(focused).toBe(false);
  const cta = locked.getByRole("link", { name: "Upgrade to Pro" });
  await cta.focus();
  await expect(cta).toBeFocused();
  // Shift+Tab from the CTA never lands inside the inert preview.
  await page.keyboard.press("Shift+Tab");
  const inside = await locked
    .getByTestId("locked-content")
    .evaluate((el) => el.contains(document.activeElement));
  expect(inside).toBe(false);
});

test("a message with HTML renders as text", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const chat = page.getByTestId("chat-samples");
  await expect(chat.getByText('Is this <b>bold</b>? <script>alert("hi")</script>')).toBeVisible();
  expect(await chat.locator("script, b").count()).toBe(0);
});

test("the lock card is never clipped at 375 px", tag, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/styleguide");
  const locked = page.getByTestId("locked-sample");
  const link = locked.getByRole("link", { name: "Upgrade to Pro" });
  await link.scrollIntoViewIfNeeded();
  const box = await locked.boundingBox();
  const cta = await link.boundingBox();
  if (!box || !cta) throw new Error("locked sample not rendered");
  expect(cta.y + cta.height).toBeLessThanOrEqual(box.y + box.height);
  // The card paints above the blurred preview: the CTA's centre hits the CTA.
  const hit = await page.evaluate(
    ({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.textContent ?? null,
    { x: cta.x + cta.width / 2, y: cta.y + cta.height / 2 },
  );
  expect(hit).toBe("Upgrade to Pro");
});
