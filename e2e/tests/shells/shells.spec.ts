import type { BrowserContext } from "@playwright/test";
import { expect, test } from "../../fixtures/persona.ts";
import { expectNoA11yViolations } from "../../utils/axe.ts";
import { PERSONA_COOKIE, SCENARIO_COOKIE } from "../../utils/mock-session.ts";

const tag = { tag: ["@part09"] };

/** Overwrite one mock cookie the way the persona fixture set it (host-wide, path "/"). */
async function setMockCookie(context: BrowserContext, name: string, value: string) {
  await context.addCookies([{ name, value, domain: "localhost", path: "/", sameSite: "Lax" }]);
}

test.describe("academy shell, responsive", () => {
  test.use({ persona: "core" });

  for (const width of [375, 768]) {
    test(
      `at ${String(width)} px: top bar and a five-item tab bar, no sidebar`,
      tag,
      async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/app/coach");
        await expect(page.getByTestId("tab-bar")).toBeVisible();
        await expect(page.getByTestId("tab-bar").getByRole("listitem")).toHaveCount(5);
        await expect(page.getByTestId("academy-sidebar")).toBeHidden();
        await expect(
          page.getByTestId("tab-bar").getByRole("link", { name: "Coach" }),
        ).toHaveAttribute("aria-current", "page");
        const box = await page
          .getByTestId("tab-bar")
          .getByRole("link", { name: "Coach" })
          .boundingBox();
        expect(box?.height).toBeGreaterThanOrEqual(44);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBe(0);
      },
    );
  }

  for (const width of [1024, 1280]) {
    test(`at ${String(width)} px: sidebar and no tab bar`, tag, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/app/coach");
      await expect(page.getByTestId("academy-sidebar")).toBeVisible();
      await expect(page.getByTestId("tab-bar")).toBeHidden();
      await expect(
        page.getByTestId("academy-sidebar").getByRole("link", { name: "Coach" }),
      ).toHaveAttribute("aria-current", "page");
      await expect(
        page.getByRole("button", { name: /Search sections and the library/ }),
      ).toBeVisible();
    });
  }

  test("the collapsed sidebar is remembered across visits", tag, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/app/library");
    const sidebar = page.getByTestId("academy-sidebar");
    const collapse = sidebar.getByRole("button", { name: "Collapse sidebar" });
    const expand = sidebar.getByRole("button", { name: "Expand sidebar" });
    // The toggle works once the page has hydrated, so click until it takes.
    await expect(async () => {
      if (await collapse.isVisible()) await collapse.click();
      await expect(expand).toBeVisible({ timeout: 500 });
    }).toPass();
    // The server reads the cookie, so the first paint after a reload is already collapsed.
    await page.reload();
    await expect(expand).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Library" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("has one header, one labelled main nav, one main and one h1", tag, async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/app/learn");
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });

  test(
    "shows the signed-in persona, and switching persona changes it",
    tag,
    async ({ page, context }) => {
      await page.goto("/app");
      await expect(page.getByRole("button", { name: "Account menu for James" })).toBeVisible();
      await setMockCookie(context, PERSONA_COOKIE, "pro");
      await page.reload();
      await expect(page.getByRole("button", { name: "Account menu for Daniel" })).toBeVisible();
    },
  );

  test(
    "More opens a sheet with the other sections; axe passes with it open",
    tag,
    async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto("/app");
      await page.getByRole("button", { name: "More" }).click();
      const sheet = page.getByRole("dialog", { name: "More" });
      await expect(sheet.getByRole("link", { name: "Library" })).toBeVisible();
      await expect(sheet.getByRole("link", { name: "Upgrade" })).toBeVisible();
      await expect(sheet.getByRole("button", { name: "Log out" })).toBeVisible();
      await sheet.evaluate(async (el) => {
        await Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished));
      });
      await expectNoA11yViolations(page, { include: ["[role=dialog]"] });
    },
  );

  test("the command palette opens from the keyboard and navigates", tag, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/app");
    const dialog = page.getByRole("dialog", { name: "Search" });
    // The shortcut listener attaches on hydration, so keep pressing until the page is interactive.
    await expect(async () => {
      await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible({ timeout: 500 });
    }).toPass();
    await page.keyboard.type("coach");
    await expect(dialog.getByRole("option", { name: "Coach" })).toBeVisible();
    await dialog.evaluate(async (el) => {
      await Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished));
    });
    await expectNoA11yViolations(page, { include: ["[role=dialog]"] });
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/app\/coach$/);
    await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible();
  });

  test("fixed bars never cover the focused element", tag, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 640 });
    await page.goto("/app");
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press("Tab");
      const covered = await page.evaluate(() => {
        const el = document.activeElement;
        // The bars' own controls sit inside them; the skip link is meant to show over the header.
        if (
          !el ||
          el === document.body ||
          el.closest("header, [data-testid=tab-bar], a[href='#main']")
        )
          return false;
        const rect = el.getBoundingClientRect();
        const header = document.querySelector("header")?.getBoundingClientRect();
        const tabs = document.querySelector("[data-testid=tab-bar]")?.getBoundingClientRect();
        return (
          (header ? rect.top < header.bottom : false) || (tabs ? rect.bottom > tabs.top : false)
        );
      });
      expect(covered, `focus stop ${String(i)} is hidden behind a fixed bar`).toBe(false);
    }
  });
});

