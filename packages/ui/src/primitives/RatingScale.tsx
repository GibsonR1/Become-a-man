"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { useFieldControl, useFieldLabelId } from "./form-field-context";

export interface RatingScaleProps {
  readonly value?: number | null;
  readonly defaultValue?: number | null;
  readonly onValueChange?: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  /** Words for the two ends, for example { min: "Weak", max: "Strong" }. */
  readonly labels?: { readonly min: string; readonly max: string };
  /** Large (44 px buttons, two rows on phones) for onboarding; compact (32 px, one row). */
  readonly size?: "large" | "compact";
  readonly name?: string;
  readonly invalid?: boolean;
  readonly className?: string;
  readonly "aria-label"?: string;
}

/**
 * A 1 to 10 rating as a radio group of buttons (self-assessment, Man Score quiz).
 * One Tab stop; arrow keys, Home and End move and select.
 */
export function RatingScale({
  value,
  defaultValue = null,
  onValueChange,
  min = 1,
  max = 10,
  labels,
  size = "large",
  name,
  invalid,
  className,
  "aria-label": ariaLabel,
}: RatingScaleProps) {
  const field = useFieldControl({ invalid });
  const labelId = useFieldLabelId();
  const [internal, setInternal] = useState<number | null>(defaultValue);
  const selected = value === undefined ? internal : value;
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  // The end buttons carry the end words in their names ("1, Weak"), starting with the visible number.
  const endLabel = (n: number): string | undefined => {
    if (!labels) return undefined;
    if (n === min) return `${String(n)}, ${labels.min}`;
    if (n === max) return `${String(n)}, ${labels.max}`;
    return undefined;
  };

  const choose = (next: number) => {
    setInternal(next);
    onValueChange?.(next);
    buttons.current.get(next)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: number) => {
    const moves: Record<string, number> = {
      ArrowRight: Math.min(max, current + 1),
      ArrowUp: Math.min(max, current + 1),
      ArrowLeft: Math.max(min, current - 1),
      ArrowDown: Math.max(min, current - 1),
      Home: min,
      End: max,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        role="radiogroup"
        aria-labelledby={ariaLabel ? undefined : labelId}
        aria-label={ariaLabel}
        aria-describedby={field["aria-describedby"]}
        aria-invalid={field["aria-invalid"]}
        aria-required={field["aria-required"]}
        className={cn(
          "grid gap-1.5",
          size === "large" ? "grid-cols-5 md:grid-cols-10" : "grid-cols-10",
        )}
      >
        {values.map((n) => {
          const isSelected = selected === n;
          // One Tab stop: the selected button, or the first when nothing is chosen yet.
          const tabbable = selected === null ? n === min : isSelected;
          return (
            <button
              key={n}
              ref={(node) => {
                if (node) buttons.current.set(n, node);
                else buttons.current.delete(n);
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={tabbable ? 0 : -1}
              onClick={() => {
                choose(n);
              }}
              onKeyDown={(event) => {
                onKeyDown(event, n);
              }}
              aria-label={endLabel(n)}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center rounded-md border-2 font-semibold numeric",
                size === "large" ? "h-11 text-body" : "h-8 text-body-sm",
                isSelected
                  ? "border-accent bg-accent text-on-accent"
                  : "border-border-input bg-surface text-text hover:bg-surface-raised",
                field["aria-invalid"] && !isSelected && "border-danger",
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      {labels ? (
        <div className="flex justify-between text-body-sm text-text-muted" aria-hidden="true">
          <span>{labels.min}</span>
          <span>{labels.max}</span>
        </div>
      ) : null}
      {name ? <input type="hidden" name={name} value={selected ?? ""} /> : null}
    </div>
  );
}
