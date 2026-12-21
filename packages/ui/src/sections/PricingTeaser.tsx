import { TIER_FULL_NAMES, type TierKey } from "@bam/core";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { buttonVariants } from "../primitives/button-variants";

export interface PricingTeaserTier {
  readonly tier: TierKey;
  /** As shown, for example "$19 / month" or "By application". */
  readonly price: string;
  readonly summary: string;
}

export interface PricingTeaserProps {
  readonly title: string;
  readonly tiers: readonly PricingTeaserTier[];
  readonly cta: { readonly label: string; readonly href: string };
  readonly className?: string;
}

/** A short pricing summary for the Home page that links to the full Pricing page. */
export function PricingTeaser({ title, tiers, cta, className }: PricingTeaserProps) {
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      <h2>{title}</h2>
      <dl className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((tier) => (
          <div
            key={tier.tier}
            className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-4"
          >
            <dt className="font-semibold text-text">{TIER_FULL_NAMES[tier.tier]}</dt>
            <dd className="text-h3 font-semibold text-text numeric">{tier.price}</dd>
            <dd className="text-body-sm text-text-muted">{tier.summary}</dd>
          </div>
        ))}
      </dl>
      <div>
        <AppLink href={cta.href} className={buttonVariants({ variant: "secondary", size: "md" })}>
          {cta.label}
        </AppLink>
      </div>
    </section>
  );
}
