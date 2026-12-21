import { THEMES } from "@bam/core";
import { test } from "../../fixtures/persona.ts";
import { expectNoA11yViolations } from "../../utils/axe.ts";
import { ROUTES } from "../../utils/routes.ts";
import { setTheme } from "../../utils/theme.ts";

// Every registered route, in both themes; member and admin routes once per listed persona
// and scenario (default persona: core for members, admin for admin routes).
for (const route of ROUTES) {
  const personas =
    route.auth === "public"
      ? [null]
      : (route.personas ?? [route.auth === "admin" ? "admin" : "core"]);
  const scenarios = route.scenarios ?? ["default"];
  for (const persona of personas) {
    for (const scenario of scenarios) {
      for (const theme of THEMES) {
        const who = persona ? ` as ${persona}${scenario === "default" ? "" : `, ${scenario}`}` : "";
        test.describe(`${route.path}${who}`, () => {
          test.use({ persona, scenario });
          test(
            `${route.path} has no WCAG 2.2 AA violations${who} (${theme})`,
            { tag: ["@a11y", `@part${route.part}`] },
            async ({ page }) => {
              await setTheme(page, theme);
              await page.goto(route.path);
              await expectNoA11yViolations(page);
            },
          );
        });
      }
    }
  }
}
