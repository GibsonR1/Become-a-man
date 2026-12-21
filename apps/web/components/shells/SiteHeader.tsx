"use client";

import { Button, buttonVariants, IconButton, Sheet, Wordmark } from "@bam/ui";
import { cn } from "@bam/ui/lib/cn";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LOGIN_ITEM, PUBLIC_NAV, type NavItem } from "@/features/navigation/nav";
import { useActiveNav } from "@/features/navigation/use-active-nav";
import { NavLink } from "./NavLink";

export interface SiteHeaderProps {
  /** "Join free": the waitlist or sign-up, from LAUNCH_MODE (Q45). */
  readonly join: NavItem;
  /** Public links whose feature is enabled. */
  readonly enabledKeys: readonly string[];
}

const LINK =
  "inline-flex min-h-11 items-center rounded-sm px-2 font-semibold text-text no-underline hover:text-accent-text aria-[current=page]:text-accent-text";

/** The public site header: wordmark, links, Log in and one primary action. */
export function SiteHeader({ join, enabledKeys }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const links = PUBLIC_NAV.filter((item) => enabledKeys.includes(item.key));
  const active = useActiveNav(links);

  return (
    <header className="sticky top-0 z-(--z-header) border-b border-border bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/85">
      <div className="mx-auto flex h-16 max-w-[75rem] items-center gap-4 px-4 md:px-6 xl:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-sm no-underline">
          <Wordmark size={28} />
          {/* The name comes from the visible wordmark (WCAG 2.5.3), plus where it goes. */}
          <span className="sr-only">, home</span>
        </Link>
        <nav aria-label="Main" className="ml-4 hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((item) => (
              <li key={item.key}>
                <NavLink item={item} active={active === item.key} className={LINK} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {enabledKeys.includes(LOGIN_ITEM.key) ? (
            <Link href={LOGIN_ITEM.href} className={cn(LINK, "hidden md:inline-flex")}>
              {LOGIN_ITEM.label}
            </Link>
          ) : null}
          <Link href={join.href} className={buttonVariants({ variant: "primary", size: "sm" })}>
            {join.label}
          </Link>
          <Sheet
            side="right"
            title="Menu"
            description="Sections of the site"
            hideDescription
            open={open}
            onOpenChange={setOpen}
            trigger={<IconButton label="Open menu" icon={<Menu />} className="lg:hidden" />}
          >
            <nav aria-label="Main">
              <ul className="flex flex-col gap-1">
                {links.map((item) => (
                  <li key={item.key}>
                    <NavLink
                      item={item}
                      active={active === item.key}
                      className={cn(LINK, "w-full")}
                      onNavigate={() => {
                        setOpen(false);
                      }}
                    />
                  </li>
                ))}
                {enabledKeys.includes(LOGIN_ITEM.key) ? (
                  <li>
                    <NavLink
                      item={LOGIN_ITEM}
                      active={false}
                      className={cn(LINK, "w-full")}
                      onNavigate={() => {
                        setOpen(false);
                      }}
                    />
                  </li>
                ) : null}
              </ul>
            </nav>
            <Button asChild fullWidth className="mt-6">
              <Link
                href={join.href}
                onClick={() => {
                  setOpen(false);
                }}
              >
                {join.label}
              </Link>
            </Button>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
