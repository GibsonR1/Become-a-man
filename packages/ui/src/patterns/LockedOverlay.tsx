import { TIER_NAMES, type TierKey } from "@bam/core";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { UpgradePrompt, type UpgradePromptProps } from "./UpgradePrompt";

export interface LockedOverlayProps {
  readonly requiredTier: TierKey;
  /** A preview of the gated content. It is blurred and inert: never focusable or read. */
  readonly children: ReactNode;
  readonly upgrade: Omit<UpgradePromptProps, "requiredTier" | "variant">;
  /** Why it's locked, under the heading. */
  readonly reason?: string;
  readonly variant?: "inline" | "full";
  readonly className?: string;
}

/** Covers gated content with "<Tier> unlocks this" and an upgrade prompt. */
export function LockedOverlay({
  requiredTier,
  children,
  upgrade,
  reason,
  variant = "inline",
  className,
}: LockedOverlayProps) {
  const tier = TIER_NAMES[requiredTier];
  return (
    // Preview and lock share one grid cell, so the box is as tall as whichever is taller and
    // the lock card is never clipped on a small screen.
    <div
      className={cn("grid overflow-hidden rounded-lg", variant === "full" && "min-h-96", className)}
    >
      <div
        inert
        className="pointer-events-none col-start-1 row-start-1 blur-sm select-none"
        data-testid="locked-content"
      >
        {children}
      </div>
      <div className="relative z-10 col-start-1 row-start-1 grid place-items-center bg-bg/80 p-4">
        <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-popover">
          <p className="flex items-center gap-2 text-h4 font-semibold">
            <Lock aria-hidden="true" className="size-5 text-accent-text" strokeWidth={2} />
            {tier} unlocks this
          </p>
          {reason ? <p className="text-body-sm text-text-muted">{reason}</p> : null}
          <UpgradePrompt requiredTier={requiredTier} variant="inline" {...upgrade} />
        </div>
      </div>
    </div>
  );
}
