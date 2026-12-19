"use client";

import { Slider as SliderPrimitive } from "radix-ui";
import { useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl, useFieldLabelId } from "./form-field-context";

export interface SliderMark {
  readonly value: number;
  readonly label: string;
}

export interface SliderProps extends Omit<
  ComponentProps<typeof SliderPrimitive.Root>,
  "value" | "defaultValue" | "onValueChange"
> {
  readonly value?: number;
  readonly defaultValue?: number;
  readonly onValueChange?: (value: number) => void;
  /** Labelled points under the track. */
  readonly marks?: readonly SliderMark[];
  /** Formats the visible value, for example (v) => `${v} / 10`. */
  readonly formatValue?: (value: number) => string;
}

/** A single value on a range. Arrow keys, Page Up/Down, Home and End move it. */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  marks = [],
  formatValue = String,
  className,
  id,
  "aria-describedby": describedBy,
  ...props
}: SliderProps) {
  const field = useFieldControl({ id, "aria-describedby": describedBy });
  const labelId = useFieldLabelId();
  const [internal, setInternal] = useState(defaultValue ?? min);
  const current = value ?? internal;

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <p className="self-end text-body font-semibold text-text numeric" aria-hidden="true">
        {formatValue(current)}
      </p>
      <SliderPrimitive.Root
        min={min}
        max={max}
        step={step}
        value={[current]}
        onValueChange={([next]) => {
          if (next === undefined) return;
          setInternal(next);
          onValueChange?.(next);
        }}
        className="relative flex h-11 w-full touch-none items-center select-none data-[disabled]:opacity-70"
        {...props}
      >
        <SliderPrimitive.Track className="relative h-2 grow rounded-full bg-surface-raised">
          <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          id={field.id}
          aria-labelledby={labelId}
          aria-describedby={field["aria-describedby"]}
          aria-valuetext={formatValue(current)}
          className="block size-7 cursor-grab rounded-full border-2 border-accent bg-surface"
        />
      </SliderPrimitive.Root>
      {marks.length > 0 ? (
        <div className="relative h-5 text-caption text-text-muted" aria-hidden="true">
          {marks.map((mark) => (
            <span
              key={mark.value}
              className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
              style={{ left: `${String(((mark.value - min) / (max - min)) * 100)}%` }}
            >
              {mark.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
