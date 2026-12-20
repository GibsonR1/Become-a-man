"use client";

import { RadioGroup } from "radix-ui";
import { cn } from "../lib/cn";
import type { BillingInterval } from "../patterns/PricingCard";

export interface BillingToggleProps {
  readonly value: BillingInterval;
  readonly onValueChange: (value: BillingInterval) => void;
  readonly className?: string;
}

const OPTIONS: readonly { readonly value: BillingInterval; readonly label: string }[] = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly — 2 months free" },
];

/** Monthly or yearly prices: a two-option radio group (arrow keys move between them). */
export function BillingToggle({ value, onValueChange, className }: BillingToggleProps) {
  return (
    <RadioGroup.Root
      aria-label="Billing period"
      value={value}
      onValueChange={(next) => {
        onValueChange(next === "year" ? "year" : "month");
      }}
      orientation="horizontal"
      className={cn(
        "inline-flex rounded-full border border-border-input bg-surface p-1",
        className,
      )}
    >
      {OPTIONS.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "min-h-10 cursor-pointer rounded-full px-4 text-body-sm font-semibold whitespace-nowrap text-text-muted",
            "transition-[background-color,color] duration-(--duration-fast) ease-standard hover:text-text",
            "data-[state=checked]:bg-accent data-[state=checked]:text-on-accent",
          )}
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
