// @vitest-environment node
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTES } from "../../../../e2e/utils/routes";
import {
  ACADEMY_NAV,
  activeNavKey,
  ADMIN_NAV,
  ALL_NAV,
  joinItem,
  MORE_KEYS,
  TAB_KEYS,
  visibleNav,
} from "./nav";

const APP_DIR = join(import.meta.dirname, "../../app");

/** Finds the page file for a URL path, through route groups and dynamic segments. */
function pageExists(path: string): boolean {
  const segments = path.split("/").filter(Boolean);
  const search = (dir: string, rest: readonly string[]): boolean => {
    const entries = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory());
    for (const group of entries.filter((e) => /^\(.+\)$/.test(e.name))) {
      if (search(join(dir, group.name), rest)) return true;
    }
    if (rest.length === 0) return existsSync(join(dir, "page.tsx"));
    const [head, ...tail] = rest;
    const exact = entries.find((e) => e.name === head);
    if (exact && search(join(dir, exact.name), tail)) return true;
    const dynamic = entries.find((e) => /^\[[^.]+\]$/.test(e.name));
    return dynamic ? search(join(dir, dynamic.name), tail) : false;
  };
  return search(APP_DIR, segments);
}

describe("navigation config", () => {
  const registered = new Set(ROUTES.map((route) => route.path));

  it("points every item at a real page", () => {
    for (const item of ALL_NAV) expect(pageExists(item.href), item.href).toBe(true);
  });

  it("registers every static href in the e2e route registry, and a sample of each dynamic family", () => {
    for (const item of ALL_NAV) {
      const family = item.href.startsWith("/academy/")
        ? "/academy/mind"
        : item.href.startsWith("/legal/")
          ? "/legal/privacy"
          : item.href;
      expect(registered.has(family), item.href).toBe(true);
    }
  });

  it("has unique keys and every item has a part", () => {
    const keys = ALL_NAV.map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length - 1); // joinItem appears twice (open and waitlist)
    expect(ALL_NAV.every((item) => item.part > 0)).toBe(true);
  });

  it("gives the mobile tab bar four sections plus More, all academy sections", () => {
    const academy = new Set(ACADEMY_NAV.map((item) => item.key));
    expect(TAB_KEYS).toHaveLength(4);
    for (const key of [...TAB_KEYS, ...MORE_KEYS]) expect(academy.has(key)).toBe(true);
    expect(ACADEMY_NAV.every((item) => item.icon)).toBe(true);
    expect(ADMIN_NAV.every((item) => item.href.startsWith("/admin"))).toBe(true);
  });

  it("sends Join free to the waitlist or sign-up by LAUNCH_MODE (Q45)", () => {
    expect(joinItem("open").href).toBe("/signup");
    expect(joinItem("waitlist").href).toBe("/waitlist");
    expect(joinItem(undefined).href).toBe("/waitlist");
  });

  it("shows everything in mock mode and hides unwired features with real data", () => {
    expect(visibleNav(ACADEMY_NAV, { dataSource: "mock" })).toHaveLength(ACADEMY_NAV.length);
    expect(visibleNav(ACADEMY_NAV, { dataSource: "supabase" })).toEqual([]);
  });

  it("finds the active item by the longest matching href", () => {
    expect(activeNavKey("/app", ACADEMY_NAV)).toBe("today");
    expect(activeNavKey("/app/coach/abc", ACADEMY_NAV)).toBe("coach");
    expect(activeNavKey("/app/learnings", ACADEMY_NAV)).toBeNull();
    expect(activeNavKey("/admin/members/1", ADMIN_NAV)).toBe("admin-members");
    expect(activeNavKey("/admin", ADMIN_NAV)).toBe("admin-overview");
  });
});
