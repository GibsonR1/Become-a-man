"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Spinner } from "./Spinner";

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap",
    "no-underline transition-[background-color,border-color,color,scale] duration-(--duration-fast) ease-standard",
    "active:scale-[0.98] motion-reduce:active:scale-100",
    // Disabled: still focusable and announced; 70% opacity keeps text at 3:1 (DISABLED_OPACITY).
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-70 aria-disabled:active:scale-100",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-accent text-on-accent hover:bg-accent-hover",
        secondary:
          "border-2 border-steel-text bg-transparent text-steel-text hover:bg-surface-raised",
        ghost: "bg-transparent text-text hover:bg-surface-raised",
        destructive: "bg-danger text-bg hover:bg-danger/90",
        link: "h-auto min-h-6 px-0 text-accent-text underline underline-offset-4 hover:no-underline",
      },
      size: {
        sm: "h-9 px-3 text-body-sm [&_svg]:size-4",
        md: "h-11 px-4 text-body [&_svg]:size-5",
        lg: "h-13 px-6 text-body-lg [&_svg]:size-5",
      },
      fullWidth: { true: "w-full", false: "" },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md", fullWidth: false },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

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
