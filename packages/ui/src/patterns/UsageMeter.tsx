import { TriangleAlert } from "lucide-react";
import { cn } from "../lib/cn";
import { ProgressBar } from "../primitives/ProgressBar";
import { formatLongDate, formatNumber } from "./format";

export interface UsageMeterProps {
  readonly used: number;
  readonly limit: number;
  /** For example "this month" or "this week". */
  readonly period: string;
  /** ISO date the allowance resets. */
  readonly resetsOn?: string;
  /** What is counted, plural, for example "messages". */
  readonly noun?: string;
  readonly variant?: "bar" | "compact";
  readonly className?: string;
}

/** AI messages used of the allowance. From 80% it warns in words; at the limit it says so. */
export function UsageMeter({
  used,
  limit,
  period,
  resetsOn,
  noun = "messages",
  variant = "bar",
  className,
}: UsageMeterProps) {
  const share = limit > 0 ? used / limit : 1;
  const left = Math.max(0, limit - used);
  const reached = used >= limit;
  const warning = !reached && share >= 0.8;
  const resets = resetsOn ? ` It resets on ${formatLongDate(resetsOn)}.` : "";
  const status = reached
    ? `Limit reached.${resets}`
    : warning
      ? `Running low: ${formatNumber(left)} ${noun} left ${period}.`
      : `${formatNumber(left)} ${noun} left ${period}.`;

  return (
    <div
      className={cn("flex flex-col gap-1.5", className)}
      data-level={reached ? "reached" : warning ? "warning" : "ok"}
    >
      <ProgressBar
        label={
          variant === "compact"
            ? `${noun[0]?.toUpperCase() ?? ""}${noun.slice(1)}`
            : `AI ${noun} ${period}`
        }
        value={Math.min(used, limit)}
        max={Math.max(1, limit)}
        valueText={`${formatNumber(used)} of ${formatNumber(limit)} used`}
        tone={reached ? "danger" : warning ? "warning" : "accent"}
      />
      <p
        className={cn(
          "flex items-center gap-1.5 text-body-sm",
          reached
            ? "font-semibold text-danger"
            : warning
              ? "font-semibold text-warning"
              : "text-text-muted",
        )}
      >
        {reached || warning ? (
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
        ) : null}
        {status}
      </p>
    </div>
  );
}
