"use client";

import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { CLOSE_BUTTON, OVERLAY_BACKDROP, OVERLAY_PANEL } from "./overlay-styles";

const SIDE = {
  right:
    "inset-y-0 right-0 h-full w-[min(24rem,100vw)] border-l border-border data-[state=open]:animate-slide-in-right data-[state=closed]:animate-slide-out-right",
  left: "inset-y-0 left-0 h-full w-[min(24rem,100vw)] border-r border-border data-[state=open]:animate-slide-in-left data-[state=closed]:animate-slide-out-left",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg border-t border-border pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[state=open]:animate-slide-in-bottom data-[state=closed]:animate-slide-out-bottom",
} as const;

export interface SheetProps {
  readonly side?: keyof typeof SIDE;
  readonly title: string;
  readonly description: string;
  readonly hideDescription?: boolean;
  readonly trigger?: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly children?: ReactNode;
  readonly className?: string;
}

/** A drawer from the right, left or bottom (the bottom sheet is the mobile menu). Modal, like Dialog. */
export function Sheet({
  side = "right",
  title,
  description,
  hideDescription = false,
  trigger,
  children,
  className,
  ...rootProps
}: SheetProps) {
  return (
    <DialogPrimitive.Root {...rootProps}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
        <DialogPrimitive.Content
          className={cn(
            OVERLAY_PANEL,
            "fixed flex flex-col gap-4 overflow-y-auto p-6 pt-14",
            SIDE[side],
            className,
          )}
        >
          {side === "bottom" ? (
            <span
              aria-hidden="true"
              className="absolute top-3 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-border-input"
            />
          ) : null}
          <div>
            <DialogPrimitive.Title className="font-display text-h3 tracking-[0.02em] uppercase">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description
              className={hideDescription ? "sr-only" : "mt-1 text-text-muted"}
            >
              {description}
            </DialogPrimitive.Description>
          </div>
          {children}
          <DialogPrimitive.Close className={CLOSE_BUTTON} aria-label="Close">
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
