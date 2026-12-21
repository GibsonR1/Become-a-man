"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useId, type KeyboardEvent, type Ref } from "react";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { cn } from "../lib/cn";
import { Spinner } from "../primitives/Spinner";
import { Tooltip } from "../primitives/Tooltip";
import { motion as motionTokens } from "../tokens/tokens";

export interface HabitTickProps {
  readonly habit: string;
  /** The day in words, for example "Monday 14 December". */
  readonly dayLabel: string;
  readonly done: boolean;
  readonly onToggle: (done: boolean) => void;
  /** Why it can't be ticked (for example a future day). Stays focusable and explains. */
  readonly disabledReason?: string;
  readonly saving?: boolean;
  /** md is 44 px (default); sm is 32 px for dense month grids. */
  readonly size?: "sm" | "md";
  readonly tabIndex?: number;
  readonly ref?: Ref<HTMLButtonElement>;
  readonly onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  readonly onFocus?: () => void;
  readonly className?: string;
}

const SPRING = { type: "spring", ...motionTokens.spring } as const;

/** One-tap habit check: a toggle button with aria-pressed and a spring when ticked. */
export function HabitTick({
  habit,
  dayLabel,
  done,
  onToggle,
  disabledReason,
  saving = false,
  size = "md",
  tabIndex,
  ref,
  onKeyDown,
  onFocus,
  className,
}: HabitTickProps) {
  const reduced = useReducedMotion();
  const reasonId = useId();
  const disabled = disabledReason !== undefined;
  const button = (
    <button
      ref={ref}
      type="button"
      aria-pressed={done}
      aria-label={`Mark '${habit}' done for ${dayLabel}`}
      aria-disabled={disabled || undefined}
      aria-busy={saving || undefined}
      aria-describedby={disabled ? reasonId : undefined}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onClick={() => {
        if (disabled || saving) return;
        onToggle(!done);
      }}
      className={cn(
        "relative inline-grid shrink-0 cursor-pointer place-items-center rounded-md border-2",
        "transition-[background-color,border-color] duration-(--duration-fast) ease-standard",
        size === "md" ? "size-11" : "size-8",
        done
          ? "border-accent-graphic bg-accent-graphic text-bg"
          : "border-border-input bg-transparent text-text-muted hover:bg-surface-raised",
        disabled && "cursor-not-allowed border-dashed opacity-70 hover:bg-transparent",
        className,
      )}
    >
      {saving ? (
        <Spinner size="sm" label={null} />
      ) : done ? (
        <motion.span
          key="done"
          className="grid place-items-center"
          initial={reduced ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING}
          data-testid="habit-check"
        >
          <Check
            aria-hidden="true"
            className={size === "md" ? "size-6" : "size-4"}
            strokeWidth={3}
          />
        </motion.span>
      ) : null}
      {disabled ? (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      ) : null}
    </button>
  );
  return disabled ? <Tooltip content={disabledReason}>{button}</Tooltip> : button;
}
