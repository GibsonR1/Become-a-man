"use client";

import {
  RANK_KEYS,
  RANK_THRESHOLDS,
  hasTier,
  type AppRole,
  type RankKey,
  type TierKey,
} from "@bam/core";
import {
  Avatar,
  CommandPalette,
  DropdownMenu,
  Emblem,
  IconButton,
  Kbd,
  RankBadge,
  Sheet,
  SkipLink,
  Skeleton,
  XPBar,
  type CommandItem,
} from "@bam/ui";
import { cn } from "@bam/ui/lib/cn";
import {
  Bell,
  LogOut,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, use, useEffect, useState, useTransition, type ReactNode } from "react";
import { logOut } from "@/features/auth/actions";
import {
  ACADEMY_NAV,
  MORE_KEYS,
  NOTIFICATIONS_ITEM,
  SETTINGS_ITEM,
  TAB_KEYS,
  UPGRADE_ITEM,
  type NavItem,
} from "@/features/navigation/nav";
import { SIDEBAR_COOKIE } from "@/features/navigation/sidebar";
import { useActiveNav } from "@/features/navigation/use-active-nav";
import { NavLink } from "./NavLink";

interface ShellUser {
  readonly name: string;
  readonly tier: TierKey;
  readonly role: AppRole;
}

interface ShellProfile {
  readonly xp: number;
  readonly rank: RankKey;
}

export interface ShellLibraryEntry {
  readonly id: string;
  readonly title: string;
  readonly type: string;
}

export interface AcademyShellProps {
  readonly user: ShellUser;
  /** Rank and XP; null if they couldn't load (the shell still renders). */
  readonly profile: Promise<ShellProfile | null>;
  /** Unread notifications; null if they couldn't load. */
  readonly unread: Promise<number | null>;
  /** Library titles for the command palette. */
  readonly library: Promise<readonly ShellLibraryEntry[]>;
  /** Navigation keys whose feature is enabled. */
  readonly enabledKeys: readonly string[];
  /** The desktop sidebar starts collapsed (saved in a cookie). */
  readonly collapsed: boolean;
  /** Render only one layout (tests); by default CSS picks by width (1024 px). */
  readonly breakpoint?: "mobile" | "desktop";
  readonly children: ReactNode;
}

const THRESHOLDS = RANK_KEYS.map((rank) => ({ rank, xp: RANK_THRESHOLDS[rank] }));

