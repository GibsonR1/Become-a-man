"use client";

import { PILLAR_KEYS, PILLAR_NAMES, type PillarKey } from "@bam/core";
import { Table2 } from "lucide-react";
import { useId, useState, type CSSProperties } from "react";
import { PILLAR_ICONS } from "../brand/pillar-icons";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";
import { CHART_COLOR, colorVar } from "./chart-colors";
import { clampScore } from "./format";

export type PillarScores = Readonly<Record<PillarKey, number>>;

export type HexagonSize = "mini" | "md" | "lg";

export interface HexagonChartProps {
  /** Score per pillar, 0 to 100. Null before onboarding: the empty state shows. */
  readonly scores: PillarScores | null;
  /** A second polygon (dashed steel), for example last week. Not drawn at mini size. */
  readonly compare?: PillarScores;
  /** Legend and table name for `scores`. */
  readonly seriesLabel?: string;
  /** Legend and table name for `compare`. */
  readonly compareLabel?: string;
  /** mini (64 to 96 px, no labels) for cards and widgets; md and lg for full views. */
  readonly size?: HexagonSize;
  /** Width of the mini chart in px, 64 to 96 (default 80). */
  readonly miniPx?: number;
  /** Pillar icon, name and score at each corner. Always off at mini size. */
  readonly showLabels?: boolean;
  /** Marks the lowest pillar with the word "Weakest" next to its label. */
  readonly highlightWeakest?: boolean;
  readonly className?: string;
}

const TITLE = "Man Score by pillar";
export const HEXAGON_EMPTY_TEXT = "Complete onboarding to see your Man Score.";

/** The chart's coordinate system: centre at 0,0, a corner at the top, radius 92. */
const RADIUS = 92;
const VIEW = { x: -86, y: -100, width: 172, height: 200 } as const;
const RINGS = [25, 50, 75, 100] as const;

/** Corner `index` (0 = Mind at the top, then clockwise) at `value` percent of the radius. */
function corner(index: number, value: number): { x: number; y: number } {
  const angle = ((-90 + 60 * index) * Math.PI) / 180;
  const r = (RADIUS * value) / 100;
  return { x: r * Math.cos(angle), y: r * Math.sin(angle) };
}