test(
  "the sticky site header never covers the focused element on a long page",
  tag,
  async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 640 });
    await page.goto("/");
    const lastFooterLink = page.getByRole("contentinfo").getByRole("link").last();
    for (let i = 0; i < 60; i += 1) {
      await page.keyboard.press("Tab");
      const covered = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body || el.closest("header, a[href='#main']")) return false;
        const header = document.querySelector("header")?.getBoundingClientRect();
        return header ? el.getBoundingClientRect().top < header.bottom : false;
      });
      expect(covered, `focus stop ${String(i)} is hidden behind the header`).toBe(false);
      if (await lastFooterLink.evaluate((el) => el === document.activeElement)) return;
    }
    throw new Error("Tabbing never reached the last footer link");
  },
);

test.describe("skip link", () => {
  test.use({ persona: "admin" });

  for (const path of ["/", "/app", "/admin", "/login"]) {
    test(`is the first tab stop on ${path} and moves focus to main`, tag, async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press("Tab");
      const skip = page.getByRole("link", { name: "Skip to main content" });
      await expect(skip).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("main#main")).toBeFocused();
    });
  }
});

test.describe("onboarding layout", () => {
  test.use({ persona: "new" });

  test("has no navigation, and Exit asks first", tag, async ({ page }) => {
    await page.goto("/onboarding/1");
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await page.getByRole("button", { name: "Exit" }).click();
    await expect(page.getByRole("alertdialog", { name: "Leave your Man Profile?" })).toBeVisible();
    await page.getByRole("button", { name: "Keep going" }).click();
    await expect(page).toHaveURL(/\/onboarding\/1$/);
  });
});

test.describe("guards", () => {
  test("signed out: /app goes to /login", tag, async ({ page }) => {
    await page.goto("/app");
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe("new member", () => {
    test.use({ persona: "new" });
    test("/app goes to the first onboarding step", tag, async ({ page }) => {
      await page.goto("/app/coach");
      await expect(page).toHaveURL(/\/onboarding\/1$/);
    });
  });

  test.describe("core member", () => {
    test.use({ persona: "core" });
    test("/admin is a 404, and onboarding sends him to /app", tag, async ({ page }) => {
      const response = await page.goto("/admin");
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
      await page.goto("/onboarding/1");
      await expect(page).toHaveURL(/\/app$/);
    });
  });

  test.describe("admin", () => {
    test.use({ persona: "admin" });
    test("reaches the admin area", tag, async ({ page }) => {
      await page.goto("/admin");
      await expect(page.getByRole("navigation", { name: "Admin" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Overview" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });
  });
});

test.describe("scenarios", () => {
  test.describe("slow", () => {
    test.use({ persona: "core", scenario: "slow" });
    test("shows the section's loading skeleton, then the section", tag, async ({ page }) => {
      await page.goto("/app/coach", { waitUntil: "commit" });
      await expect(
        page.getByRole("status").filter({ hasText: "Loading this section" }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible({
        timeout: 10_000,
      });
    });
  });

  test.describe("error", () => {
    test.use({ persona: "core", scenario: "error" });
    test(
      "shows the error state, and Retry works once the data is back",
      tag,
      async ({ page, context }) => {
        await page.goto("/app/coach");
        const alert = page.getByRole("alert").filter({ hasText: "Something went wrong" });
        await expect(alert).toBeVisible();
        await expect(page.getByRole("banner")).toBeVisible();
        await setMockCookie(context, SCENARIO_COOKIE, "default");
        await alert.getByRole("button", { name: "Try again" }).click();
        await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible();
      },
    );
  });
});

test.describe("public site", () => {
  test(
    "Join free goes to the waitlist when LAUNCH_MODE is unset or waitlist",
    tag,
    async ({ page }) => {
      await page.goto("/");
      await expect(
        page.getByRole("banner").getByRole("link", { name: "Join free" }),
      ).toHaveAttribute("href", "/waitlist");
    },
  );

  test("the mobile menu opens a sheet with the site links", tag, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet.getByRole("link", { name: "Pricing" })).toBeVisible();
    await sheet.getByRole("link", { name: "Pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole("heading", { level: 1, name: "Pricing" })).toBeVisible();
  });

  test("the DevToolbar never renders in a production build", tag, async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-devtoolbar]")).toHaveCount(0);
  });
});
