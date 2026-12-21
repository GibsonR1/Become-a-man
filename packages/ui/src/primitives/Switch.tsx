"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "./form-field-context";

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root>;

/** An on/off setting that applies at once. Use Checkbox for choices inside a form you submit. */
export function Switch({ className, id, "aria-describedby": describedBy, ...props }: SwitchProps) {
  const field = useFieldControl({ id, "aria-describedby": describedBy });
  return (
    <SwitchPrimitive.Root
      className={cn(
        "inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-border-input bg-surface-raised p-0.5",
        "transition-colors duration-(--duration-fast) data-[state=checked]:border-accent data-[state=checked]:bg-accent",
        "disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...field}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "block size-5 rounded-full bg-text-muted transition-transform duration-(--duration-fast) ease-standard",
          "data-[state=checked]:translate-x-5 data-[state=checked]:bg-on-accent",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
