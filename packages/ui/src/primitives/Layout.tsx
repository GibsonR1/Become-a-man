import type { ComponentProps, ElementType } from "react";
import { cn } from "../lib/cn";

const CONTAINER = {
  content: "max-w-[75rem]",
  app: "max-w-[90rem]",
} as const;

export interface ContainerProps extends ComponentProps<"div"> {
  /** content: 1200 px (pages); app: 1440 px (the academy shell). */
  readonly width?: keyof typeof CONTAINER;
  readonly as?: ElementType;
}

/** Centres content with the page gutters: 16 px, 24 px from 768 px, 32 px from 1280 px. */
export function Container({
  width = "content",
  as: Component = "div",
  className,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn("mx-auto w-full px-4 md:px-6 xl:px-8", CONTAINER[width], className)}
      {...props}
    />
  );
}

// Gap steps from the 4 px spacing scale (docs/BUILD_PLAN.md §6.3). Full class names for Tailwind.
const GAP = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
  16: "gap-16",
} as const;

export type GapStep = keyof typeof GAP;

export interface StackProps extends ComponentProps<"div"> {
  readonly gap?: GapStep;
  readonly direction?: "column" | "row";
  readonly as?: ElementType;
}

/** Puts children in a column (or row) with a token gap. */
export function Stack({
  gap = 4,
  direction = "column",
  as: Component = "div",
  className,
  ...props
}: StackProps) {
  return (
    <Component
      className={cn(
        "flex",
        direction === "column" ? "flex-col" : "flex-row flex-wrap items-center",
        GAP[gap],
        className,
      )}
      {...props}
    />
  );
}

const COLS = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
} as const;

export interface GridProps extends ComponentProps<"div"> {
  /** Columns at the widest size; smaller screens step down (mobile first). */
  readonly cols?: keyof typeof COLS;
  readonly gap?: GapStep;
  readonly as?: ElementType;
}

/** A responsive grid: one column on phones, up to `cols` on wide screens. */
export function Grid({ cols = 3, gap = 4, as: Component = "div", className, ...props }: GridProps) {
  return <Component className={cn("grid", COLS[cols], GAP[gap], className)} {...props} />;
}
