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
];

/** A file-name-safe slug for a route path: "/" → "home", "/app/track" → "app-track". */
export function routeSlug(path: string): string {
  const slug = path.replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9]+/g, "-");
  return slug === "" ? "home" : slug;
}
