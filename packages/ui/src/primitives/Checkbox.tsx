"use client";

import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "./form-field-context";

export interface CheckboxProps extends Omit<
  ComponentProps<typeof CheckboxPrimitive.Root>,
  "aria-invalid"
> {
  readonly invalid?: boolean;
}

/** A yes/no choice. `checked="indeterminate"` shows a partly-selected group. 24 px target. */
export function Checkbox({
  invalid,
  className,
  id,
  "aria-describedby": describedBy,
  ...props
}: CheckboxProps) {
  const field = useFieldControl({ id, "aria-describedby": describedBy, invalid });
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "peer inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border-2 border-border-input bg-surface text-on-accent",
        "data-[state=checked]:border-accent data-[state=checked]:bg-accent",
        "data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent",
        "disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:border-danger",
        className,
      )}
      {...field}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        {props.checked === "indeterminate" ? (
          <Minus aria-hidden="true" className="size-4" strokeWidth={3} />
        ) : (
          <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
