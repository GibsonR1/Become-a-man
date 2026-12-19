import { cn } from "../lib/cn";
import { EMBLEM_SHIELD_PATH, EMBLEM_STROKE_WIDTH, EMBLEM_VIEWBOX } from "./emblem-geometry";

export interface EmblemProps {
  /** Pixel size of the emblem's width; height follows the shield's proportions. */
  readonly size?: number;
  /**
   * Accessible name. Omit it when the emblem sits next to visible text that already names
   * the brand (it is then decorative and hidden from screen readers).
   */
  readonly title?: string;
  readonly className?: string;
}

/**
 * The Become-A-Man shield: a bronze outline around the "BAM" monogram. Below 24 px only the
 * "B" is drawn so the mark stays legible (favicon sizes). The letters use currentColor.
 */
export function Emblem({ size = 32, title, className }: EmblemProps) {
  const compact = size < 24;
  const height = Math.round((size * 72) / 64);
  return (
    <svg
      viewBox={EMBLEM_VIEWBOX}
      width={size}
      height={height}
      className={cn("shrink-0", className)}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      {title ? <title>{title}</title> : null}
      <path
        d={EMBLEM_SHIELD_PATH}
        className="fill-none stroke-accent"
        strokeWidth={EMBLEM_STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <text
        x="32"
        y={compact ? 47 : 44}
        textAnchor="middle"
        className="fill-current font-display"
        fontSize={compact ? 30 : 19}
        fontWeight={600}
        letterSpacing={compact ? 0 : 0.5}
      >
        {compact ? "B" : "BAM"}
      </text>
    </svg>
  );
}
