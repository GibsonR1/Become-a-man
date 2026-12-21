import { expect, test } from "@playwright/test";
import { collectConsoleProblems } from "../../utils/console.ts";

test(
  "holding page loads with its heading and no console problems",
  { tag: ["@part01", "@part02"] },
  async ({ page }) => {
    const problems = collectConsoleProblems(page);
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Become-A-Man");
    await expect(page.getByRole("heading", { level: 1, name: "Become-A-Man" })).toBeVisible();
    // The six pillars on the holding page; the site header and footer (Part 09) have their own lists.
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(6);
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  },
);

test(
  "unknown paths get the not-found page with a 404 status",
  { tag: ["@part01", "@part02"] },
  async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page).toHaveURL("/");
  },
);
