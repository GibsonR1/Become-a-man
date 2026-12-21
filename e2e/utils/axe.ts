import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** WCAG 2.2 AA, the level the product is built to (docs/BUILD_PLAN.md §6.7). */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] as const;

export interface A11yScope {
  /** CSS selectors to scan (default: the whole page). */
  readonly include?: readonly string[];
  /** CSS selectors to leave out, for example third-party embeds. */
  readonly exclude?: readonly string[];
}

/**
 * Always left out: the mock-mode DevToolbar is a developer tool, not part of the product, and
 * never renders in a production build (Part 09).
 */
const ALWAYS_EXCLUDED = ["[data-devtoolbar]"] as const;

/** Run axe on the page and fail with a readable list of every violation. */
export async function expectNoA11yViolations(page: Page, scope: A11yScope = {}): Promise<void> {
  let builder = new AxeBuilder({ page }).withTags([...WCAG_TAGS]);
  for (const selector of ALWAYS_EXCLUDED) builder = builder.exclude(selector);
  for (const selector of scope.include ?? []) builder = builder.include(selector);
  for (const selector of scope.exclude ?? []) builder = builder.exclude(selector);

  const { violations } = await builder.analyze();
  const report = violations.map((violation) => {
    const targets = violation.nodes.map((node) => `    - ${node.target.join(" ")}`).join("\n");
    return `${violation.id} (${violation.impact ?? "unknown impact"}): ${violation.help}\n${targets}`;
  });
  expect(violations, `Accessibility violations on ${page.url()}:\n${report.join("\n")}`).toEqual(
    [],
  );
}
