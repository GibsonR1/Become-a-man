import { expect, test, type Page } from "@playwright/test";
import { expectNoA11yViolations } from "../../utils/axe.ts";
import { setTheme } from "../../utils/theme.ts";

const tag = { tag: ["@part05"] };

/** Resolves when every animation inside the first matching element has finished. */
async function settled(page: Page, selector: string) {
  await page
    .locator(selector)
    .first()
    .evaluate(async (el) => {
      await Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished));
    });
}

async function openFromKeyboard(page: Page, name: string) {
  const trigger = page.getByTestId("overlay-triggers").getByRole("button", { name, exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  return trigger;
}

test(
  "dialog: focus moves in, Tab is trapped, Escape closes and focus returns",
  tag,
  async ({ page }) => {
    await page.goto("/styleguide");
    const trigger = await openFromKeyboard(page, "Add habit");
    const dialog = page.getByRole("dialog", { name: "Add a habit" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Habit name" })).toBeFocused();

    // Ten Tabs never leave the dialog.
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  },
);

test("confirm dialog focuses Cancel first", tag, async ({ page }) => {
  await page.goto("/styleguide");
  await openFromKeyboard(page, "Delete habit");
  await expect(page.getByRole("alertdialog", { name: "Delete this habit?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
});

test(
  "bottom sheet and dialog fit a 375 px screen with a 44 px close button",
  tag,
  async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/styleguide");
    for (const [triggerName, dialogName] of [
      ["Open menu", "Menu"],
      ["Add habit", "Add a habit"],
    ] as const) {
      await openFromKeyboard(page, triggerName);
      const panel = page.getByRole("dialog", { name: dialogName });
      await expect(panel).toBeVisible();
      // Measure after the enter animation (it scales the panel slightly while running).
      await settled(page, "[role=dialog]");
      const box = await panel.boundingBox();
      expect(box?.width).toBeLessThanOrEqual(375);
      expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      const close = await panel.getByRole("button", { name: "Close" }).boundingBox();
      expect(close?.width).toBeGreaterThanOrEqual(44);
      expect(close?.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
    }
  },
);

test("tabs and the dropdown menu work with arrows and type-ahead", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const firstTab = page
    .getByRole("tablist", { name: "Time range" })
    .getByRole("tab", { name: "This week" });
  await firstTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "This month" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("tab", { name: "This month" })).toBeFocused();

  const menuButton = page.getByRole("button", { name: "Habit actions" });
  await menuButton.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.type("dup");
  await expect(page.getByRole("menuitem", { name: "Duplicate" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(menuButton).toBeFocused();
});

test("toasts are announced in a polite live region and errors stay", tag, async ({ page }) => {
  await page.goto("/styleguide");
  await page.getByRole("button", { name: "Show error toast" }).click();
  const error = page.getByText("We couldn't save that. Try again.");
  await expect(error).toBeVisible();
  expect(await error.evaluate((el) => el.closest("[aria-live]")?.getAttribute("aria-live"))).toBe(
    "polite",
  );
  await page.getByRole("button", { name: "Show XP toast" }).click();
  await expect(page.getByText("+20 XP")).toBeVisible();
  await page.waitForTimeout(6000);
  await expect(page.getByText("+20 XP")).toHaveCount(0);
  await expect(error).toBeVisible();
});

test("the crisis alert is an alert with no dismiss button and no motion", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/styleguide");
  const crisis = page.getByRole("alert").filter({ hasText: "You don’t have to carry this alone" });
  await expect(crisis).toBeVisible();
  await expect(crisis.getByRole("button")).toHaveCount(0);
  const motion = await crisis.evaluate((el) =>
    [el, ...el.querySelectorAll("*")].map((node) => {
      const style = getComputedStyle(node);
      return `${style.animationName}|${style.transitionDuration}`;
    }),
  );
  expect(motion.every((m) => m === "none|0s")).toBe(true);
});

test("with reduced motion, overlays do not animate", tag, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/styleguide");
  await openFromKeyboard(page, "Open filters");
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await expect(sheet).toBeVisible();
  const duration = await sheet.evaluate((el) =>
    Number.parseFloat(getComputedStyle(el).animationDuration),
  );
  expect(duration).toBeLessThanOrEqual(0.12);
});

for (const theme of ["dark", "light"] as const) {
  test(
    `axe passes with each overlay open (${theme})`,
    { tag: ["@part05", "@a11y"] },
    async ({ page }) => {
      await setTheme(page, theme);
      await page.goto("/styleguide");
      for (const [trigger, role, name] of [
        ["Add habit", "dialog", "Add a habit"],
        ["Delete habit", "alertdialog", "Delete this habit?"],
        ["Open menu", "dialog", "Menu"],
        ["Open filters", "dialog", "Filters"],
      ] as const) {
        await openFromKeyboard(page, trigger);
        await expect(page.getByRole(role, { name })).toBeVisible();
        await settled(page, `[role=${role}]`);
        // A modal hides the rest of the page from assistive technology and traps focus, which
        // axe's aria-hidden-focus rule does not model; the page itself is swept closed elsewhere.
        await expectNoA11yViolations(page, { include: [`[role=${role}]`] });
        await page.keyboard.press("Escape");
        await expect(page.getByRole(role, { name })).toHaveCount(0);
      }
      await page.getByRole("button", { name: "Habit actions" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      // Scan after the fade-in: mid-animation colours are not the real ones (CI caught 4.33:1).
      await settled(page, "[role=menu]");
      await expectNoA11yViolations(page, { include: ["[role=menu]"] });
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "How XP works" }).click();
      await expect(page.getByRole("dialog", { name: "How XP works" })).toBeVisible();
      await settled(page, "[role=dialog]");
      await expectNoA11yViolations(page);
    },
  );
}
