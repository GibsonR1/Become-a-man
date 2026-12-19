import { THEME_STORAGE_KEY, type Theme } from "@bam/core";
import type { Page } from "@playwright/test";

/**
 * Show the page in a theme. Call before `page.goto`.
 * Sets the stored theme choice (read by the theme provider from Part 03) and the
 * `prefers-color-scheme` media feature (read by the browser defaults before then).
 */
export async function setTheme(page: Page, theme: Theme): Promise<void> {
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    [THEME_STORAGE_KEY, theme] as const,
  );
}
