"use client";

import { usePathname } from "next/navigation";
import { activeNavKey, type NavItem } from "./nav";

/** The key of the navigation item for this page, for `aria-current="page"`. */
export function useActiveNav(items: readonly NavItem[]): string | null {
  return activeNavKey(usePathname(), items);
}
