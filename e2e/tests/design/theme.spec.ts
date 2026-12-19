import { THEME_STORAGE_KEY } from "@bam/core";
import { color } from "@bam/ui/tokens";
import { expect, test } from "@playwright/test";

const tag = { tag: ["@part03"] };

test("a first visit is dark, and a light choice survives a reload", tag, async ({ page }) => {
  await page.goto("/styleguide");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", color.dark.bg);

  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", color.light.bg);
  expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("light");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
});

test(
  "a saved light theme is applied before any app JavaScript runs (no dark flash)",
  tag,
  async ({ page }) => {
    await page.addInitScript(
      ({ key }) => {
        localStorage.setItem(key, "light");
      },
      { key: THEME_STORAGE_KEY },
    );
    // Block every JavaScript bundle (stylesheets still load): only the inline theme script in
    // the HTML can run. If the page is light now, it is light from the first paint.
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
    await page.goto("/styleguide", { waitUntil: "domcontentloaded" });

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    // Proof that React never ran: the toggle still has its server-rendered, pre-hydration name.
    await expect(page.getByRole("button", { name: "Switch theme" })).toBeVisible();
    const background = await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(background).toBe("rgb(246, 243, 238)");
    await page.screenshot({ path: test.info().outputPath("light-before-hydration.png") });
  },
);
