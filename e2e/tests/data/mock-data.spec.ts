import { expect, test } from "../../fixtures/persona.ts";
import { PERSONA_COOKIE, SCENARIO_COOKIE, SESSION_COOKIE } from "../../utils/mock-session.ts";

const tag = { tag: ["@part08"] };

test.describe("dev routes", () => {
  test("return 404 in a production build", tag, async ({ request }) => {
    for (const path of ["/api/dev/reset", "/api/dev/persona"]) {
      expect(
        (await request.post(path, { data: { persona: "pro" } })).status(),
        `POST ${path}`,
      ).toBe(404);
      expect((await request.get(path)).status(), `GET ${path}`).toBe(404);
    }
  });
});

test.describe("persona fixture: pro", () => {
  test.use({ persona: "pro", scenario: "slow" });

  test(
    "signs the test in as the persona with its own session",
    tag,
    async ({ context, mockSession }) => {
      const cookies = Object.fromEntries((await context.cookies()).map((c) => [c.name, c.value]));
      expect(cookies[PERSONA_COOKIE]).toBe("pro");
      expect(cookies[SCENARIO_COOKIE]).toBe("slow");
      expect(cookies[SESSION_COOKIE]).toBe(mockSession);
    },
  );
});

test.describe("persona fixture: switching", () => {
  test.use({ persona: "free" });

  test(
    "a second test gets the other persona and a fresh session",
    tag,
    async ({ context, mockSession }) => {
      const cookies = Object.fromEntries((await context.cookies()).map((c) => [c.name, c.value]));
      expect(cookies[PERSONA_COOKIE]).toBe("free");
      expect(cookies[SCENARIO_COOKIE]).toBe("default");
      expect(mockSession).toMatch(/^e2e-[0-9a-f-]{36}$/);
    },
  );
});

test.describe("signed out by default", () => {
  test("no persona cookie, and public pages still render", tag, async ({ context, page }) => {
    expect((await context.cookies()).map((c) => c.name)).not.toContain(PERSONA_COOKIE);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
