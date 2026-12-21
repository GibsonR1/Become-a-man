/**
 * Route registry: every route the app serves, with the part that owns it.
 * The a11y sweep (tests/a11y/sweep.spec.ts) and scripts/screenshots.mjs read this list,
 * so each new route is checked as soon as it is registered. Every new route goes here.
 * No runtime imports, so scripts/screenshots.mjs can load it with Node's type stripping.
 */
import type { Persona, Scenario } from "./mock-session.ts";

type RouteAuth = "public" | "member" | "admin";

export interface RegisteredRoute {
  /** URL path, for example "/" or "/app/track/habits". */
  readonly path: string;
  /** The part that created the route, as two digits ("01"). */
  readonly part: string;
  /** Who can open it. Member and admin routes need the persona fixtures from Part 08. */
  readonly auth: RouteAuth;
  /** Personas to check it as (member and admin routes). */
  readonly personas?: readonly Persona[];
  /** Scenarios to check it in (default, empty, error, slow, limit). */
  readonly scenarios?: readonly Scenario[];
}

export const ROUTES: readonly RegisteredRoute[] = [
  { path: "/", part: "01", auth: "public" },
  // Development tool; production serves it only with STYLEGUIDE_PUBLIC=true (set for e2e).
  { path: "/styleguide", part: "03", auth: "public" },
  // Public site (Part 09 shells; pages built in Parts 10 to 14).
  { path: "/academy", part: "09", auth: "public" },
  { path: "/academy/mind", part: "09", auth: "public" },
  { path: "/programs", part: "09", auth: "public" },
  { path: "/pricing", part: "09", auth: "public" },
  { path: "/forge", part: "09", auth: "public" },
  { path: "/about", part: "09", auth: "public" },
  { path: "/blog", part: "09", auth: "public" },
  { path: "/legal/privacy", part: "09", auth: "public" },
  { path: "/waitlist", part: "09", auth: "public" },
  // Auth and onboarding (Parts 15 and 16).
  { path: "/login", part: "09", auth: "public" },
  { path: "/signup", part: "09", auth: "public" },
  { path: "/onboarding/1", part: "09", auth: "member", personas: ["new"] },
  // The academy (Part 09 shell; sections built from Part 17).
  {
    path: "/app",
    part: "09",
    auth: "member",
    personas: ["free", "core"],
    scenarios: ["default", "error"],
  },
  { path: "/app/learn", part: "09", auth: "member" },
  { path: "/app/library", part: "09", auth: "member" },
  { path: "/app/coach", part: "09", auth: "member", scenarios: ["default", "slow"] },
  { path: "/app/track", part: "09", auth: "member" },
  { path: "/app/tools", part: "09", auth: "member" },
  { path: "/app/brotherhood", part: "09", auth: "member" },
  { path: "/app/profile", part: "09", auth: "member" },
  { path: "/app/settings", part: "09", auth: "member" },
  { path: "/app/notifications", part: "09", auth: "member" },
  { path: "/app/upgrade", part: "09", auth: "member", personas: ["free"] },
  // Admin (Parts 37 and 38).
  { path: "/admin", part: "09", auth: "admin" },
  { path: "/admin/members", part: "09", auth: "admin" },
  { path: "/admin/coupons", part: "09", auth: "admin" },
  { path: "/admin/content", part: "09", auth: "admin" },
  { path: "/admin/moderation", part: "09", auth: "admin" },
  { path: "/admin/forge", part: "09", auth: "admin" },
  { path: "/admin/repurpose", part: "09", auth: "admin" },
];

/** A file-name-safe slug for a route path: "/" → "home", "/app/track" → "app-track". */
export function routeSlug(path: string): string {
  const slug = path.replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9]+/g, "-");
  return slug === "" ? "home" : slug;
}