function points(values: readonly number[]): string {
  return values
    .map((value, index) => {
      const { x, y } = corner(index, value);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function valuesOf(scores: PillarScores): number[] {
  return PILLAR_KEYS.map((key) => clampScore(scores[key]));
}

function joinNames(keys: readonly PillarKey[]): string {
  const names = keys.map((key) => PILLAR_NAMES[key]);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** The pillars with the lowest score (several on a tie), in plan order. */
export function weakestPillars(scores: PillarScores): PillarKey[] {
  const low = Math.min(...valuesOf(scores));
  return PILLAR_KEYS.filter((key) => clampScore(scores[key]) === low);
}

/** The pillars with the highest score (several on a tie), in plan order. */
export function strongestPillars(scores: PillarScores): PillarKey[] {
  const high = Math.max(...valuesOf(scores));
  return PILLAR_KEYS.filter((key) => clampScore(scores[key]) === high);
}

/** One sentence naming the strongest and weakest pillar, for the chart's <desc>. */
export function describeScores(scores: PillarScores): string {
  const strong = strongestPillars(scores);
  const weak = weakestPillars(scores);
  const high = clampScore(scores[strong[0] ?? "mind"]);
  const low = clampScore(scores[weak[0] ?? "mind"]);
  if (high === low) return `All six pillars score ${String(Math.round(high))}.`;
  return `Strongest: ${joinNames(strong)}, ${String(Math.round(high))}. Weakest: ${joinNames(weak)}, ${String(Math.round(low))}.`;
}

/** Where each corner's label sits relative to its corner, so labels never cover the chart. */
const LABEL_PLACEMENT: readonly { readonly transform: string; readonly align: string }[] = [
  { transform: "translate(-50%, calc(-100% - 0.5rem))", align: "items-center text-center" },
  { transform: "translate(0.5rem, -50%)", align: "items-start text-left" },
  { transform: "translate(0.5rem, -50%)", align: "items-start text-left" },
  { transform: "translate(-50%, 0.5rem)", align: "items-center text-center" },
  { transform: "translate(calc(-100% - 0.5rem), -50%)", align: "items-end text-right" },
  { transform: "translate(calc(-100% - 0.5rem), -50%)", align: "items-end text-right" },
];

const PILLAR_TEXT: Readonly<Record<PillarKey, string>> = {
  mind: "text-pillar-mind",
  strength: "text-pillar-strength",
  character: "text-pillar-character",
  connection: "text-pillar-connection",
  mission: "text-pillar-mission",
  spirit: "text-pillar-spirit",
};

const BOX: Readonly<Record<HexagonSize, string>> = {
  mini: "",
  md: "w-full max-w-60",
  lg: "w-full max-w-80",
};

function percentLeft(x: number): string {
  return `${String(((x - VIEW.x) / VIEW.width) * 100)}%`;
}

function percentTop(y: number): string {
  return `${String(((y - VIEW.y) / VIEW.height) * 100)}%`;
}

/**
 * The Man Score radar: six pillar axes, Mind at the top and clockwise in plan order, with
 * grid rings at 25, 50, 75 and 100. Accessible as an image with a title and description,
 * plus a data table (hidden until "View as table" is pressed). The polygon grows in over
 * 900 ms, and stays still with reduced motion.
 */
export function HexagonChart({
  scores,
  compare,
  seriesLabel = "This week",
  compareLabel = "Last week",
  size = "md",
  miniPx = 80,
  showLabels = true,
  highlightWeakest = false,
  className,
}: HexagonChartProps) {
  const id = useId();
  const [tableOpen, setTableOpen] = useState(false);
  const mini = size === "mini";
  const labelled = showLabels && !mini && scores !== null;
  const comparison = mini ? undefined : compare;
  const weakest = new Set<PillarKey>(scores && highlightWeakest ? weakestPillars(scores) : []);
  const description = scores ? describeScores(scores) : `No scores yet. ${HEXAGON_EMPTY_TEXT}`;
  const ringStroke = colorVar(CHART_COLOR.grid);

  const svg = (
    <svg
      viewBox={`${String(VIEW.x)} ${String(VIEW.y)} ${String(VIEW.width)} ${String(VIEW.height)}`}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
      className="block h-auto w-full overflow-visible"
      data-size={size}
    >
      <title id={`${id}-title`}>{TITLE}</title>
      <desc id={`${id}-desc`}>{description}</desc>
      {scores === null ? (
        <polygon
          points={points([100, 100, 100, 100, 100, 100])}
          fill="none"
          stroke={colorVar("border-input")}
          strokeWidth={2}
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
          data-testid="hexagon-empty-outline"
        />
      ) : (
        <>
          <g fill="none" stroke={ringStroke} strokeWidth={1} vectorEffect="non-scaling-stroke">
            {RINGS.map((ring) => (
              <polygon
                key={ring}
                points={points([ring, ring, ring, ring, ring, ring])}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {PILLAR_KEYS.map((key, index) => {
              const end = corner(index, 100);
              return (
                <line
                  key={key}
                  x1={0}
                  y1={0}
                  x2={end.x}
                  y2={end.y}
                  data-axis={key}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </g>
          {comparison ? (
            <polygon
              points={points(valuesOf(comparison))}
              fill="none"
              stroke={colorVar(CHART_COLOR.compare)}
              strokeWidth={2}
              strokeDasharray="6 4"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              data-testid="hexagon-compare"
            />
          ) : null}
          <g
            className="motion-safe:animate-hex-draw motion-reduce:animate-none"
            style={{ transformBox: "view-box", transformOrigin: "0 0" } satisfies CSSProperties}
            data-testid="hexagon-series"
          >
            <polygon
              points={points(valuesOf(scores))}
              fill={colorVar(CHART_COLOR.series)}
              fillOpacity={0.25}
              stroke={colorVar(CHART_COLOR.series)}
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {mini
              ? null
              : PILLAR_KEYS.map((key, index) => {
                  const point = corner(index, clampScore(scores[key]));
                  return (
                    <circle
                      key={key}
                      cx={point.x}
                      cy={point.y}
                      r={weakest.has(key) ? 4.5 : 3.25}
                      fill={colorVar(weakest.has(key) ? "warning" : CHART_COLOR.series)}
                      stroke={colorVar("surface")}
                      strokeWidth={2}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
          </g>
        </>
      )}
    </svg>
  );

  return (
    <div
      className={cn("flex flex-col items-center gap-3", mini && "inline-flex", className)}
      data-testid="hexagon-chart"
    >
      {/* Room for the corner labels; the empty state keeps it so it is the same size. */}
      <div className={cn("w-full", !mini && showLabels && "flex justify-center px-20 py-10")}>
        <div
          className={cn("relative mx-auto", BOX[size])}
          style={mini ? { width: Math.min(96, Math.max(64, miniPx)) } : undefined}
        >
          {svg}
          {labelled
            ? PILLAR_KEYS.map((key, index) => {
                const Icon = PILLAR_ICONS[key];
                const at = corner(index, 100);
                const placement = LABEL_PLACEMENT[index] ?? LABEL_PLACEMENT[0];
                const side = index !== 0 && index !== 3;
                const icon = <Icon className={cn("size-4", PILLAR_TEXT[key])} strokeWidth={1.75} />;
                const score = Math.round(clampScore(scores[key]));
                return (
                  <div
                    key={key}
                    aria-hidden="true"
                    data-label={key}
                    className={cn(
                      "absolute flex flex-col text-body-sm leading-tight whitespace-nowrap",
                      placement?.align,
                    )}
                    style={{
                      left: percentLeft(at.x),
                      top: percentTop(at.y),
                      transform: placement?.transform,
                    }}
                  >
                    {side ? (
                      <>
                        <span className="font-semibold text-text">{PILLAR_NAMES[key]}</span>
                        <span className="flex items-center gap-1 font-semibold text-text numeric">
                          {icon}
                          {score}
                        </span>
                      </>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-text">
                        {icon}
                        {PILLAR_NAMES[key]} <span className="numeric">{score}</span>
                      </span>
                    )}
                    {weakest.has(key) ? (
                      <span className="text-caption font-semibold text-warning">Weakest</span>
                    ) : null}
                  </div>
                );
              })
            : null}
        </div>
      </div>

      {scores === null && !mini ? (
        <p className="text-center text-body-sm text-text-muted">{HEXAGON_EMPTY_TEXT}</p>
      ) : null}

      {comparison && scores ? (
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-body-sm text-text-muted">
          <li className="flex items-center gap-2">
            <svg aria-hidden="true" width="20" height="8" className="shrink-0">
              <line
                x1="1"
                y1="4"
                x2="19"
                y2="4"
                stroke={colorVar(CHART_COLOR.series)}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
            {seriesLabel}
          </li>
          <li className="flex items-center gap-2">
            <svg aria-hidden="true" width="20" height="8" className="shrink-0">
              <line
                x1="1"
                y1="4"
                x2="19"
                y2="4"
                stroke={colorVar(CHART_COLOR.compare)}
                strokeWidth={2}
                strokeDasharray="5 3"
              />
            </svg>
            {compareLabel}
          </li>
        </ul>
      ) : null}

      {scores ? (
        <>
          {mini ? null : (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Table2 aria-hidden="true" />}
              aria-expanded={tableOpen}
              aria-controls={`${id}-table`}
              onClick={() => {
                setTableOpen((open) => !open);
              }}
            >
              {tableOpen ? "Hide table" : "View as table"}
            </Button>
          )}
          <table
            id={`${id}-table`}
            className={cn(
              "w-full max-w-sm border-collapse text-left text-body-sm",
              "[&_td]:border-t [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2",
              tableOpen ? "rounded-md border border-border" : "sr-only",
            )}
          >
            <caption
              className={cn("pb-2 text-left font-semibold text-text", !tableOpen && "sr-only")}
            >
              {TITLE}
            </caption>
            <thead>
              <tr className="text-text-muted">
                <th scope="col">Pillar</th>
                <th scope="col" className="text-right">
                  {seriesLabel}
                </th>
                {comparison ? (
                  <th scope="col" className="text-right">
                    {compareLabel}
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {PILLAR_KEYS.map((key) => (
                <tr key={key}>
                  <th scope="row" className="font-semibold text-text">
                    {PILLAR_NAMES[key]}
                    {weakest.has(key) ? (
                      <>
                        {" "}
                        <span className="font-normal text-text-muted">(weakest)</span>
                      </>
                    ) : null}
                  </th>
                  <td className="text-right numeric">{Math.round(clampScore(scores[key]))}</td>
                  {comparison ? (
                    <td className="text-right text-text-muted numeric">
                      {Math.round(clampScore(comparison[key]))}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </div>
  );
}
