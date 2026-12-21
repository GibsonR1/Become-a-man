import { TIER_FULL_NAMES, type TierKey } from "@bam/core";
import { Check } from "lucide-react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { Badge } from "../primitives/Badge";
import { buttonVariants } from "../primitives/button-variants";
import { formatPrice } from "./money";

export type BillingInterval = "month" | "year";

export interface PricingCardProps {
  readonly tier: TierKey;
  readonly tagline: string;
  /** USD per month and per year. Null for Forge, which is by application only. */
  readonly price: { readonly monthly: number; readonly yearly: number } | null;
  readonly interval: BillingInterval;
  readonly features: readonly string[];
  /** The recommended tier (Core). */
  readonly highlighted?: boolean;
  /** The member's plan now: the button becomes "Your plan". */
  readonly current?: boolean;
  readonly cta: { readonly label: string; readonly href: string };
  /** A short line under the price, for example "7-day free trial, card needed". */
  readonly note?: string;
  readonly className?: string;
}

/** One tier on a pricing page. Honest price, plain features, one button. */
export function PricingCard({
  tier,
  tagline,
  price,
  interval,
  features,
  highlighted = false,
  current = false,
  cta,
  note,
  className,
}: PricingCardProps) {
  const name = TIER_FULL_NAMES[tier];
  const yearly = interval === "year";
  const amount = price ? (yearly ? price.yearly : price.monthly) : null;

  return (
    <article
      aria-label={`${name} plan`}
      data-tier={tier}
      className={cn(
        "flex flex-col gap-4 rounded-lg border bg-surface p-5 md:p-6",
        highlighted ? "border-2 border-accent-graphic" : "border-border",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-h3">{name}</h3>
          {highlighted ? <Badge tone="accent">Recommended</Badge> : null}
          {current ? <Badge tone="success">Current plan</Badge> : null}
        </div>
        <p className="text-body-sm text-text-muted">{tagline}</p>
      </header>
      <div className="flex flex-col gap-0.5">
        {amount === null ? (
          <p className="text-h2 font-semibold">By application</p>
        ) : (
          <p className="flex items-baseline gap-1">
            <span className="font-display text-display-xl leading-none font-semibold numeric">
              {formatPrice(amount)}
            </span>
            <span className="text-body-sm text-text-muted">{yearly ? "/ year" : "/ month"}</span>
          </p>
        )}
        {price && yearly && price.yearly > 0 ? (
          <p className="text-body-sm text-text-muted">
            {formatPrice(Math.round((price.yearly / 12) * 100) / 100)} a month, billed yearly
          </p>
        ) : null}
        {note ? <p className="text-body-sm text-text-muted">{note}</p> : null}
      </div>
      <ul className="flex flex-1 flex-col gap-2 text-body-sm">
        {features.map((feature) => (
          <li key={feature} className="flex gap-2">
            <Check
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-success"
              strokeWidth={2.5}
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      {current ? (
        <p className="inline-flex h-11 items-center justify-center rounded-md border border-border text-body font-semibold text-text-muted">
          Your plan
        </p>
      ) : (
        <AppLink
          href={cta.href}
          aria-label={`${cta.label}: ${name}`}
          className={buttonVariants({
            variant: highlighted ? "primary" : "secondary",
            size: "md",
            fullWidth: true,
          })}
        >
          {cta.label}
        </AppLink>
      )}
    </article>
  );
}
