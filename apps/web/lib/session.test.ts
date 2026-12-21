// @vitest-environment node
import { personaUserId } from "@bam/db";
import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({
      get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    }),
}));

class Redirect extends Error {}
class NotFound extends Error {}
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Redirect(to);
  },
  notFound: () => {
    throw new NotFound("not found");
  },
}));

// React's cache() memoises per request on the server; in tests each call runs fresh.
vi.mock("react", async (original) => ({
  ...(await original<typeof React>()),
  cache: <T>(fn: T) => fn,
}));

const { getSession, requireAdmin, requireOnboarded, requireTier, requireUser } =
  await import("./session");
const { getDataSource } = await import("./data-source");

function signIn(persona: string | null, scenario = "default") {
  jar.clear();
  jar.set("bam_mock_session", `test-${persona ?? "out"}-${scenario}`);
  if (persona) jar.set("bam_mock_persona", persona);
  jar.set("bam_mock_scenario", scenario);
}

describe("session helpers (mock mode)", () => {
  beforeEach(() => {
    vi.stubEnv("DATA_SOURCE", "mock");
    vi.stubEnv("VERCEL_ENV", "");
  });

  it("reads the persona cookie and switches users", async () => {
    signIn("core");
    expect((await getSession())?.userId).toBe(personaUserId("core"));
    signIn("pro");
    expect((await getSession())?.displayName).toBe("Daniel");
  });

  it("redirects signed-out visitors to /login", async () => {
    signIn(null);
    expect(await getSession()).toBeNull();
    await expect(requireUser()).rejects.toThrow("/login");
  });

  it("sends members who haven't onboarded to the first onboarding step", async () => {
    signIn("new");
    await expect(requireOnboarded()).rejects.toThrow("/onboarding/1");
  });

  it("decides tier access without throwing", async () => {
    signIn("free");
    expect(await requireTier("core")).toMatchObject({
      tier: "free",
      allowed: false,
      requiredTier: "core",
    });
    signIn("pro");
    expect((await requireTier("core")).allowed).toBe(true);
  });

  it("lets only admins into the admin area", async () => {
    signIn("core");
    await expect(requireAdmin()).rejects.toBeInstanceOf(NotFound);
    signIn("admin");
    expect((await requireAdmin()).role).toBe("admin");
  });

  it("applies the scenario cookie to data, while the session still reads", async () => {
    signIn("core", "error");
    expect((await getSession())?.userId).toBe(personaUserId("core"));
    const ds = await getDataSource();
    await expect(ds.habits.list(personaUserId("core"))).rejects.toMatchObject({
      code: "unavailable",
    });
  });

  it("refuses mock data in production", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    signIn("core");
    await expect(getDataSource()).rejects.toThrow(/not allowed in production/);
  });
});
