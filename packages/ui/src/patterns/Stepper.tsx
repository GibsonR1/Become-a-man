import { cn } from "../lib/cn";

export interface StepperProps {
  readonly total: number;
  /** The current step, from 1. */
  readonly current: number;
  /** The current step's name, for example "Your values". */
  readonly stepLabel?: string;
  /** Names the flow, for example "Man Profile quiz". */
  readonly label: string;
  readonly variant?: "bar" | "dots";
  readonly className?: string;
}

/** Progress through a multi-step flow: "Step 3 of 12" in words and as a progress value. */
export function Stepper({
  total,
  current,
  stepLabel,
  label,
  variant = "bar",
  className,
}: StepperProps) {
  const step = Math.min(Math.max(1, current), Math.max(1, total));
  const text = `Step ${String(step)} of ${String(total)}`;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="flex flex-wrap justify-between gap-2 text-body-sm">
        <span className="font-semibold text-text">{text}</span>
        {stepLabel ? <span className="text-text-muted">{stepLabel}</span> : null}
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={stepLabel ? `${text}: ${stepLabel}` : text}
      >
        {variant === "bar" ? (
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-raised">
            <div
              className="h-full rounded-full bg-accent-graphic transition-[width] duration-(--duration-slow) ease-standard"
              style={{ width: `${String((step / total) * 100)}%` }}
            />
          </div>
        ) : (
          <ol className="flex flex-wrap gap-1.5" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <li
                key={i}
                data-state={i + 1 < step ? "complete" : i + 1 === step ? "current" : "upcoming"}
                className={cn(
                  "h-2 rounded-full transition-[width,background-color] duration-(--duration-base)",
                  i + 1 < step && "w-2 bg-accent-graphic",
                  i + 1 === step && "w-6 bg-accent-graphic",
                  i + 1 > step && "w-2 bg-border-input",
                )}
              />
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
