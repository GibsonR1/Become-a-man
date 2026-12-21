import { isEnabled, PILLARS, type FlagEnvironment, type FlagKey, type TierKey } from "@bam/core";
import {
  Bell,
  BookOpen,
  ChartLine,
  FileText,
  Gem,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  Recycle,
  Settings,
  ShieldAlert,
  Sparkles,
  Tag,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";

export interface NavItem {
  readonly key: string;
  readonly label: string;
  readonly href: Route;
  readonly icon?: LucideIcon;
  /** The feature flag that shows or hides it (docs/BUILD_PLAN.md §9). */
  readonly flag: FlagKey;
  /** The part that builds the page; section stubs name it in mock mode. */
  readonly part: number;
  /** For a tier badge next to the item; the page itself enforces access. */
  readonly minTier?: TierKey;
}

const item = (
  key: string,
  label: string,
  href: Route,
  flag: FlagKey,
  part: number,
  icon?: LucideIcon,
  minTier?: TierKey,
): NavItem => ({
  key,
  label,
  href,
  flag,
  part,
  ...(icon ? { icon } : {}),
  ...(minTier ? { minTier } : {}),
});

/** Public site header (docs/PLAN.md "Site map"). */
export const PUBLIC_NAV: readonly NavItem[] = [
  item("academy", "Academy", "/academy", "marketing", 11),
  item("programs", "Programs", "/programs", "marketing", 11),
  item("pricing", "Pricing", "/pricing", "marketing", 12),
  item("forge", "Forge", "/forge", "marketing", 12),
  item("about", "About", "/about", "marketing", 13),
  item("blog", "Blog", "/blog", "marketing", 13),
];

export const LOGIN_ITEM = item("login", "Log in", "/login", "auth", 15);

/** "Join free" goes to the waitlist or to sign-up (docs/QUESTIONS.md Q45). */
export function joinItem(launchMode: string | undefined): NavItem {
  return launchMode === "open"
    ? item("join", "Join free", "/signup", "auth", 15)
    : item("join", "Join free", "/waitlist", "waitlist", 14);
}

export const PILLAR_NAV: readonly NavItem[] = PILLARS.map((pillar) =>
  item(`pillar-${pillar.key}`, pillar.title, `/academy/${pillar.key}` as Route, "marketing", 11),
);

export const LEGAL_PAGES = [
  { slug: "terms", title: "Terms of service" },
  { slug: "privacy", title: "Privacy policy" },
  { slug: "refunds", title: "Refund policy" },
  { slug: "community-guidelines", title: "Community guidelines" },
  { slug: "disclaimer", title: "Medical and fitness disclaimer" },
  { slug: "ai-disclaimer", title: "AI disclaimer" },
  { slug: "cookies", title: "Cookie policy" },
] as const;

export const LEGAL_NAV: readonly NavItem[] = LEGAL_PAGES.map((page) =>
  item(`legal-${page.slug}`, page.title, `/legal/${page.slug}` as Route, "marketing", 13),
);

/** Every academy section, in sidebar order (BUILD_PLAN §5.5). */
export const ACADEMY_NAV: readonly NavItem[] = [
  item("today", "Today", "/app", "dashboard", 17, LayoutDashboard),
  item("learn", "Learn", "/app/learn", "learn", 19, GraduationCap),
  item("library", "Library", "/app/library", "library", 22, BookOpen),
  item("coach", "Coach", "/app/coach", "coach", 23, MessageCircle),
  item("track", "Track", "/app/track", "trackers", 26, ChartLine),
  item("tools", "Tools", "/app/tools", "tools", 29, Wrench),
  item("brotherhood", "Brotherhood", "/app/brotherhood", "brotherhood_feed", 33, Users),
  item("profile", "Profile", "/app/profile", "profile", 35, User),
];

export const SETTINGS_ITEM = item(
  "settings",
  "Settings",
  "/app/settings",
  "settings",
  35,
  Settings,
);
export const NOTIFICATIONS_ITEM = item(
  "notifications",
  "Notifications",
  "/app/notifications",
  "notifications",
  39,
  Bell,
);
export const UPGRADE_ITEM = item("upgrade", "Upgrade", "/app/upgrade", "billing", 36, Sparkles);

/** The mobile bottom tab bar: four sections and More. */
export const TAB_KEYS = ["today", "learn", "coach", "track"] as const;

/** What the mobile "More" sheet lists, after the tab bar's four. */
export const MORE_KEYS = ["library", "tools", "brotherhood", "profile"] as const;

export const ADMIN_NAV: readonly NavItem[] = [
  item("admin-overview", "Overview", "/admin", "admin", 37, LayoutDashboard),
  item("admin-members", "Members", "/admin/members", "admin", 37, Users),
  item("admin-coupons", "Coupons", "/admin/coupons", "admin", 37, Tag),
  item("admin-content", "Content", "/admin/content", "admin", 38, FileText),
  item("admin-moderation", "Moderation", "/admin/moderation", "admin", 38, ShieldAlert),
  item("admin-forge", "Forge", "/admin/forge", "admin", 38, Gem),
  item("admin-repurpose", "Repurpose", "/admin/repurpose", "repurpose", 75, Recycle),
];

/** Every navigation item, for the integrity test and the command palette. */
export const ALL_NAV: readonly NavItem[] = [
  ...PUBLIC_NAV,
  LOGIN_ITEM,
  joinItem("open"),
  joinItem("waitlist"),
  ...PILLAR_NAV,
  ...LEGAL_NAV,
  ...ACADEMY_NAV,
  SETTINGS_ITEM,
  NOTIFICATIONS_ITEM,
  UPGRADE_ITEM,
  ...ADMIN_NAV,
];

/** Items whose feature is enabled; production hides unwired features (Q18). */
export function visibleNav(items: readonly NavItem[], env: FlagEnvironment): NavItem[] {
  return items.filter((navItem) => isEnabled(navItem.flag, env));
}

/** The item for the current page: the longest href that matches, so /app only matches itself. */
export function activeNavKey(pathname: string, items: readonly NavItem[]): string | null {
  let best: NavItem | null = null;
  for (const navItem of items) {
    const href: string = navItem.href;
    const exactOnly = href === "/app" || href === "/admin" || href === "/";
    const matches = exactOnly
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (!best || href.length > best.href.length)) best = navItem;
  }
  return best?.key ?? null;
}
