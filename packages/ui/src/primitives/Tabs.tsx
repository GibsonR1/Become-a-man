"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TabItem {
  readonly value: string;
  readonly label: string;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export interface TabsProps {
  readonly items: readonly TabItem[];
  /** Names the tab list for screen readers. */
  readonly label: string;
  readonly variant?: "underline" | "pill";
  /** Controlled value; connect it to a search param to keep the tab in the URL. */
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly className?: string;
}

const LIST = {
  underline: "flex gap-1 overflow-x-auto border-b border-border",
  pill: "inline-flex max-w-full gap-1 overflow-x-auto rounded-md bg-surface-raised p-1",
} as const;

const TRIGGER = {
  underline:
    "-mb-px inline-flex min-h-11 cursor-pointer items-center border-b-2 border-transparent px-4 font-semibold whitespace-nowrap text-text-muted hover:text-text data-[state=active]:border-accent data-[state=active]:text-text",
  pill: "inline-flex min-h-10 cursor-pointer items-center rounded-sm px-4 font-semibold whitespace-nowrap text-text-muted hover:text-text data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-sm",
} as const;

/** Switches between views. One Tab stop; arrow keys, Home and End move between tabs. */
export function Tabs({ items, label, variant = "underline", className, ...rootProps }: TabsProps) {
  return (
    <TabsPrimitive.Root
      defaultValue={rootProps.defaultValue ?? items[0]?.value}
      {...rootProps}
      className={className}
    >
      <TabsPrimitive.List aria-label={label} className={LIST[variant]}>
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(TRIGGER[variant], "disabled:cursor-not-allowed disabled:opacity-70")}
          >
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Content key={item.value} value={item.value} className="pt-4">
          {item.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
