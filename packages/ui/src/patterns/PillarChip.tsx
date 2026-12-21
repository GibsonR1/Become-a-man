"use client";

import { PILLAR_NAMES, type PillarKey } from "@bam/core";
import { Check } from "lucide-react";
import type { MouseEvent } from "react";
import { PILLAR_ICONS } from "../brand/pillar-icons";
import { cn } from "../lib/cn";

const MARK: Readonly<Record<PillarKey, string>> = {
  mind: "bg-pillar-mind",
  strength: "bg-pillar-strength",
  character: "bg-pillar-character",
  connection: "bg-pillar-connection",
  mission: "bg-pillar-mission",
  spirit: "bg-pillar-spirit",
};

const ICON: Readonly<Record<PillarKey, string>> = {
  mind: "text-pillar-mind",
  strength: "text-pillar-strength",
  character: "text-pillar-character",
  connection: "text-pillar-connection",
  mission: "text-pillar-mission",
  spirit: "text-pillar-spirit",
};

export interface PillarChipProps {
  readonly pillar: PillarKey;
  /** Makes it a filter toggle (aria-pressed). Without it, the chip is a static label. */
  readonly onSelectedChange?: (selected: boolean) => void;
  readonly selected?: boolean;
  /** Stays focusable and announced (aria-disabled), like other disabled controls. */
  readonly disabled?: boolean;
  readonly className?: string;
}

const BASE =
  "inline-flex items-center gap-1.5 rounded-full border px-3 text-body-sm font-semibold whitespace-nowrap";

/** A pillar's colour mark, icon and name. The colour is never the only cue. */
export function PillarChip({
  pillar,
  onSelectedChange,
  selected = false,
  disabled = false,
  className,
}: PillarChipProps) {
  const Icon = PILLAR_ICONS[pillar];
  const content = (
    <>
      <span aria-hidden="true" className={cn("size-2 rounded-full", MARK[pillar])} />
      <Icon aria-hidden="true" className={cn("size-4", ICON[pillar])} strokeWidth={1.75} />
      {PILLAR_NAMES[pillar]}
      {onSelectedChange && selected ? (
        <Check aria-hidden="true" className="size-4 text-text" strokeWidth={2.5} />
      ) : null}
    </>
  );

  if (!onSelectedChange) {
    return (
      <span className={cn(BASE, "min-h-8 border-border bg-surface text-text", className)}>
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-disabled={disabled || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onSelectedChange(!selected);
      }}
      className={cn(
        BASE,
        "min-h-10 cursor-pointer transition-[background-color,border-color] duration-(--duration-fast) ease-standard",
        selected
          ? "border-accent-graphic bg-surface-raised text-text"
          : "border-border-input bg-transparent text-text hover:bg-surface-raised",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-70 aria-disabled:hover:bg-transparent",
        className,
      )}
    >
      {content}
    </button>
  );
}
