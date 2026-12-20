import { Calculator } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface CalculatorResultItem {
  readonly label: string;
  readonly value: ReactNode;
  /** A short explanation under the number. */
  readonly hint?: string;
}

export interface CalculatorResultProps {
  readonly title: string;
  readonly items: readonly CalculatorResultItem[];
  readonly className?: string;
}

/** A calculator's answer as a labelled list; until there are inputs, it says what to do. */
export function CalculatorResult({ title, items, className }: CalculatorResultProps) {
  return (
    <section
      aria-label={title}
      aria-live="polite"
      className={cn("rounded-lg border border-border bg-surface p-4 md:p-5", className)}
    >
      <h3 className="mb-3 text-h4">{title}</h3>
      {items.length === 0 ? (
        <p className="flex items-center gap-2 text-body-sm text-text-muted">
          <Calculator aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
          Fill in the form to see your numbers.
        </p>
      ) : (
        <dl className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-0.5 rounded-md bg-surface-raised p-3"
            >
              <dt className="text-body-sm text-text-muted">{item.label}</dt>
              <dd className="text-h3 font-semibold text-text numeric">{item.value}</dd>
              {item.hint ? <dd className="text-body-sm text-text-muted">{item.hint}</dd> : null}
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
