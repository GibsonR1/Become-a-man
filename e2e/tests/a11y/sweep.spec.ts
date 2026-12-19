import { THEMES } from "@bam/core";
import { test } from "@playwright/test";
import { expectNoA11yViolations } from "../../utils/axe.ts";
import { ROUTES } from "../../utils/routes.ts";
import { setTheme } from "../../utils/theme.ts";

// Every registered route, in both themes. Later parts register routes and get swept here.
for (const route of ROUTES) {
  for (const theme of THEMES) {
    test(
      `${route.path} has no WCAG 2.2 AA violations (${theme})`,
      { tag: ["@a11y", `@part${route.part}`] },
      async ({ page }) => {
        if (route.auth !== "public") {
          throw new Error(
            `${route.path} is a ${route.auth} route. Add persona support to the sweep (Part 08 mock session) before registering it.`,
          );
        }
        await setTheme(page, theme);
        await page.goto(route.path);
        await expectNoA11yViolations(page);
      },
    );
  }
}
