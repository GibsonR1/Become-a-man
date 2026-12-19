import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "steel";
export type BadgeAppearance = "solid" | "soft";

// Every pair is 4.5:1 or more in both themes (docs/BUILD_PLAN.md §6.1).
const TONE: Record<BadgeAppearance, Record<BadgeTone, string>> = {
  solid: {
    neutral: "bg-text text-bg",
    accent: "bg-accent text-on-accent",
    success: "bg-success text-bg",
    warning: "bg-warning text-bg",
    danger: "bg-danger text-bg",
    steel: "bg-steel text-bg",
  },
  soft: {
    neutral: "border border-border bg-surface-raised text-text-muted",
    accent: "border border-border bg-surface-raised text-accent-text",
    success: "border border-border bg-surface-raised text-success",
    warning: "border border-border bg-surface-raised text-warning",
    danger: "border border-border bg-surface-raised text-danger",
    steel: "border border-border bg-surface-raised text-steel-text",
  },
};

export interface BadgeProps extends ComponentProps<"span"> {
  readonly tone?: BadgeTone;
  readonly appearance?: BadgeAppearance;
}

/** A small status label. Never the only signal: pair status colours with words. */
export function Badge({ tone = "neutral", appearance = "soft", className, ...props }: BadgeProps) {
  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-caption font-semibold",
        TONE[appearance][tone],
        className,
      )}
      {...props}
    />
  );
}
