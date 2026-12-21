import { isEnabled } from "@bam/core";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AcademyShell } from "@/components/shells/AcademyShell";
import { isSidebarCollapsed, SIDEBAR_COOKIE } from "@/features/navigation/sidebar";
import {
  ACADEMY_NAV,
  NOTIFICATIONS_ITEM,
  SETTINGS_ITEM,
  UPGRADE_ITEM,
} from "@/features/navigation/nav";
import { resolveDataSourceKind } from "@/lib/data-source-config";
import { getDataSource } from "@/lib/data-source";
import { requireOnboarded } from "@/lib/session";

/**
 * The logged-in academy (BUILD_PLAN §4.3). The guard runs here: signed out goes to /login,
 * not onboarded goes to /onboarding/1. Rank, unread count and library titles are passed as
 * promises, so the shell renders at once and those parts stream in.
 */
export default async function AcademyLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireOnboarded();
  const ds = await getDataSource();
  const dataSource = resolveDataSourceKind(process.env);
  const enabledKeys = [...ACADEMY_NAV, SETTINGS_ITEM, NOTIFICATIONS_ITEM, UPGRADE_ITEM]
    .filter((item) => isEnabled(item.flag, { dataSource }))
    .map((item) => item.key);
  const profile = ds.profiles
    .get(session.userId)
    .then((p) => ({ xp: p.xp, rank: p.rank }))
    .catch(() => null);
  const unread = ds.notifications
    .list(session.userId)
    .then((items) => items.filter((n) => n.readAt === null).length)
    .catch(() => null);
  const library = ds.library
    .list({ limit: 100 })
    .then((page) => page.items.map((item) => ({ id: item.id, title: item.title, type: item.type })))
    .catch(() => []);
  const collapsed = isSidebarCollapsed((await cookies()).get(SIDEBAR_COOKIE)?.value);

  return (
    <AcademyShell
      user={{ name: session.displayName, tier: session.tier, role: session.role }}
      profile={profile}
      unread={unread}
      library={library}
      enabledKeys={enabledKeys}
      collapsed={collapsed}
    >
      {children}
    </AcademyShell>
  );
}
