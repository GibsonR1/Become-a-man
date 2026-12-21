"use client";

import type { PillarKey } from "@bam/core";
import { Clock, Target, Undo2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";
import { motion as motionTokens } from "../tokens/tokens";
import { PillarChip } from "./PillarChip";

export interface Mission {
  readonly title: string;
  readonly pillar: PillarKey;
  /** Where it came from, for example "From lesson: The first hour". */
  readonly source?: string;
  readonly xp?: number;
}

export type MissionStatus = "pending" | "done" | "skipped" | "overdue";

export interface MissionCardProps {
  /** Null when there is no mission (the list-level empty state is Part 17's). */
  readonly mission: Mission | null;
  readonly status: MissionStatus;
  /** Called on Done. The parent shows the "+30 XP" toast and saves. */
  readonly onDone: () => void;
  readonly onSkip: () => void;
  readonly onUndo?: () => void;
  readonly variant?: "default" | "compact";
  readonly className?: string;
}

const SPRING = { type: "spring", ...motionTokens.spring } as const;

function DoneCheck({ animate }: { animate: boolean }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success text-bg">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" data-testid="mission-check">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={SPRING}
        />
      </svg>
    </span>
  );
}

/**
 * A mission with Done and Skip. Done draws a check with a spring and strikes the title
 * through; skipped is muted with Undo. Status changes are announced, and focus moves to
 * Undo so keyboard users never lose their place.
 */
export function MissionCard({
  mission,
  status,
  onDone,
  onSkip,
  onUndo,
  variant = "default",
  className,
}: MissionCardProps) {
  const reduced = useReducedMotion();
  const undo = useRef<HTMLButtonElement>(null);
  const previous = useRef(status);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const was = previous.current;
    previous.current = status;
    const settled = status === "done" || status === "skipped";
    const focusInside = card.current?.contains(document.activeElement) ?? false;
    if (settled && was !== status && (focusInside || document.activeElement === document.body)) {
      undo.current?.focus();
    }
  }, [status]);

  if (!mission) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-lg border border-dashed border-border-input p-4 text-text-muted",
          className,
        )}
      >
        <Target aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.75} />
        <p className="text-body-sm">No mission yet. Finish a lesson and its mission lands here.</p>
      </div>
    );
  }

  const done = status === "done";
  const skipped = status === "skipped";
  const compact = variant === "compact";
  const announcement = done
    ? `Mission done${mission.xp ? `. Plus ${String(mission.xp)} XP` : ""}.`
    : skipped
      ? "Mission skipped."
      : "";

  return (
    <div
      ref={card}
      data-status={status}
      className={cn(
        "flex gap-3 rounded-lg border bg-surface",
        compact ? "items-center p-3" : "flex-col p-4 md:flex-row md:items-center md:p-5",
        status === "overdue" ? "border-warning" : "border-border",
        skipped && "bg-transparent",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {done ? (
          <DoneCheck animate={!reduced} />
        ) : (
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full border-2",
              skipped ? "border-border text-text-muted" : "border-border-input text-text-muted",
            )}
          >
            <Target aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <p
            className={cn(
              "font-semibold",
              compact ? "text-body" : "text-h4",
              done && "text-text-muted line-through decoration-2",
              skipped && "text-text-muted",
            )}
          >
            {mission.title}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-body-sm text-text-muted">
            {compact ? null : <PillarChip pillar={mission.pillar} />}
            {mission.source ? <span>{mission.source}</span> : null}
            {status === "overdue" ? (
              <span className="inline-flex items-center gap-1 font-semibold text-warning">
                <Clock aria-hidden="true" className="size-4" strokeWidth={2} />
                Overdue
              </span>
            ) : null}
            {done ? (
              <span className="font-semibold text-success">
                Done{mission.xp ? ` · +${String(mission.xp)} XP` : ""}
              </span>
            ) : null}
            {skipped ? <span className="font-semibold">Skipped</span> : null}
          </div>
        </div>
      </div>
      <div className={cn("flex shrink-0 gap-2", !compact && "md:justify-end")}>
        {done || skipped ? (
          onUndo ? (
            <Button
              ref={undo}
              variant="ghost"
              size="sm"
              leftIcon={<Undo2 aria-hidden="true" />}
              onClick={onUndo}
              aria-label={`Undo: ${mission.title}`}
            >
              Undo
            </Button>
          ) : null
        ) : (
          <>
            <Button
              size={compact ? "sm" : "md"}
              onClick={onDone}
              aria-label={`Done: ${mission.title}`}
            >
              Done
            </Button>
            <Button
              variant="ghost"
              size={compact ? "sm" : "md"}
              onClick={onSkip}
              aria-label={`Skip: ${mission.title}`}
            >
              Skip
            </Button>
          </>
        )}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
