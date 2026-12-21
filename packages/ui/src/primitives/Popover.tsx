"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface PopoverProps {
  readonly trigger: ReactElement;
  readonly children: ReactNode;
  /** Names the panel for screen readers. */
  readonly label: string;
  readonly side?: "top" | "right" | "bottom" | "left";
  readonly align?: "start" | "center" | "end";
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly className?: string;
}

/** A small floating panel next to its trigger. Non-modal; Esc or a click outside closes it. */
export function Popover({
  trigger,
  children,
  label,
  side = "bottom",
  align = "center",
  className,
  ...rootProps
}: PopoverProps) {
  return (
    <PopoverPrimitive.Root {...rootProps}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={label}
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            "z-(--z-dropdown) w-72 max-w-[calc(100vw-1rem)] rounded-md border border-border bg-surface-raised p-4 text-text shadow-popover",
            "data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in",
            className,
          )}
        >
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
