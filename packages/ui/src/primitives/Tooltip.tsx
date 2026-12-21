"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TooltipProps {
  /** Supplementary text. Never the only place essential information appears. */
  readonly content: ReactNode;
  readonly side?: "top" | "right" | "bottom" | "left";
  /** The trigger: one focusable element. */
  readonly children: ReactElement;
  readonly className?: string;
}

/** Shows a short label on hover and on keyboard focus. Esc closes it. */
export function Tooltip({ content, side = "top", children, className }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={300} skipDelayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              "z-(--z-toast) max-w-64 rounded-sm border border-border bg-surface-raised px-2 py-1 text-body-sm text-text shadow-popover",
              className,
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
