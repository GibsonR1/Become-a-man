import { TIER_NAMES, type PillarKey, type TierKey } from "@bam/core";
import { Lock } from "lucide-react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { Badge } from "../primitives/Badge";
import { ProgressBar } from "../primitives/ProgressBar";
import { PillarChip } from "./PillarChip";

export interface TrackCardProps {
  readonly href: string;
  readonly title: string;
  readonly description?: string;
  readonly pillar: PillarKey;
  readonly lessonCount: number;
  readonly completedCount?: number;
  /** A free preview: the Foundation level is open to Free members. */
  readonly free?: boolean;
  /** Set when the member's tier does not include this track. */
  readonly lockedTier?: TierKey;
  readonly variant?: "default" | "compact";
  readonly className?: string;
}

/** A track summary with progress. One link target; locked and free previews say so. */
export function TrackCard({
  href,
  title,
  description,
  pillar,
  lessonCount,
  completedCount = 0,
  free = false,
  lockedTier,
  variant = "default",
  className,
}: TrackCardProps) {
  const compact = variant === "compact";
  return (
    <AppLink
      href={href}
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-surface text-text no-underline",
        "transition-colors duration-(--duration-fast) hover:border-border-input hover:bg-surface-raised",
        compact ? "p-3" : "p-4 md:p-5",
        className,
      )}
    >
      <span className="flex flex-wrap items-center gap-2">
        <PillarChip pillar={pillar} />
        {free ? <Badge tone="success">Free</Badge> : null}
        {lockedTier ? (
          <Badge tone="accent">
            <Lock aria-hidden="true" className="size-3" strokeWidth={2.5} />
            {TIER_NAMES[lockedTier]}
          </Badge>
        ) : null}
      </span>
      <span className={cn("font-semibold", compact ? "text-body" : "text-h4")}>{title}</span>
      {description && !compact ? (
        <span className="text-body-sm text-text-muted">{description}</span>
      ) : null}
      {lockedTier ? (
        <span className="text-body-sm text-text-muted">
          Locked · {TIER_NAMES[lockedTier]} unlocks all {lessonCount} lessons
        </span>
      ) : (
        <ProgressBar
          label={`${String(completedCount)} of ${String(lessonCount)} lessons`}
          value={completedCount}
          max={Math.max(1, lessonCount)}
          valueText={
            completedCount >= lessonCount
              ? "Complete"
              : `${String(Math.round((completedCount / Math.max(1, lessonCount)) * 100))}%`
          }
        />
      )}
    </AppLink>
  );
}
