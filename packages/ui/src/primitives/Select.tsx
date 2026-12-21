"use client";

import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { FIELD_BOX } from "./field-styles";
import { useFieldControl } from "./form-field-context";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps extends Omit<ComponentProps<typeof SelectPrimitive.Root>, "children"> {
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly invalid?: boolean;
  readonly id?: string;
  readonly "aria-describedby"?: string;
  readonly className?: string;
}

/** Choose one from a short list. Arrow keys move, Enter picks, Esc closes. */
export function Select({
  options,
  placeholder = "Choose…",
  invalid,
  id,
  "aria-describedby": describedBy,
  className,
  ...props
}: SelectProps) {
  const field = useFieldControl({ id, "aria-describedby": describedBy, invalid });
  return (
    <SelectPrimitive.Root {...props}>
      <SelectPrimitive.Trigger
        {...field}
        className={cn(
          FIELD_BOX,
          "min-h-11 cursor-pointer justify-between px-3 text-left text-body",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          "disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:border-2 aria-invalid:border-danger",
          "data-[placeholder]:text-text-subtle",
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            aria-hidden="true"
            className="size-5 shrink-0 text-text-muted"
            strokeWidth={1.75}
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-(--z-dropdown) max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-y-auto rounded-md border border-border bg-surface-raised p-1 text-text shadow-popover"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  "relative flex min-h-11 cursor-pointer items-center rounded-sm py-2 pr-3 pl-9 text-body outline-none select-none",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70 data-[highlighted]:bg-surface data-[highlighted]:text-text",
                )}
              >
                <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex">
                  <Check aria-hidden="true" className="size-5 text-accent-text" strokeWidth={2} />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
