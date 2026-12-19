import { THEMES } from "@bam/core";
import { test } from "@playwright/test";
import { expectNoA11yViolations } from "../../utils/axe.ts";
import { setTheme } from "../../utils/theme.ts";

for (const theme of THEMES) {
  test(
    `not-found page has no WCAG 2.2 AA violations (${theme})`,
    { tag: ["@a11y", "@part01"] },
    async ({ page }) => {
      await setTheme(page, theme);
      await page.goto("/this-page-does-not-exist");
      await expectNoA11yViolations(page);
    },
  );
}
