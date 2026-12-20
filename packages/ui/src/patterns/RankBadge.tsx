import { RANK_KEYS, RANK_NAMES, type RankKey } from "@bam/core";
import { Lock } from "lucide-react";
import { EMBLEM_SHIELD_PATH, EMBLEM_VIEWBOX } from "../brand/emblem-geometry";
import { cn } from "../lib/cn";
import { colorVar } from "./chart-colors";

const SIZE = {
  sm: { px: 32, name: "text-caption", lock: "size-3" },
  md: { px: 56, name: "text-body-sm", lock: "size-4" },
  lg: { px: 96, name: "text-h4", lock: "size-5" },
} as const;

export type RankBadgeState = "earned" | "current" | "locked";

export interface RankBadgeProps {
  readonly rank: RankKey;
  readonly size?: keyof typeof SIZE;
  readonly showName?: boolean;
  /** current: the member's rank now; locked: not reached yet (greyscale, lock, "Locked"). */
  readonly state?: RankBadgeState;
  readonly className?: string;
}

/** How each rank's emblem is built: chevrons rise to three, then stars are added. */
export function rankInsignia(rank: RankKey): { chevrons: number; stars: number; level: number } {
  const level = RANK_KEYS.indexOf(rank);
  return { chevrons: Math.min(level + 1, 3), stars: Math.max(0, level - 2), level };
}

/** Fill strength from Recruit (outline only) to Patriarch. */
const FILL_OPACITY = [0, 0.12, 0.24, 0.36, 0.5, 0.65] as const;

function starPath(cx: number, cy: number, outer: number): string {
  const inner = outer * 0.45;
  return (
    Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 === 0 ? outer : inner;
      const angle = ((-90 + i * 36) * Math.PI) / 180;
      return `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`;
    }).join(" ") + " Z"
  );
}

/**
 * A rank emblem: the academy shield with one to three chevrons, then one to three stars, and
 * a fill and outline that grow from bronze to gold. Six ranks, six distinct emblems.
 */
export function RankBadge({
  rank,
  size = "md",
  showName = true,
  state = "earned",
  className,
}: RankBadgeProps) {
  const { chevrons, stars, level } = rankInsignia(rank);
  const spec = SIZE[size];
  const name = RANK_NAMES[rank];
  const locked = state === "locked";
  const height = Math.round((spec.px * 72) / 64);
  const top = stars > 0 ? 33 : ([36, 31, 27][chevrons - 1] ?? 27);
  const accessibleName = `${name} rank${locked ? ", locked" : state === "current" ? ", your current rank" : ""}`;

  return (
    <div
      className={cn("inline-flex flex-col items-center gap-1.5 text-center", className)}
      data-rank={rank}
      data-state={state}
    >
      <span className="relative inline-block">
        <svg
          role="img"
          aria-label={accessibleName}
          viewBox={EMBLEM_VIEWBOX}
          width={spec.px}
          height={height}
          className={cn("block text-text", locked && "opacity-90 grayscale")}
        >
          <path
            d={EMBLEM_SHIELD_PATH}
            fill={colorVar("accent")}
            fillOpacity={FILL_OPACITY[level] ?? 0}
            stroke={colorVar(
              locked ? "border-input" : level >= 3 ? "accent-text" : "accent-graphic",
            )}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            data-chevrons={chevrons}
          >
            {Array.from({ length: chevrons }, (_, i) => {
              const y = top + i * 9;
              return (
                <path key={i} d={`M20 ${String(y + 7)} L32 ${String(y)} L44 ${String(y + 7)}`} />
              );
            })}
          </g>
          <g fill="currentColor" data-stars={stars}>
            {Array.from({ length: stars }, (_, i) => {
              const cx = 32 + (i - (stars - 1) / 2) * 11;
              return <path key={i} d={starPath(cx, 22, 4.5)} />;
            })}
          </g>
        </svg>
        {locked ? (
          <span className="absolute -right-1 -bottom-1 grid place-items-center rounded-full border border-border bg-surface-raised p-0.5 text-text-muted">
            <Lock aria-hidden="true" className={spec.lock} strokeWidth={2} />
          </span>
        ) : null}
      </span>
      {showName ? (
        <span
          aria-hidden="true"
          className={cn(
            "leading-tight font-semibold",
            spec.name,
            locked ? "text-text-muted" : "text-text",
          )}
        >
          {name}
        </span>
      ) : null}
      {locked ? (
        <span aria-hidden="true" className="text-caption text-text-muted">
          Locked
        </span>
      ) : state === "current" ? (
        <span aria-hidden="true" className="text-caption font-semibold text-accent-text">
          Current rank
        </span>
      ) : null}
    </div>
  );
}
