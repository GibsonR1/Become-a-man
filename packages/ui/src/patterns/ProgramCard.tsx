import { TIER_NAMES, type TierKey } from "@bam/core";
import { CalendarDays, Lock } from "lucide-react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { Badge } from "../primitives/Badge";
import { ProgressBar } from "../primitives/ProgressBar";

export interface ProgramCardProps {
  readonly href: string;
  readonly title: string;
  readonly description: string;
  readonly days: number;
  /** The member's current day when enrolled, from 1. */
  readonly enrolledDay?: number;
  readonly lockedTier?: TierKey;
  readonly className?: string;
}

/** A program summary. Enrolled shows "Day 3 of 7"; locked names the tier. One link target. */
export function ProgramCard({
  href,
  title,
  description,
  days,
  enrolledDay,
  lockedTier,
  className,
}: ProgramCardProps) {
  const enrolled = enrolledDay !== undefined && !lockedTier;
  return (
    <AppLink
      href={href}
      className={cn(
        "flex flex-col gap-3 rounded-lg border bg-surface p-4 text-text no-underline md:p-5",
        "transition-colors duration-(--duration-fast) hover:bg-surface-raised",
        enrolled ? "border-accent-graphic" : "border-border hover:border-border-input",
        className,
      )}
    >
      <span className="flex flex-wrap items-center gap-2 text-body-sm text-text-muted">
        <span className="inline-flex items-center gap-1">
          <CalendarDays aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {days} days
        </span>
        {enrolled ? (
          <Badge tone="accent" appearance="soft">
            Enrolled
          </Badge>
        ) : null}
        {lockedTier ? (
          <Badge tone="accent">
            <Lock aria-hidden="true" className="size-3" strokeWidth={2.5} />
            {TIER_NAMES[lockedTier]}
          </Badge>
        ) : null}
      </span>
      <span className="text-h4 font-semibold">{title}</span>
      <span className="text-body-sm text-text-muted">{description}</span>
      {enrolled ? (
        <ProgressBar
          label={`Day ${String(enrolledDay)} of ${String(days)}`}
          value={enrolledDay}
          max={days}
          valueText={`${String(Math.round((enrolledDay / days) * 100))}%`}
        />
      ) : lockedTier ? (
        <span className="text-body-sm text-text-muted">
          Locked · {TIER_NAMES[lockedTier]} unlocks this program
        </span>
      ) : null}
    </AppLink>
  );
}
