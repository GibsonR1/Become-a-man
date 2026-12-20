import { LEVEL_NAMES, TIER_NAMES, type LevelKey, type PillarKey, type TierKey } from "@bam/core";
import { Check, Clock, Lock } from "lucide-react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { Badge } from "../primitives/Badge";
import { PillarChip } from "./PillarChip";
import { ProgressRing } from "./ProgressRing";

export type LessonState = "not-started" | "in-progress" | "complete" | "locked";

export interface LessonCardProps {
  readonly href: string;
  /** Position in its level, from 1. */
  readonly number: number;
  readonly title: string;
  readonly durationMinutes: number;
  readonly level: LevelKey;
  readonly pillar: PillarKey;
  readonly state: LessonState;
  /** 0 to 100, shown while in progress. */
  readonly progress?: number;
  /** The tier that unlocks a locked lesson. */
  readonly requiredTier?: TierKey;
  readonly variant?: "row" | "card" | "compact";
  readonly className?: string;
}

const STATE_TEXT: Record<LessonState, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  complete: "Complete",
  locked: "Locked",
};

function StateMark({ state, progress }: { state: LessonState; progress: number }) {
  if (state === "complete") {
    return (
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success text-bg">
        <Check aria-hidden="true" className="size-5" strokeWidth={2.5} />
      </span>
    );
  }
  if (state === "locked") {
    return (
      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface-raised text-text-muted">
        <Lock aria-hidden="true" className="size-5" strokeWidth={2} />
      </span>
    );
  }
  if (state === "in-progress") {
    return (
      <span aria-hidden="true">
        <ProgressRing value={progress} label="Lesson progress" size="sm" />
      </span>
    );
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-border-input" />
  );
}

/**
 * A lesson in a list. The whole card is one link; its state (not started, in progress,
 * complete, locked) is said in words as well as shown.
 */
export function LessonCard({
  href,
  number,
  title,
  durationMinutes,
  level,
  pillar,
  state,
  progress = 0,
  requiredTier = "core",
  variant = "row",
  className,
}: LessonCardProps) {
  const locked = state === "locked";
  const compact = variant === "compact";
  const stateText =
    state === "in-progress" ? `In progress, ${String(Math.round(progress))}%` : STATE_TEXT[state];

  return (
    <AppLink
      href={href}
      className={cn(
        "group flex gap-3 rounded-lg border border-border bg-surface text-text no-underline",
        "transition-colors duration-(--duration-fast) hover:border-border-input hover:bg-surface-raised",
        variant === "card" ? "flex-col p-4 md:p-5" : "items-center",
        variant === "row" && "p-3 md:p-4",
        compact && "p-2.5",
        className,
      )}
    >
      {compact ? null : <StateMark state={state} progress={progress} />}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-caption font-semibold text-text-muted">
          Lesson {number} · {LEVEL_NAMES[level]}
        </span>
        <span className={cn("font-semibold", compact ? "text-body" : "text-h4")}>{title}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {durationMinutes} min
          </span>
          <span className={cn(state === "complete" && "text-success", locked && "text-text-muted")}>
            {stateText}
          </span>
          {locked ? <Badge tone="accent">{TIER_NAMES[requiredTier]}</Badge> : null}
        </span>
      </span>
      {variant === "card" ? <PillarChip pillar={pillar} className="self-start" /> : null}
      {variant === "row" ? <PillarChip pillar={pillar} className="hidden md:inline-flex" /> : null}
    </AppLink>
  );
}
