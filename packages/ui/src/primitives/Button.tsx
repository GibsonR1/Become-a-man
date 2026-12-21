"use client";

import { Slot } from "radix-ui";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { buttonVariants, type ButtonSize, type ButtonVariant } from "./button-variants";
import { Spinner } from "./Spinner";

export interface ButtonProps extends Omit<ComponentProps<"button">, "disabled"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  /** Shows a spinner, sets aria-busy, keeps the button's width and ignores clicks. */
  readonly loading?: boolean;
  /** Disabled buttons stay focusable (aria-disabled) so screen-reader users can find them. */
  readonly disabled?: boolean;
  readonly leftIcon?: ReactNode;
  readonly rightIcon?: ReactNode;
  /** Render the child element (for example a link) with button styles. Ignores loading and icons. */
  readonly asChild?: boolean;
}

/** The main action control. One primary button per screen. */
export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  asChild = false,
  className,
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className);

  if (asChild) {
    return (
      <Slot.Root className={classes} aria-disabled={disabled || undefined} {...props}>
        {children}
      </Slot.Root>
    );
  }

  const blocked = disabled || loading;
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (blocked) {
      // Also stops a blocked submit button from submitting its form.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      onClick={handleClick}
      className={classes}
      {...props}
    >
      {/* While loading the content stays (invisible but still the accessible name), so the width holds. */}
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
        {leftIcon ? (
          <span aria-hidden="true" className="inline-flex">
            {leftIcon}
          </span>
        ) : null}
        {children}
        {rightIcon ? (
          <span aria-hidden="true" className="inline-flex">
            {rightIcon}
          </span>
        ) : null}
      </span>
      {loading ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner size={size === "sm" ? "sm" : "md"} label={null} />
        </span>
      ) : null}
    </button>
  );
}
