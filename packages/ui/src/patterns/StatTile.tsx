import { ArrowDown, ArrowUp, Minus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { Skeleton } from "../primitives/Skeleton";

export interface StatDelta {
  /** Signed change, for example 3 or -2. */
  readonly value: number;
  /** The period, shown after the number: "this week" gives "+3 this week". */
  readonly period: string;
  /** Whether a rise is good news (weight loss tiles pass "down"). Defaults to "up". */
  readonly goodDirection?: "up" | "down";
}

export interface StatTileProps {
  readonly label: string;
  readonly value?: ReactNode;
  readonly delta?: StatDelta;
  readonly icon?: LucideIcon;
  /** Makes the whole tile a link. */
  readonly href?: string;
  readonly loading?: boolean;
  readonly variant?: "default" | "compact";
  readonly className?: string;
}

function deltaText(delta: StatDelta): string {
  const sign = delta.value > 0 ? "+" : delta.value < 0 ? "−" : "±";
  return `${sign}${String(Math.abs(delta.value))} ${delta.period}`;
}

/** A number with its label and change. The change always has an arrow and words, not just a colour. */
export function StatTile({
  label,
  value,
  delta,
  icon: Icon,
  href,
  loading = false,
  variant = "default",
  className,
}: StatTileProps) {
  const compact = variant === "compact";
  const direction = delta ? Math.sign(delta.value) : 0;
  const good =
    delta && direction !== 0 && direction > 0 === ((delta.goodDirection ?? "up") === "up");
  const DeltaIcon = direction > 0 ? ArrowUp : direction < 0 ? ArrowDown : Minus;
  const box = cn(
    "flex flex-col gap-1 rounded-lg border border-border bg-surface text-left",
    compact ? "p-3" : "p-4 md:p-5",
    href && "no-underline transition-colors duration-(--duration-fast) hover:bg-surface-raised",
    className,
  );

  if (loading) {
    return (
      <div className={box} aria-busy="true">
        <span className="text-body-sm text-text-muted">{label}</span>
        <span className="sr-only">Loading</span>
        <Skeleton className={cn(compact ? "h-6 w-16" : "h-8 w-20")} />
        <Skeleton className="h-4 w-24" />
      </div>
    );
  }

  const body = (
    <>
      <span className="flex items-center gap-2 text-body-sm text-text-muted">
        {Icon ? <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} /> : null}
        {label}
      </span>
      <span
        className={cn(
          "font-semibold text-text numeric",
          compact ? "text-h4" : "text-h3 md:text-h2",
        )}
      >
        {value}
      </span>
      {delta ? (
        <span
          className={cn(
            "flex items-center gap-1 text-body-sm",
            direction === 0 ? "text-text-muted" : good ? "text-success" : "text-danger",
          )}
          data-direction={direction > 0 ? "up" : direction < 0 ? "down" : "flat"}
        >
          <DeltaIcon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
          <span>{deltaText(delta)}</span>
        </span>
      ) : null}
    </>
  );

  return href ? (
    <AppLink href={href} className={box}>
      {body}
    </AppLink>
  ) : (
    <div className={box}>{body}</div>
  );
}
