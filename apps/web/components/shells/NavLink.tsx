"use client";

import { cn } from "@bam/ui/lib/cn";
import Link from "next/link";
import type { ReactNode } from "react";
import type { NavItem } from "@/features/navigation/nav";

export interface NavLinkProps {
  readonly item: NavItem;
  readonly active: boolean;
  readonly className?: string;
  /** Hide the label visually (collapsed sidebar); it stays the accessible name. */
  readonly iconOnly?: boolean;
  readonly children?: ReactNode;
  readonly onNavigate?: () => void;
}

/** One navigation link; the current page gets aria-current="page". */
export function NavLink({
  item,
  active,
  className,
  iconOnly = false,
  children,
  onNavigate,
}: NavLinkProps) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      {...(onNavigate ? { onClick: onNavigate } : {})}
      className={cn("no-underline", className)}
      data-active={active || undefined}
    >
      {Icon ? <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} /> : null}
      <span className={cn(iconOnly && "sr-only")}>{item.label}</span>
      {children}
    </Link>
  );
}
