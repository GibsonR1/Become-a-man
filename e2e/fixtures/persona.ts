import { randomUUID } from "node:crypto";
import { test as base } from "@playwright/test";
import {
  PERSONA_COOKIE,
  SCENARIO_COOKIE,
  SESSION_COOKIE,
  type Persona,
  type Scenario,
} from "../utils/mock-session.ts";

export interface PersonaOptions {
  /** Who is signed in; null means signed out. */
  readonly persona: Persona | null;
  readonly scenario: Scenario;
}

/**
 * `test.use({ persona: "pro", scenario: "empty" })` signs the test in as a mock persona.
 * Every test also gets a fresh session id, which gives it its own freshly seeded store on
 * the server: a reset before each test, without the dev-only reset route.
 */
export const test = base.extend<PersonaOptions & { mockSession: string }>({
  persona: [null, { option: true }],
  scenario: ["default", { option: true }],
  mockSession: [
    async ({ context, baseURL, persona, scenario }, use) => {
      if (!baseURL) throw new Error("persona fixture needs a baseURL");
      const session = `e2e-${randomUUID()}`;
      const url = new URL(baseURL);
      const cookie = (name: string, value: string) => ({
        name,
        value,
        domain: url.hostname,
        path: "/",
        sameSite: "Lax" as const,
      });
      await context.addCookies([
        cookie(SESSION_COOKIE, session),
        cookie(SCENARIO_COOKIE, scenario),
        ...(persona ? [cookie(PERSONA_COOKIE, persona)] : []),
      ]);
      await use(session);
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
