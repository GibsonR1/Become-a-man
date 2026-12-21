"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl, useFieldLabelId } from "./form-field-context";

export interface RadioOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface RadioGroupProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Root>,
  "children" | "orientation"
> {
  readonly options: readonly RadioOption[];
  /** List: radio circles with labels. Card: each option is a large card (onboarding). */
  readonly variant?: "list" | "card";
  readonly orientation?: "vertical" | "horizontal";
  readonly invalid?: boolean;
}

/** One choice from a few. Arrow keys move between options. */
export function RadioGroup({
  options,
  variant = "list",
  orientation = "vertical",
  invalid,
  className,
  id,
  "aria-describedby": describedBy,
  ...props
}: RadioGroupProps) {
  const field = useFieldControl({ id, "aria-describedby": describedBy, invalid });
  const labelId = useFieldLabelId();
  return (
    <RadioGroupPrimitive.Root
      orientation={orientation}
      aria-labelledby={labelId}
      className={cn(
        "flex gap-3",
        orientation === "vertical" ? "flex-col" : "flex-row flex-wrap",
        variant === "card" && orientation === "vertical" && "gap-2",
        className,
      )}
      {...field}
      {...props}
    >
      {options.map((option) => {
        const optionId = `${field.id ?? "radio"}-${option.value}`;
        if (variant === "card") {
          return (
            <RadioGroupPrimitive.Item
              key={option.value}
              id={optionId}
              value={option.value}
              disabled={option.disabled}
              className={cn(
                "flex min-h-11 w-full cursor-pointer flex-col items-start gap-0.5 rounded-md border-2 border-border-input bg-surface p-4 text-left",
                "hover:bg-surface-raised data-[state=checked]:border-accent data-[state=checked]:bg-surface-raised",
                "disabled:cursor-not-allowed disabled:opacity-70",
              )}
            >
              <span className="font-semibold text-text">{option.label}</span>
              {option.description ? (
                <span className="text-body-sm text-text-muted">{option.description}</span>
              ) : null}
            </RadioGroupPrimitive.Item>
          );
        }
        return (
          <div key={option.value} className="flex items-start gap-3">
            <RadioGroupPrimitive.Item
              id={optionId}
              value={option.value}
              disabled={option.disabled}
              className={cn(
                "mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-border-input bg-surface",
                "disabled:cursor-not-allowed disabled:opacity-70 data-[state=checked]:border-accent",
              )}
            >
              <RadioGroupPrimitive.Indicator className="block size-3 rounded-full bg-accent" />
            </RadioGroupPrimitive.Item>
            <label htmlFor={optionId} className="flex cursor-pointer flex-col">
              <span className="text-text">{option.label}</span>
              {option.description ? (
                <span className="text-body-sm text-text-muted">{option.description}</span>
              ) : null}
            </label>
          </div>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
