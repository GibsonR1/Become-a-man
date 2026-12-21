import { Flame, FlameKindling, TriangleAlert } from "lucide-react";
import { cn } from "../lib/cn";
import { formatNumber } from "./format";

export type StreakState = "active" | "at-risk" | "broken";

export interface StreakFlameProps {
  /** Days in a row, including today if logged. */
  readonly current: number;
  readonly best: number;
  /** Not logged yet today, so the streak ends at midnight unless he logs. */
  readonly atRisk?: boolean;
  /** What the streak counts, for example "Check-in streak". */
  readonly label?: string;
  readonly size?: "sm" | "md";
  readonly className?: string;
}

export function streakState(current: number, atRisk: boolean): StreakState {
  if (current <= 0) return "broken";
  return atRisk ? "at-risk" : "active";
}

const STATE = {
  active: { icon: Flame, tone: "text-accent-text", message: null },
  "at-risk": {
    icon: TriangleAlert,
    tone: "text-warning",
    message: "Log today to keep your streak",
  },
  broken: { icon: FlameKindling, tone: "text-text-muted", message: "Start a new streak today" },
} as const;

function days(count: number): string {
  return `${formatNumber(count)} ${count === 1 ? "day" : "days"}`;
}

/** A streak count with its best. Each state has its own icon and words, not just a colour. */
export function StreakFlame({
  current,
  best,
  atRisk = false,
  label = "Streak",
  size = "md",
  className,
}: StreakFlameProps) {
  const state = streakState(current, atRisk);
  const { icon: Icon, tone, message } = STATE[state];
  const small = size === "sm";

  return (
    <div className={cn("flex items-start gap-3", className)} data-state={state}>
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full border border-border bg-surface-raised",
          small ? "size-9" : "size-12",
          tone,
        )}
      >
        <Icon aria-hidden="true" className={small ? "size-5" : "size-6"} strokeWidth={1.75} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-body-sm text-text-muted">{label}</span>
        <span className={cn("font-semibold text-text numeric", small ? "text-body" : "text-h3")}>
          {days(Math.max(0, current))}
        </span>
        <span className="text-body-sm text-text-muted">Best: {days(Math.max(0, best))}</span>
        {message ? (
          <span className={cn("mt-1 text-body-sm font-semibold", tone)}>{message}</span>
        ) : null}
      </div>
    </div>
  );
}
