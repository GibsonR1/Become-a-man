"use client";

import { ChevronRight } from "lucide-react";
import { useId } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { cn } from "../lib/cn";
import { Skeleton } from "../primitives/Skeleton";
import { EmptyState, ErrorState } from "../primitives/States";
import { Table } from "../primitives/Table";
import { CHART_COLOR, colorVar } from "./chart-colors";
import { formatLongDate, formatNumber, formatShortDate } from "./format";

export interface MetricPoint {
  /** ISO date, for example "2026-12-03". */
  readonly date: string;
  readonly value: number;
}

export interface MetricChartProps {
  readonly kind: "line" | "bar";
  /** The chart's visible title, for example "Sleep". */
  readonly label: string;
  /** One sentence for screen readers, for example "Sleep averaged 7.2 hours, up from 6.8.". */
  readonly summary: string;
  readonly series: readonly MetricPoint[];
  /** Unit after each value, for example "h" or "kg". */
  readonly unit: string;
  /** A target drawn as a dashed line, named "Goal". */
  readonly goal?: number;
  readonly status?: "ready" | "loading" | "error";
  readonly onRetry?: () => void;
  readonly className?: string;
}

export type ChartProps = Omit<MetricChartProps, "kind">;

export const METRIC_EMPTY_TEXT = "No entries in the last 30 days. Log your first one.";
const HEIGHT = 220;

function withUnit(value: number, unit: string): string {
  return `${formatNumber(value)} ${unit}`.trim();
}

function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: TooltipContentProps & { readonly unit: string }) {
  const point = payload[0];
  if (!active || typeof point?.value !== "number" || typeof label !== "string") return null;
  return (
    <div className="rounded-md border border-border bg-surface-raised px-3 py-2 text-body-sm shadow-popover">
      <p className="text-text-muted">{formatLongDate(label)}</p>
      <p className="font-semibold text-text numeric">{withUnit(point.value, unit)}</p>
    </div>
  );
}

/**
 * A 30-day line or bar chart (Recharts) with a screen-reader summary, keyboard tooltips
 * (focus the chart, then use the arrow keys) and a "View data" table under it.
 */
export function MetricChart({
  kind,
  label,
  summary,
  series,
  unit,
  goal,
  status = "ready",
  onRetry,
  className,
}: MetricChartProps) {
  const id = useId();
  const header = (
    <figcaption className="flex flex-col gap-0.5">
      <span id={`${id}-label`} className="font-semibold text-text">
        {label}
      </span>
      {status === "ready" && series.length > 0 ? (
        <>
          {goal === undefined ? null : (
            // The goal line's name and number, kept off the plot so it never covers the data.
            <span className="flex items-center gap-2 text-body-sm text-text-muted">
              <svg aria-hidden="true" width="20" height="8" className="shrink-0">
                <line
                  x1="1"
                  y1="4"
                  x2="19"
                  y2="4"
                  stroke={colorVar(CHART_COLOR.reference)}
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                />
              </svg>
              Goal: {withUnit(goal, unit)}
            </span>
          )}
          <span id={`${id}-summary`} className="sr-only">
            {summary}
          </span>
        </>
      ) : null}
    </figcaption>
  );

  if (status === "loading") {
    return (
      <figure className={cn("flex flex-col gap-3", className)} aria-busy="true">
        {header}
        <span className="sr-only">Loading</span>
        <Skeleton shape="rect" className="h-55" />
      </figure>
    );
  }

  if (status === "error") {
    return (
      <figure className={cn("flex flex-col gap-3", className)}>
        {header}
        <ErrorState variant="compact" {...(onRetry ? { onRetry } : {})} />
      </figure>
    );
  }

  if (series.length === 0) {
    return (
      <figure className={cn("flex flex-col gap-3", className)}>
        {header}
        <EmptyState variant="compact" title={METRIC_EMPTY_TEXT} />
      </figure>
    );
  }

  const data = series.map((point) => ({ date: point.date, value: point.value }));
  const axisTick = { fill: colorVar("text-muted"), fontSize: 12 };
  const shared = {
    data,
    responsive: true,
    style: { width: "100%", height: HEIGHT },
    margin: { top: 8, right: 8, bottom: 0, left: 0 },
    title: label,
    desc: summary,
  } as const;
  const children = (
    <>
      <CartesianGrid vertical={false} stroke={colorVar(CHART_COLOR.grid)} />
      <XAxis
        dataKey="date"
        tickFormatter={formatShortDate}
        tick={axisTick}
        tickLine={false}
        axisLine={{ stroke: colorVar(CHART_COLOR.grid) }}
        minTickGap={24}
      />
      <YAxis
        tick={axisTick}
        tickLine={false}
        axisLine={false}
        width={40}
        tickFormatter={(value: number) => formatNumber(value)}
      />
      <Tooltip
        content={(props) => <ChartTooltip {...props} unit={unit} />}
        cursor={
          kind === "bar"
            ? { fill: colorVar("surface-raised") }
            : { stroke: colorVar("border-input") }
        }
        isAnimationActive={false}
      />
      {goal === undefined ? null : (
        <ReferenceLine
          y={goal}
          stroke={colorVar(CHART_COLOR.reference)}
          strokeWidth={1.5}
          strokeDasharray="6 4"
          ifOverflow="extendDomain"
        />
      )}
    </>
  );

  return (
    <figure
      className={cn("flex flex-col gap-3", className)}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-summary`}
    >
      {header}
      <div className="w-full" data-testid="metric-chart-plot">
        {kind === "line" ? (
          <LineChart {...shared}>
            {children}
            <Line
              dataKey="value"
              name={label}
              type="monotone"
              stroke={colorVar(CHART_COLOR.series)}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 5,
                fill: colorVar(CHART_COLOR.series),
                stroke: colorVar("surface"),
                strokeWidth: 2,
              }}
            />
          </LineChart>
        ) : (
          <BarChart {...shared}>
            {children}
            <Bar
              dataKey="value"
              name={label}
              fill={colorVar(CHART_COLOR.series)}
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        )}
      </div>
      <details className="group text-body-sm">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-sm font-semibold text-accent-text [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden="true"
            className="size-4 transition-transform duration-(--duration-fast) group-open:rotate-90"
          />
          View data
        </summary>
        <div className="mt-2">
          <Table caption={`${label}, last 30 days`} hideCaption density="compact">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col" className="text-right">
                  {unit ? `Value (${unit})` : "Value"}
                </th>
              </tr>
            </thead>
            <tbody>
              {series.map((point) => (
                <tr key={point.date}>
                  <td>{formatLongDate(point.date)}</td>
                  <td className="text-right numeric">{formatNumber(point.value)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </details>
    </figure>
  );
}

/** A 30-day line chart, for continuous measures such as weight or sleep. */
export function LineChart30(props: ChartProps) {
  return <MetricChart kind="line" {...props} />;
}

/** A 30-day bar chart, for daily counts such as pages read or steps. */
export function BarChart30(props: ChartProps) {
  return <MetricChart kind="bar" {...props} />;
}
