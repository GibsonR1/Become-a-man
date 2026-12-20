import { Lock, type LucideIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/Badge";
import { formatLongDate } from "./format";

export interface BadgeMedalProps {
  readonly title: string;
  readonly icon: LucideIcon;
  /** ISO date it was earned. Without it, the badge is locked. */
  readonly earnedAt?: string;
  /** What it takes, shown while locked, for example "Check in 30 days in a row". */
  readonly requirement?: string;
  /** Just earned: a glowing ring (still with reduced motion) and the word "New". */
  readonly isNew?: boolean;
  readonly className?: string;
}

/** A milestone badge: earned with its date, or locked with what it takes. */
export function BadgeMedal({
  title,
  icon: Icon,
  earnedAt,
  requirement,
  isNew = false,
  className,
}: BadgeMedalProps) {
  const earned = earnedAt !== undefined;
  const glowing = earned && isNew;

  return (
    <div
      className={cn("flex w-36 flex-col items-center gap-2 text-center", className)}
      data-earned={earned}
    >
      <span className="relative grid size-16 place-items-center">
        {glowing ? (
          <span
            aria-hidden="true"
            data-testid="badge-glow"
            className="absolute -inset-1 rounded-full border-2 border-accent-graphic motion-safe:animate-badge-glow motion-reduce:animate-none"
          />
        ) : null}
        <span
          className={cn(
            "grid size-16 place-items-center rounded-full border-2",
            earned
              ? "border-accent-graphic bg-surface-raised text-accent-text"
              : "border-dashed border-border-input bg-surface text-text-muted",
          )}
        >
          <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
        </span>
        {earned ? null : (
          <span className="absolute -right-0.5 -bottom-0.5 grid place-items-center rounded-full border border-border bg-surface-raised p-1 text-text-muted">
            <Lock aria-hidden="true" className="size-3.5" strokeWidth={2} />
          </span>
        )}
      </span>
      <span className={cn("leading-tight font-semibold", earned ? "text-text" : "text-text-muted")}>
        {title}
      </span>
      {earned ? (
        <span className="text-body-sm text-text-muted">Earned {formatLongDate(earnedAt)}</span>
      ) : (
        <span className="text-body-sm text-text-muted">
          Locked{requirement ? <span className="block">{requirement}</span> : null}
        </span>
      )}
      {glowing ? <Badge tone="accent">New</Badge> : null}
    </div>
  );
}
