"use client";

import { Emblem, IconButton, Sheet, SkipLink } from "@bam/ui";
import { cn } from "@bam/ui/lib/cn";
import { ArrowLeft, Menu } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ADMIN_NAV } from "@/features/navigation/nav";
import { useActiveNav } from "@/features/navigation/use-active-nav";
import { NavLink } from "./NavLink";

export interface AdminShellProps {
  readonly name: string;
  readonly enabledKeys: readonly string[];
  readonly children: ReactNode;
}

const LINK =
  "flex min-h-11 items-center gap-3 rounded-md px-3 font-semibold text-text-muted hover:bg-surface-raised hover:text-text aria-[current=page]:bg-surface-raised aria-[current=page]:text-text";

/** Gibson's admin area: sidebar navigation and a wide, table-first page (BUILD_PLAN §5.5). */
export function AdminShell({ name, enabledKeys, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const items = ADMIN_NAV.filter((item) => enabledKeys.includes(item.key));
  const active = useActiveNav(items);
  const list = (onNavigate?: () => void) => (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.key}>
          <NavLink
            item={item}
            active={active === item.key}
            className={LINK}
            {...(onNavigate ? { onNavigate } : {})}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex min-h-dvh" data-shell="admin">
      <SkipLink />
      <div className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-4 border-r border-border bg-surface p-3 lg:flex">
        <p className="flex min-h-11 items-center gap-2 px-1 font-display text-h4 uppercase">
          <Emblem size={26} />
          Admin
        </p>
        <nav aria-label="Admin">{list()}</nav>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-(--z-header) flex h-16 items-center gap-3 border-b border-border bg-bg/95 px-4 backdrop-blur md:px-6">
          <Sheet
            side="left"
            title="Admin"
            description="Admin sections"
            hideDescription
            open={open}
            onOpenChange={setOpen}
            trigger={<IconButton label="Open admin menu" icon={<Menu />} className="lg:hidden" />}
          >
            <nav aria-label="Admin">
              {list(() => {
                setOpen(false);
              })}
            </nav>
          </Sheet>
          {/* At 375 px there is room for the menu and the way back only. */}
          <span className="hidden text-body-sm text-text-muted md:inline">Signed in as {name}</span>
          <Link
            href="/app"
            className={cn(
              "ml-auto inline-flex min-h-11 items-center gap-1 rounded-sm text-body-sm font-semibold whitespace-nowrap no-underline",
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={2} />
            Back to the academy
          </Link>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-6 focus:outline-none md:px-6 xl:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
