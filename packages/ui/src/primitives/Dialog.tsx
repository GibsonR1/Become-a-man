"use client";

import { X } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive, Dialog as DialogPrimitive } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { buttonVariants } from "./button-variants";
import { CLOSE_BUTTON, OVERLAY_BACKDROP, OVERLAY_PANEL } from "./overlay-styles";

// Below 768 px the dialog sits full width at the bottom; from 768 px it is centred.
const PANEL_POSITION = cn(
  "fixed inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-lg p-6 pt-14",
  "md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg md:pt-6",
  "data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
);

interface DialogBaseProps {
  /** Required: names the dialog for screen readers. */
  readonly title: string;
  /** Required: describes the dialog. Use hideDescription to keep it for screen readers only. */
  readonly description: string;
  readonly hideDescription?: boolean;
  /** The element that opens the dialog (usually a Button). Omit when controlling `open`. */
  readonly trigger?: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly className?: string;
}

export interface DialogProps extends DialogBaseProps {
  readonly children?: ReactNode;
  /** Actions at the bottom, for example Save and Cancel. */
  readonly footer?: ReactNode;
}

/**
 * A modal dialog. Focus moves inside and stays there, Esc closes it, and focus returns to
 * whatever opened it.
 */
export function Dialog({
  title,
  description,
  hideDescription = false,
  trigger,
  children,
  footer,
  className,
  ...rootProps
}: DialogProps) {
  return (
    <DialogPrimitive.Root {...rootProps}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
        <DialogPrimitive.Content className={cn(OVERLAY_PANEL, PANEL_POSITION, className)}>
          <DialogPrimitive.Title className="pr-12 font-display text-h3 tracking-[0.02em] uppercase">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description
            className={hideDescription ? "sr-only" : "mt-2 text-text-muted"}
          >
            {description}
          </DialogPrimitive.Description>
          {children ? <div className="mt-4">{children}</div> : null}
          {footer ? (
            <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:justify-end">
              {footer}
            </div>
          ) : null}
          {/* Last in the DOM so opening focuses the content first; shown top right. */}
          <DialogPrimitive.Close className={CLOSE_BUTTON} aria-label="Close">
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface ConfirmDialogProps extends DialogBaseProps {
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly onConfirm: () => void;
  /** Styles the confirm button as destructive (delete, leave, cancel subscription). */
  readonly destructive?: boolean;
}

/**
 * The alert variant: asks the member to confirm (usually something destructive).
 * Cancel has focus first, and clicking outside does not close it.
 */
export function ConfirmDialog({
  title,
  description,
  hideDescription = false,
  trigger,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  destructive = true,
  className,
  ...rootProps
}: ConfirmDialogProps) {
  return (
    <AlertDialogPrimitive.Root {...rootProps}>
      {trigger ? (
        <AlertDialogPrimitive.Trigger asChild>{trigger}</AlertDialogPrimitive.Trigger>
      ) : null}
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
        <AlertDialogPrimitive.Content
          className={cn(OVERLAY_PANEL, PANEL_POSITION, "pt-6", className)}
        >
          <AlertDialogPrimitive.Title className="font-display text-h3 tracking-[0.02em] uppercase">
            {title}
          </AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description
            className={hideDescription ? "sr-only" : "mt-2 text-text-muted"}
          >
            {description}
          </AlertDialogPrimitive.Description>
          <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:justify-end">
            <AlertDialogPrimitive.Cancel asChild>
              <Button variant="secondary">{cancelLabel}</Button>
            </AlertDialogPrimitive.Cancel>
            <AlertDialogPrimitive.Action
              className={buttonVariants({ variant: destructive ? "destructive" : "primary" })}
              onClick={onConfirm}
            >
              {confirmLabel}
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
