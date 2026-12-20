import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { colorVar } from "./chart-colors";

const SIZE = {
  sm: { px: 40, stroke: 4, icon: "size-4", text: "text-caption" },
  md: { px: 64, stroke: 6, icon: "size-6", text: "text-body-sm" },
  lg: { px: 96, stroke: 8, icon: "size-8", text: "text-h4" },
} as const;

// Both meet 3:1 against every surface (chart-colors.test.ts).
const TONE = { accent: "accent-graphic", steel: "steel" } as const;

export interface ProgressRingProps {
  /** 0 to 100. */
  readonly value: number;
  /** Accessible name, for example "Today's missions". */
  readonly label: string;
  /** Spoken value, for example "3 of 5 done". Defaults to a percentage. */
  readonly valueText?: string;
  readonly size?: keyof typeof SIZE;
  readonly tone?: keyof typeof TONE;
  /** Centre content. Defaults to the percentage, or a check when complete. */
  readonly children?: ReactNode;
  readonly className?: string;
}

/** Circular progress. Shows a check at 100%. */
export function ProgressRing({
  value,
  label,
  valueText,
  size = "md",
  tone = "accent",
  children,
  className,
}: ProgressRingProps) {
  const percent = Math.round(Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0)));
  const complete = percent === 100;
  const spec = SIZE[size];
  const r = (spec.px - spec.stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const stroke = colorVar(TONE[tone]);
  const spoken = valueText ?? (complete ? "Complete" : `${String(percent)}%`);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={spoken}
      data-complete={complete || undefined}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: spec.px, height: spec.px }}
    >
      <svg
        aria-hidden="true"
        width={spec.px}
        height={spec.px}
        viewBox={`0 0 ${String(spec.px)} ${String(spec.px)}`}
        className="-rotate-90"
      >
        <circle
          cx={spec.px / 2}
          cy={spec.px / 2}
          r={r}
          fill="none"
          stroke={colorVar("border")}
          strokeWidth={spec.stroke}
        />
        {percent > 0 ? (
          <circle
            cx={spec.px / 2}
            cy={spec.px / 2}
            r={r}
            fill="none"
            stroke={stroke}
            strokeWidth={spec.stroke}
            strokeLinecap="round"
            strokeDasharray={`${String(circumference)} ${String(circumference)}`}
            strokeDashoffset={circumference * (1 - percent / 100)}
            className="transition-[stroke-dashoffset] duration-(--duration-slow) ease-standard"
          />
        ) : null}
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 grid place-items-center font-semibold text-text",
          spec.text,
        )}
      >
        {children ??
          (complete ? (
            <Check className={cn(spec.icon, "text-success")} strokeWidth={2.5} />
          ) : (
            <span className="numeric">{percent}%</span>
          ))}
      </span>
    </div>
  );
}
