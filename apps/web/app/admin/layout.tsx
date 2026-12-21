import { isEnabled } from "@bam/core";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/shells/AdminShell";
import { ADMIN_NAV } from "@/features/navigation/nav";
import { resolveDataSourceKind } from "@/lib/data-source-config";
import { requireAdmin } from "@/lib/session";

/** Admin only (BUILD_PLAN §4.4): anyone else gets a 404. */
export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireAdmin();
  const dataSource = resolveDataSourceKind(process.env);
  const enabledKeys = ADMIN_NAV.filter((item) => isEnabled(item.flag, { dataSource })).map(
    (item) => item.key,
  );
  return (
    <AdminShell name={session.displayName} enabledKeys={enabledKeys}>
      {children}
    </AdminShell>
  );
}
