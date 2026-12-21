import { TIER_NAMES, type TierKey } from "@bam/core";
import { Check, Lock } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { AppLink } from "../primitives/AppLink";
import { buttonVariants } from "../primitives/button-variants";
import { Dialog } from "../primitives/Dialog";

export interface UpgradePromptProps {
  readonly requiredTier: TierKey;
  /** What is locked, for example "The Scenario Simulator". */
  readonly feature: string;
  /** What he gains, three short bullets. */
  readonly gains: readonly string[];
  /** The upgrade page. */
  readonly href: string;
  readonly variant?: "card" | "inline" | "dialog";
  /** Dialog variant: the element that opens it, or control it with open/onOpenChange. */
  readonly trigger?: ReactElement;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly className?: string;
}

function Cta({ tier, href, size }: { tier: TierKey; href: string; size: "sm" | "md" }) {
  return (
    <AppLink href={href} className={buttonVariants({ variant: "primary", size })}>
      Upgrade to {TIER_NAMES[tier]}
    </AppLink>
  );
}

function Gains({ gains }: { gains: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-body-sm">
      {gains.map((gain) => (
        <li key={gain} className="flex gap-2">
          <Check
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-success"
            strokeWidth={2.5}
          />
          <span>{gain}</span>
        </li>
      ))}
    </ul>
  );
}

/** Explains what an upgrade gives him, then one button. Card, inline or dialog. */
export function UpgradePrompt({
  requiredTier,
  feature,
  gains,
  href,
  variant = "card",
  trigger,
  open,
  onOpenChange,
  className,
}: UpgradePromptProps) {
  const tier = TIER_NAMES[requiredTier];

  if (variant === "dialog") {
    return (
      <Dialog
        title={`${feature} is part of ${tier}`}
        description={`Upgrade to ${tier} to use it. Here's what you get.`}
        {...(trigger ? { trigger } : {})}
        {...(open === undefined ? {} : { open })}
        {...(onOpenChange ? { onOpenChange } : {})}
        footer={<Cta tier={requiredTier} href={href} size="md" />}
      >
        <Gains gains={gains} />
      </Dialog>
    );
  }

  if (variant === "inline") {
    return (
      <div className={cn("flex flex-col gap-3 md:flex-row md:items-center", className)}>
        <p className="flex flex-1 items-center gap-2 text-body-sm text-text">
          <Lock aria-hidden="true" className="size-4 shrink-0 text-accent-text" strokeWidth={2} />
          <span>
            {feature} is part of {tier}. {gains[0]}
          </span>
        </p>
        <Cta tier={requiredTier} href={href} size="sm" />
      </div>
    );
  }

  return (
    <section
      aria-label={`Upgrade to ${tier}`}
      className={cn(
        "flex flex-col gap-4 rounded-lg border border-accent-graphic bg-surface p-5",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 text-overline text-accent-text">
          <Lock aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
          {tier}
        </span>
        <h3 className="text-h4">
          {feature} is part of {tier}
        </h3>
      </div>
      <Gains gains={gains} />
      <div>
        <Cta tier={requiredTier} href={href} size="md" />
      </div>
    </section>
  );
}
