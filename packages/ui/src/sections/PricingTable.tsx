"use client";

import { cn } from "../lib/cn";
import { PricingCard, type BillingInterval, type PricingCardProps } from "../patterns/PricingCard";
import { BillingToggle } from "./BillingToggle";

export interface PricingTableProps {
  readonly title?: string;
  readonly tiers: readonly Omit<PricingCardProps, "interval">[];
  readonly interval: BillingInterval;
  readonly onIntervalChange: (interval: BillingInterval) => void;
  readonly className?: string;
}

/** Every tier side by side with the monthly/yearly switch above. */
export function PricingTable({
  title,
  tiers,
  interval,
  onIntervalChange,
  className,
}: PricingTableProps) {
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
        {title ? <h2>{title}</h2> : null}
        <BillingToggle value={interval} onValueChange={onIntervalChange} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((tier) => (
          <PricingCard key={tier.tier} {...tier} interval={interval} />
        ))}
      </div>
    </section>
  );
}
