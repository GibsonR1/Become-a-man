import { RANK_NAMES, type RankKey } from "@bam/core";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/Badge";
import { ProgressBar } from "../primitives/ProgressBar";
import { formatNumber } from "./format";

export interface RankThreshold {
  readonly rank: RankKey;
  /** XP needed to reach this rank. */
  readonly xp: number;
}

export interface XPBarProps {
  /** The member's total XP. */
  readonly xp: number;
  /** Every rank's threshold (from the XP rules in @bam/core, Part 08), any order. */
  readonly thresholds: readonly RankThreshold[];
  readonly variant?: "default" | "compact";
  readonly className?: string;
}

/** Share of the gap to the next rank that counts as "close" (within 10%). */
const NEAR_SHARE = 0.1;

export interface XPProgress {
  readonly current: RankThreshold;
  readonly next: RankThreshold | null;
  /** 0 to 100 through the current rank. */
  readonly percent: number;
  readonly near: boolean;
}

/** Where `xp` sits between the current rank's threshold and the next one. */
export function xpProgress(xp: number, thresholds: readonly RankThreshold[]): XPProgress {
  const sorted = [...thresholds].sort((a, b) => a.xp - b.xp);
  const first = sorted[0];
  if (!first) throw new RangeError("XPBar needs at least one rank threshold");
  const total = Math.max(0, xp);
  let current = first;
  let next: RankThreshold | null = null;
  for (const step of sorted) {
    if (total >= step.xp) current = step;
    else {
      next = step;
      break;
    }
  }
  if (!next) return { current, next: null, percent: 100, near: false };
  const span = next.xp - current.xp;
  const into = total - current.xp;
  return {
    current,
    next,
    percent: Math.min(100, Math.max(0, (into / span) * 100)),
    near: next.xp - total <= span * NEAR_SHARE,
  };
}

/**
 * XP toward the next rank: "1,240 / 1,500 XP to Warrior". Within 10% of the next rank it is
 * outlined and says "Almost there" (compact puts those words in the value text instead).
 */
export function XPBar({ xp, thresholds, variant = "default", className }: XPBarProps) {
  const { current, next, percent, near } = xpProgress(xp, thresholds);
  const compact = variant === "compact";
  const total = Math.max(0, xp);
  const base = next
    ? `${formatNumber(total)} / ${formatNumber(next.xp)} XP to ${RANK_NAMES[next.rank]}`
    : `${formatNumber(total)} XP · top rank reached`;
  const text = near && compact ? `${base} · almost there` : base;

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        near && "rounded-md border border-accent-graphic",
        near && (compact ? "p-2" : "p-3"),
        className,
      )}
      data-near={near || undefined}
    >
      <ProgressBar label={`${RANK_NAMES[current.rank]} rank`} value={percent} valueText={text} />
      {near && next && !compact ? (
        <p className="flex flex-wrap items-center gap-2 text-body-sm text-text">
          <Badge tone="accent">Almost there</Badge>
          {formatNumber(next.xp - total)} XP to {RANK_NAMES[next.rank]} rank.
        </p>
      ) : null}
    </div>
  );
}
