import { expect, test, type Locator, type Page } from "@playwright/test";

const tag = { tag: ["@part04"] };

async function size(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element is not visible");
  return box;
}

/** Press and hold a key briefly, as a person does (Radix acts while arrow keys are held). */
async function press(page: Page, key: string) {
  await page.keyboard.down(key);
  await page.waitForTimeout(30);
  await page.keyboard.up(key);
}

test("form controls work by keyboard alone", tag, async ({ page }) => {
  await page.goto("/styleguide");

  // Text input with a live error.
  const firstName = page.getByRole("textbox", { name: "First name (required)" });
  await firstName.focus();
  await page.keyboard.type("G");
  await expect(page.getByText("Use at least 2 letters.")).toBeVisible();
  await expect(firstName).toHaveAttribute("aria-invalid", "true");
  await page.keyboard.type("ibson");
  await expect(page.getByText("Use at least 2 letters.")).toHaveCount(0);

  // Password show/hide by keyboard.
  const password = page.getByLabel("Password", { exact: true });
  await password.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show password" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(password).toHaveAttribute("type", "text");

  // Select: Enter opens, arrows move, Enter picks, Escape closes.
  const career = page.getByRole("combobox", { name: "Career path", exact: true });
  await career.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(career).not.toHaveText("Choose your path…");
  await career.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);

  // Combobox (multiple): type, pick, then remove the chip by keyboard.
  const roleModels = page.getByRole("combobox", { name: /Role models/ }).first();
  await roleModels.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Sene");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  const removeSeneca = page.getByRole("button", { name: "Remove Seneca" });
  await expect(removeSeneca).toBeVisible();
  await removeSeneca.focus();
  await page.keyboard.press("Enter");
  await expect(removeSeneca).toHaveCount(0);

  // Checkbox and switch with Space.
  const letter = page.getByRole("checkbox", { name: "Send me the weekly letter", exact: true });
  await letter.focus();
  await page.keyboard.press("Space");
  await expect(letter).not.toBeChecked();
  const review = page.getByRole("switch", { name: "Weekly review email" });
  await review.focus();
  await page.keyboard.press("Space");
  await expect(review).toBeChecked();

  // Radio group: arrows move the choice.
  const brother = page
    .getByRole("radiogroup", { name: "Coaching style", exact: true })
    .getByRole("radio", { name: /Older brother/ });
  await brother.focus();
  await press(page, "ArrowDown");
  await expect(
    page
      .getByRole("radiogroup", { name: "Coaching style", exact: true })
      .getByRole("radio", { name: /Mentor/ }),
  ).toBeChecked();

  // Rating scale: one Tab stop, arrows choose.
  const mind = page.getByRole("radiogroup", { name: "Rate your Mind pillar" });
  await mind.getByRole("radio", { name: "1, Weak" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(mind.getByRole("radio", { name: "3" })).toHaveAttribute("aria-checked", "true");
  await expect(mind.getByRole("radio", { name: "3" })).toBeFocused();

  // Slider: End jumps to the maximum.
  const slider = page.getByRole("slider", { name: /Time per day/ });
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "60");

  // Tooltip: opens on focus, Escape closes it.
  // Arrive by Tab from the control before it (the compact rating scale), as a keyboard user does.
  // Radix closes tooltips when the page scrolls, so put the button on screen first: the Tab
  // then moves focus without scrolling, as it does for a person tabbing to a visible button.
  const streakButton = page.getByRole("button", { name: "What is a streak?" });
  await streakButton.evaluate((el) => {
    el.scrollIntoView({ block: "center" });
  });
  // Scroll events arrive on the next frame; let them pass before tabbing.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      }),
  );
  await page
    .getByRole("radiogroup", { name: /Strength pillar/ })
    .getByRole("radio", { name: "6" })
    .evaluate((el) => {
      el.focus({ preventScroll: true });
    });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "What is a streak?" })).toBeFocused();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("the skip link appears on focus and moves to its target", tag, async ({ page }) => {
  await page.goto("/styleguide");
  const skip = page.getByRole("link", { name: "Skip to the display section" });
  await skip.focus();
  const box = await size(skip);
  expect(box.width).toBeGreaterThan(24);
  expect(box.height).toBeGreaterThan(24);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#display-title$/);
});

test(
  "touch targets: primary controls are at least 44 px, nothing is under 24 px",
  tag,
  async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/styleguide");

    // Every interactive control except links inside sentences (exempt under WCAG 2.5.8),
    // measured in one pass in the page. An input's target is its whole field box.
    const { count, small } = await page.evaluate(() => {
      const selector =
        "main button, main input:not([type=hidden]), main [role=slider], main a[href]";
      const found = [...document.querySelectorAll<HTMLElement>(selector)].filter((el) => {
        // Inline links inside a sentence are exempt (WCAG 2.5.8): text sits right beside them.
        const inSentence =
          el.tagName === "A" &&
          [...(el.parentElement?.childNodes ?? [])].some(
            (node) =>
              node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim().length > 0,
          );
        if (inSentence) return false;
        const style = getComputedStyle(el);
        // Visually hidden (sr-only) controls have no pointer target until they appear; the skip
        // link is measured once focused in its own test.
        const visuallyHidden = style.clipPath === "inset(50%)";
        return (
          !visuallyHidden &&
          style.visibility !== "hidden" &&
          style.display !== "none" &&
          el.getClientRects().length > 0
        );
      });
      const tooSmall = found
        .map((el) => {
          const target = el.tagName === "INPUT" && el.parentElement ? el.parentElement : el;
          const { width, height } = target.getBoundingClientRect();
          return { html: el.outerHTML.slice(0, 90), width, height };
        })
        .filter(({ width, height }) => width < 24 || height < 24)
        .map(({ html, width, height }) => `${html} (${String(width)}×${String(height)})`);
      return { count: found.length, small: tooSmall };
    });
    expect(count).toBeGreaterThan(50);
    expect(small, `controls under 24×24:\n${small.join("\n")}`).toEqual([]);

    const primary: Locator[] = [
      page.getByTestId("button-matrix").getByRole("button", { name: "Start today" }).first(),
      page.getByTestId("button-matrix").getByRole("button", { name: "Add habit" }),
      page.getByTestId("button-matrix").getByRole("button", { name: "Join free" }),
      page.getByRole("button", { name: "Open settings" }),
      page.getByRole("combobox", { name: "Career path", exact: true }),
      page.getByRole("combobox", { name: /Role models/ }).first(),
      page
        .getByRole("radiogroup", { name: "Rate your Mind pillar" })
        .getByRole("radio", { name: "5" }),
      page
        .getByRole("radiogroup", { name: "Coaching style (cards)" })
        .getByRole("radio", { name: /Stoic/ }),
      page.getByRole("textbox", { name: "First name (required)" }).locator("xpath=.."),
    ];
    for (const control of primary) {
      const { width, height } = await size(control);
      expect(
        Math.min(width, height),
        await control.evaluate((el) => el.outerHTML.slice(0, 80)),
      ).toBeGreaterThanOrEqual(44);
    }
  },
);
