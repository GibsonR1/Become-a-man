import { Fragment } from "react";
import { cn } from "../lib/cn";

export interface KbdProps {
  /** Keys pressed together, for example ["Ctrl", "K"]. */
  readonly keys: readonly string[];
  readonly className?: string;
}

/** A keyboard shortcut hint. */
export function Kbd({ keys, className }: KbdProps) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-body-sm text-text-muted", className)}>
      {keys.map((key, index) => (
        <Fragment key={key}>
          {index > 0 ? <span aria-hidden="true">+</span> : null}
          <kbd className="rounded-sm border border-border-input bg-surface-raised px-1.5 font-sans text-caption text-text">
            {key}
          </kbd>
        </Fragment>
      ))}
    </span>
  );
}
