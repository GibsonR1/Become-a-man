import { isEnabled, siteConfig } from "@bam/core";
import { SkipLink } from "@bam/ui";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/shells/SiteFooter";
import { SiteHeader } from "@/components/shells/SiteHeader";
import { ALL_NAV, joinItem } from "@/features/navigation/nav";
import { resolveDataSourceKind } from "@/lib/data-source-config";

const SOCIAL_LABELS = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  x: "X",
} as const;

/** The public site: header, main and footer (BUILD_PLAN §4.1). */
export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  const dataSource = resolveDataSourceKind(process.env);
  const enabledKeys = ALL_NAV.filter((item) => isEnabled(item.flag, { dataSource })).map(
    (item) => item.key,
  );
  const config = siteConfig(process.env);
  const social = Object.entries(config.social).map(([network, href]) => ({
    label: SOCIAL_LABELS[network as keyof typeof SOCIAL_LABELS],
    href,
  }));
  return (
    <div className="flex min-h-dvh flex-col" data-shell="marketing">
      <SkipLink />
      <SiteHeader join={joinItem(process.env.LAUNCH_MODE)} enabledKeys={enabledKeys} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter enabledKeys={enabledKeys} social={social} year={new Date().getFullYear()} />
    </div>
  );
}
