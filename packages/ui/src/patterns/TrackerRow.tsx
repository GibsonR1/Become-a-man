"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { ConfirmDialog } from "../primitives/Dialog";
import { IconButton } from "../primitives/IconButton";
import { Spinner } from "../primitives/Spinner";
import { formatLongDate, formatNumber } from "./format";

export interface TrackerRowProps {
  /** ISO date of the entry. */
  readonly date: string;
  /** What was measured, for example "Sleep". */
  readonly metric: string;
  readonly value: number;
  readonly unit: string;
  readonly notes?: string;
  readonly onEdit: () => void;
  /** Runs after the member confirms. */
  readonly onDelete: () => void;
  /** editing: the row is open in an editor; deleting: the delete is saving. */
  readonly state?: "idle" | "editing" | "deleting";
  readonly className?: string;
}

/** One logged entry with edit and delete. Delete always asks first. */
export function TrackerRow({
  date,
  metric,
  value,
  unit,
  notes,
  onEdit,
  onDelete,
  state = "idle",
  className,
}: TrackerRowProps) {
  const [confirming, setConfirming] = useState(false);
  const when = formatLongDate(date);
  const deleting = state === "deleting";

  return (
    <div
      data-state={state}
      aria-busy={deleting || undefined}
      className={cn(
        "flex items-center gap-3 rounded-md border bg-surface px-3 py-2.5",
        state === "editing" ? "border-accent-graphic" : "border-border",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-text numeric">
            {formatNumber(value)} {unit}
          </span>
          <span className="text-body-sm text-text-muted">
            {metric} · {when}
          </span>
        </span>
        {notes ? <span className="truncate text-body-sm text-text-muted">{notes}</span> : null}
        {state === "editing" ? (
          <span className="text-caption font-semibold text-accent-text">Editing</span>
        ) : null}
      </div>
      {deleting ? (
        <Spinner size="sm" label={`Deleting the ${metric} entry for ${when}`} />
      ) : (
        <div className="flex shrink-0 gap-1">
          <IconButton label={`Edit ${metric} for ${when}`} icon={<Pencil />} onClick={onEdit} />
          <IconButton
            label={`Delete ${metric} for ${when}`}
            icon={<Trash2 />}
            onClick={() => {
              setConfirming(true);
            }}
          />
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this entry?"
        description={`${metric}, ${formatNumber(value)} ${unit} on ${when}. This can't be undone.`}
        confirmLabel="Delete entry"
        destructive
        onConfirm={onDelete}
      />
    </div>
  );
}
