import { Check, Pause } from "lucide-react";
import { cn } from "../lib/cn";

export interface TimerDisplayProps {
  /** Seconds left. */
  readonly seconds: number;
  /** The timer's full length in seconds, for the halfway announcement. */
  readonly total: number;
  readonly running: boolean;
  /** What is being timed, for example "Focus block". */
  readonly label: string;
  readonly variant?: "large" | "compact";
  readonly className?: string;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const mm = String(minutes).padStart(hours > 0 ? 2 : 1, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${String(hours)}:${mm}:${ss}` : `${mm}:${ss}`;
}

function minutesText(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return minutes === 1 ? "1 minute" : `${String(minutes)} minutes`;
}

export type TimerPhase = "ready" | "started" | "halfway" | "done";

/** Which announcement applies. It changes only at start, halfway and done. */
export function timerPhase(seconds: number, total: number, running: boolean): TimerPhase {
  if (seconds <= 0) return "done";
  if (seconds <= total / 2) return "halfway";
  return running || seconds < total ? "started" : "ready";
}

/**
 * A countdown readout. The live region speaks only at the start, at halfway and at done,
 * never every second. Paused and done are shown with an icon and a word.
 */
export function TimerDisplay({
  seconds,
  total,
  running,
  label,
  variant = "large",
  className,
}: TimerDisplayProps) {
  const phase = timerPhase(seconds, total, running);
  const large = variant === "large";
  const paused = !running && phase !== "done" && phase !== "ready";
  const announcement = {
    ready: "",
    started: `${label} started: ${minutesText(total)}.`,
    halfway: `Halfway. ${label} is half done.`,
    done: `Time. ${label} is done.`,
  }[phase];

  return (
    <div
      className={cn(
        "flex flex-col",
        large ? "items-center gap-2" : "items-start gap-0.5",
        className,
      )}
      data-phase={phase}
    >
      <span className={cn("text-text-muted", large ? "text-body" : "text-body-sm")}>{label}</span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          large ? "font-display text-display-2xl leading-none" : "text-h3",
          phase === "done" ? "text-success" : "text-text",
          paused && "text-text-muted",
        )}
        role="timer"
        aria-label={`${label}: ${formatClock(seconds)} left`}
      >
        {formatClock(seconds)}
      </span>
      {phase === "done" ? (
        <span className="inline-flex items-center gap-1 text-body-sm font-semibold text-success">
          <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
          Done
        </span>
      ) : paused ? (
        <span className="inline-flex items-center gap-1 text-body-sm font-semibold text-text-muted">
          <Pause aria-hidden="true" className="size-4" strokeWidth={2.5} />
          Paused
        </span>
      ) : null}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
