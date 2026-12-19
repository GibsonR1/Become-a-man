import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

const VARIANT = {
  flat: "bg-surface",
  raised: "bg-surface shadow-md dark:border dark:border-border",
  outlined: "border border-border bg-transparent",
  interactive:
    "border border-border bg-surface text-text no-underline transition-colors duration-(--duration-fast) hover:border-border-input hover:bg-surface-raised",
} as const;

const PADDING = { none: "p-0", sm: "p-3", md: "p-4 md:p-6" } as const;

export interface CardProps extends ComponentProps<"div"> {
  readonly variant?: keyof typeof VARIANT;
  readonly padding?: keyof typeof PADDING;
  /** For interactive cards: marks the chosen card (also announced if the child is a link or button). */
  readonly selected?: boolean;
  /** Render the child (a link or button) as the card, so the whole card is one control. */
  readonly asChild?: boolean;
}

/** A surface for grouped content. Interactive cards are a single link or button. */
export function Card({
  variant = "flat",
  padding = "md",
  selected = false,
  asChild = false,
  className,
  ...props
}: CardProps) {
  const Component = asChild ? Slot.Root : "div";
  return (
    <Component
      data-selected={selected || undefined}
      className={cn(
        "block rounded-lg",
        VARIANT[variant],
        PADDING[padding],
        selected && "border-2 border-accent",
        className,
      )}
      {...props}
    />
  );
}