function UnreadBadge({ unread }: { readonly unread: Promise<number | null> }) {
  const count = use(unread);
  if (!count) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-caption font-semibold text-bg numeric"
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

function UnreadLabel({ unread }: { readonly unread: Promise<number | null> }) {
  const count = use(unread);
  return (
    <span className="sr-only">
      {count ? `Notifications, ${String(count)} unread` : "Notifications"}
    </span>
  );
}

function Bell_({
  unread,
  active,
}: {
  readonly unread: Promise<number | null>;
  readonly active: boolean;
}) {
  return (
    <Link
      href={NOTIFICATIONS_ITEM.href}
      aria-current={active ? "page" : undefined}
      className="relative grid size-11 place-items-center rounded-md text-text no-underline hover:bg-surface-raised aria-[current=page]:text-accent-text"
    >
      <Bell aria-hidden="true" className="size-5" strokeWidth={1.75} />
      <Suspense fallback={<span className="sr-only">Notifications</span>}>
        <UnreadLabel unread={unread} />
        <UnreadBadge unread={unread} />
      </Suspense>
    </Link>
  );
}

function RankSummary({
  profile,
  compact,
}: {
  readonly profile: Promise<ShellProfile | null>;
  readonly compact: boolean;
}) {
  const data = use(profile);
  if (!data) return null;
  if (compact) return <RankBadge rank={data.rank} size="sm" showName={false} />;
  return (
    // The XP bar's own label names the rank, so the badge needs no second caption.
    <div className="flex items-center gap-3 rounded-md border border-border p-3">
      <RankBadge rank={data.rank} size="sm" showName={false} />
      <XPBar xp={data.xp} thresholds={THRESHOLDS} variant="compact" className="min-w-0 flex-1" />
    </div>
  );
}

function AvatarMenu({ user }: { readonly user: ShellUser }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  return (
    <DropdownMenu
      trigger={
        <button
          type="button"
          aria-label={`Account menu for ${user.name}`}
          className="grid size-11 cursor-pointer place-items-center rounded-full"
        >
          <Avatar name={user.name} size="sm" decorative />
        </button>
      }
      items={[
        {
          label: "Profile",
          icon: <User aria-hidden="true" />,
          onSelect: () => {
            router.push("/app/profile");
          },
        },
        {
          label: "Settings",
          icon: <Settings aria-hidden="true" />,
          onSelect: () => {
            router.push("/app/settings");
          },
        },
        { type: "separator" },
        {
          label: "Log out",
          icon: <LogOut aria-hidden="true" />,
          onSelect: () => {
            startTransition(() => logOut());
          },
        },
      ]}
    />
  );
}

function usePalette(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return [open, setOpen];
}

function Palette({
  open,
  onOpenChange,
  nav,
  library,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly nav: readonly NavItem[];
  readonly library: readonly ShellLibraryEntry[];
}) {
  const router = useRouter();
  const entries = library;
  const items: CommandItem[] = [
    ...nav.map((item) => {
      const Icon = item.icon;
      return {
        id: item.key,
        label: item.label,
        group: "Go to",
        href: item.href,
        ...(Icon ? { icon: <Icon aria-hidden="true" /> } : {}),
      };
    }),
    ...entries.map((entry) => ({
      id: entry.id,
      label: entry.title,
      group: "Library",
      // The library item pages arrive in Part 22; until then search the library page.
      href: `/app/library?q=${encodeURIComponent(entry.title)}`,
      keywords: [entry.type],
    })),
  ];
  return (
    <CommandPalette
      open={open}
      onOpenChange={onOpenChange}
      items={items}
      onSelect={(href) => {
        router.push(href);
      }}
    />
  );
}

const SIDEBAR_LINK =
  "flex min-h-11 items-center gap-3 rounded-md px-3 font-semibold text-text-muted hover:bg-surface-raised hover:text-text aria-[current=page]:bg-surface-raised aria-[current=page]:text-text";

/**
 * The logged-in academy (BUILD_PLAN §5.5). Below 1024 px: a top bar and a five-tab bottom bar
 * whose More opens a sheet. From 1024 px: a sidebar with every section, the member's rank
 * and XP, and a top bar with search, notifications and the account menu. The coach is in
 * the same place on every page (WCAG 3.2.6).
 */
export function AcademyShell({
  user,
  profile,
  unread,
  library,
  enabledKeys,
  collapsed: startCollapsed,
  breakpoint,
  children,
}: AcademyShellProps) {
  const [collapsed, setCollapsed] = useState(startCollapsed);
  const [moreOpen, setMoreOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = usePalette();
  const [libraryEntries, setLibraryEntries] = useState<readonly ShellLibraryEntry[]>([]);
  useEffect(() => {
    let live = true;
    void library.then((entries) => {
      if (live) setLibraryEntries(entries);
    });
    return () => {
      live = false;
    };
  }, [library]);
  const sections = ACADEMY_NAV.filter((item) => enabledKeys.includes(item.key));
  const extras = [SETTINGS_ITEM, NOTIFICATIONS_ITEM, UPGRADE_ITEM].filter((item) =>
    enabledKeys.includes(item.key),
  );
  const all = [...sections, ...extras];
  const active = useActiveNav(all);
  const activeLabel = all.find((item) => item.key === active)?.label ?? "Become-A-Man";
  const tabs = TAB_KEYS.map((key) => sections.find((item) => item.key === key)).filter(
    (item): item is NavItem => item !== undefined,
  );
  const more = MORE_KEYS.map((key) => sections.find((item) => item.key === key)).filter(
    (item): item is NavItem => item !== undefined,
  );
  const showUpgrade = !hasTier(user.tier, "pro") && enabledKeys.includes(UPGRADE_ITEM.key);
  const showMobile = breakpoint !== "desktop";
  const showDesktop = breakpoint !== "mobile";
  const auto = breakpoint === undefined;

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "open"}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <div className="flex min-h-dvh" data-shell="academy">
      <SkipLink />
      {showDesktop ? (
        <div
          className={cn(
            "sticky top-0 h-dvh shrink-0 flex-col gap-4 border-r border-border bg-surface p-3",
            auto ? "hidden lg:flex" : "flex",
            collapsed ? "w-18" : "w-64",
          )}
          data-testid="academy-sidebar"
        >
          <div
            className={cn(
              "flex items-center gap-2",
              collapsed ? "flex-col" : "justify-between px-1",
            )}
          >
            <Link
              href="/app"
              className="inline-flex min-h-11 items-center gap-2 rounded-sm no-underline"
            >
              <Emblem size={28} />
              {/* Named by its visible text (WCAG 2.5.3); collapsed, the same text is visually hidden. */}
              <span className={collapsed ? "sr-only" : "font-display text-h4 uppercase"}>
                Become-A-Man
              </span>
              <span className="sr-only">, Today</span>
            </Link>
            <IconButton
              label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              icon={collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              onClick={toggleSidebar}
              aria-expanded={!collapsed}
            />
          </div>
          <nav aria-label="Main" className="flex-1 overflow-y-auto">
            <ul className="flex flex-col gap-1">
              {sections.map((item) => (
                <li key={item.key}>
                  <NavLink
                    item={item}
                    active={active === item.key}
                    iconOnly={collapsed}
                    className={cn(SIDEBAR_LINK, collapsed && "justify-center px-0")}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <Suspense fallback={<Skeleton shape="rect" className="h-20" />}>
            <RankSummary profile={profile} compact={collapsed} />
          </Suspense>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-(--z-header) flex h-16 items-center gap-2 border-b border-border bg-bg/95 px-4 backdrop-blur md:px-6">
          {showMobile ? (
            <div
              className={cn("min-w-0 flex-1 items-center gap-3", auto ? "flex lg:hidden" : "flex")}
            >
              <Emblem size={26} />
              <span className="truncate font-semibold" aria-hidden="true">
                {activeLabel}
              </span>
            </div>
          ) : null}
          {showDesktop ? (
            <button
              type="button"
              onClick={() => {
                setPaletteOpen(true);
              }}
              className={cn(
                "min-h-11 w-full max-w-md cursor-pointer items-center gap-2 rounded-md border border-border-input bg-surface px-3 text-left text-body-sm text-text-muted hover:bg-surface-raised",
                auto ? "hidden lg:flex" : "flex",
              )}
            >
              <Search aria-hidden="true" className="size-4" strokeWidth={1.75} />
              <span className="flex-1">Search sections and the library</span>
              <Kbd keys={["Ctrl", "K"]} />
            </button>
          ) : null}
          <div className="ml-auto flex items-center gap-1">
            {showMobile ? (
              <IconButton
                label="Search"
                icon={<Search />}
                onClick={() => {
                  setPaletteOpen(true);
                }}
                className={auto ? "lg:hidden" : undefined}
              />
            ) : null}
            {enabledKeys.includes(NOTIFICATIONS_ITEM.key) ? (
              <Bell_ unread={unread} active={active === NOTIFICATIONS_ITEM.key} />
            ) : null}
            <AvatarMenu user={user} />
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className={cn(
            "mx-auto w-full max-w-[90rem] flex-1 px-4 py-6 focus:outline-none md:px-6 xl:px-8",
            showMobile && auto && "pb-32 lg:pb-8",
            showMobile && !auto && "pb-32",
          )}
        >
          {children}
        </main>
      </div>

      {showMobile ? (
        <nav
          aria-label="Main"
          className={cn(
            "fixed inset-x-0 bottom-0 z-(--z-header) border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]",
            auto && "lg:hidden",
          )}
          data-testid="tab-bar"
        >
          <ul className="grid grid-cols-5">
            {tabs.map((item) => (
              <li key={item.key}>
                <NavLink
                  item={item}
                  active={active === item.key}
                  className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-caption font-semibold text-text-muted aria-[current=page]:text-accent-text"
                />
              </li>
            ))}
            <li>
              <Sheet
                side="bottom"
                title="More"
                description="Everything else in the academy"
                hideDescription
                open={moreOpen}
                onOpenChange={setMoreOpen}
                trigger={
                  <button
                    type="button"
                    className={cn(
                      "flex min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 text-caption font-semibold text-text-muted",
                      more.some((item) => item.key === active) && "text-accent-text",
                    )}
                  >
                    <MoreHorizontal aria-hidden="true" className="size-5" strokeWidth={1.75} />
                    More
                  </button>
                }
              >
                <nav aria-label="More">
                  <ul className="flex flex-col gap-1">
                    {[
                      ...more,
                      ...extras.filter((item) => item.key === SETTINGS_ITEM.key),
                      ...(showUpgrade ? [UPGRADE_ITEM] : []),
                    ].map((item) => (
                      <li key={item.key}>
                        <NavLink
                          item={item}
                          active={active === item.key}
                          className={SIDEBAR_LINK}
                          onNavigate={() => {
                            setMoreOpen(false);
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                </nav>
                <form action={logOut} className="mt-4 border-t border-border pt-4">
                  <button type="submit" className={cn(SIDEBAR_LINK, "w-full cursor-pointer")}>
                    <LogOut aria-hidden="true" className="size-5" strokeWidth={1.75} />
                    Log out
                  </button>
                </form>
              </Sheet>
            </li>
          </ul>
        </nav>
      ) : null}

      <Palette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        nav={all}
        library={libraryEntries}
      />
    </div>
  );
}
