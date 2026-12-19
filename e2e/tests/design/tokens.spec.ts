import { color } from "@bam/ui/tokens";
import { expect, test, type Page } from "@playwright/test";
import { setTheme } from "../../utils/theme.ts";

const tag = { tag: ["@part03"] };

/** "#RRGGBB" → "rgb(r, g, b)", the form getComputedStyle returns. */
function rgb(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${String((n >> 16) & 255)}, ${String((n >> 8) & 255)}, ${String(n & 255)})`;
}

async function computed(
  page: Page,
  utility: string,
  property: "backgroundColor" | "color" | "boxShadow",
) {
  return page
    .locator(`[data-utility="${utility}"]`)
    .evaluate((el, prop) => getComputedStyle(el)[prop], property);
}

for (const theme of ["dark", "light"] as const) {
  test(`token utilities render the ${theme} values`, tag, async ({ page }) => {
    const scale = color[theme];
    await setTheme(page, theme);
    await page.goto("/styleguide");

    expect(await computed(page, "bg-bg", "backgroundColor")).toBe(rgb(scale.bg));
    expect(await computed(page, "bg-surface", "backgroundColor")).toBe(rgb(scale.surface));
    expect(await computed(page, "text-text", "color")).toBe(rgb(scale.text));
    expect(await computed(page, "text-text-muted", "color")).toBe(rgb(scale["text-muted"]));
    expect(await computed(page, "bg-accent text-on-accent", "backgroundColor")).toBe(
      rgb(scale.accent),
    );
    expect(await computed(page, "bg-accent text-on-accent", "color")).toBe(rgb(scale["on-accent"]));
    expect(await computed(page, "text-accent-text", "color")).toBe(rgb(scale["accent-text"]));
    expect(await computed(page, "ring-focus-ring", "boxShadow")).toContain(
      rgb(scale["focus-ring"]),
    );
    // Keyboard focus shows the focus-ring token (2 px, offset 2 px) on any control.
    await page.getByRole("button", { name: /Switch to/ }).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const outline = await page.getByRole("button", { name: /Switch to/ }).evaluate((el) => {
      const style = getComputedStyle(el);
      return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor} ${style.outlineOffset}`;
    });
    expect(outline).toBe(`solid 2px ${rgb(scale["focus-ring"])} 2px`);
    // The page itself uses the theme's background.
    expect(await page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      rgb(scale.bg),
    );
  });
}

test("headings use Oswald and body text uses Inter", tag, async ({ page }) => {
  await page.goto("/styleguide");
  await page.evaluate(() => document.fonts.ready);
  const h1Font = await page
    .getByRole("heading", { level: 1 })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  const bodyFont = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(h1Font).toMatch(/Oswald/);
  expect(bodyFont).toMatch(/Inter/);
  expect(await page.evaluate(() => document.fonts.check('600 40px "Oswald"'))).toBe(true);
});

test("the styleguide has no horizontal scroll at 375 px", tag, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/styleguide");
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});
