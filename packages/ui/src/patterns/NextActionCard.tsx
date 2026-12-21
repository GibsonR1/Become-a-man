import { Check, Plus } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";

export interface NextActionCardProps {
  /** The one concrete action the coach suggests. */
  readonly action: string;
  readonly onAddToToday: () => void;
  readonly added?: boolean;
  readonly className?: string;
}

/** The coach's "one concrete next action", with a button to put it on Today. */
export function NextActionCard({
  action,
  onAddToToday,
  added = false,
  className,
}: NextActionCardProps) {
  return (
    <section
      aria-label="Your next action"
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-accent-graphic bg-surface p-4 md:flex-row md:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-overline text-accent-text">Your next action</span>
        <p className="font-semibold text-text">{action}</p>
      </div>
      {added ? (
        <p
          className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-success"
          role="status"
        >
          <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
          Added to today
        </p>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Plus aria-hidden="true" />}
          onClick={onAddToToday}
        >
          Add to today
        </Button>
      )}
    </section>
  );
}
