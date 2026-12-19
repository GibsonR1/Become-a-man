import { expect, test, type Locator } from "@playwright/test";

const tag = { tag: ["@part03"] };

/** The block's horizontal offset inside its track, in px. */
function offsetInTrack(block: Locator): Promise<number> {
  return block.evaluate((el) => {
    const track = el.parentElement;
    if (!track) throw new Error("motion demo block has no track");
    return el.getBoundingClientRect().left - track.getBoundingClientRect().left;
  });
}

test("the motion demo slides when motion is allowed", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/styleguide");
  const block = page.getByTestId("motion-demo-block");
  const start = await offsetInTrack(block);

  await page.getByRole("button", { name: "Play the motion" }).click();
  await expect.poll(() => offsetInTrack(block)).toBeGreaterThan(start + 100);
});

test("with reduced motion the motion demo does not move", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/styleguide");
  const block = page.getByTestId("motion-demo-block");
  const start = await offsetInTrack(block);

  await page.getByRole("button", { name: "Play the motion" }).click();
  await expect(page.getByText("Reduced motion is on, so the block stays still.")).toBeVisible();
  await page.waitForTimeout(500);

  expect(await offsetInTrack(block)).toBe(start);
});
