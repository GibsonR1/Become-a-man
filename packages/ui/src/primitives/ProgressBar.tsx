"use client";

import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

const TONE = {
  accent: "bg-accent-graphic",
  steel: "bg-steel",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
} as const;

export interface ProgressBarProps {
  /** Omit (or pass null) for an indeterminate bar. */
  readonly value?: number | null;
  readonly max?: number;
  /** Visible label, also the accessible name. */
  readonly label: string;
  /** Visible and spoken value, for example "3 of 5 lessons". Defaults to a percentage. */
  readonly valueText?: string;
  readonly tone?: keyof typeof TONE;
  readonly className?: string;
}

/** Linear progress with a label. Indeterminate when there is no value. */
export function ProgressBar({
  value = null,
  max = 100,
  label,
  valueText,
  tone = "accent",
  className,
}: ProgressBarProps) {
  const determinate = value !== null;
  const percent = determinate ? Math.round((Math.min(Math.max(value, 0), max) / max) * 100) : 0;
  const text = determinate ? (valueText ?? `${String(percent)}%`) : "Loading…";
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {/* In narrow places (a sidebar card) the value wraps under the label rather than squeezing it. */}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 text-body-sm">
        <span className="font-semibold text-text">{label}</span>
        <span className="text-text-muted numeric" aria-hidden="true">
          {text}
        </span>
      </div>
      <ProgressPrimitive.Root
        aria-label={label}
        value={determinate ? value : null}
        max={max}
        getValueLabel={() => text}
        className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-raised"
      >
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full rounded-full transition-[width] duration-(--duration-slow) ease-standard",
            TONE[tone],
            !determinate && "w-2/5 animate-progress-indeterminate motion-reduce:animate-none",
          )}
          style={determinate ? { width: `${String(percent)}%` } : undefined}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}
