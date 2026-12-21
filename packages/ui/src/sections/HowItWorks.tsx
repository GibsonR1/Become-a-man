import { cn } from "../lib/cn";

export interface HowItWorksStep {
  readonly title: string;
  readonly body: string;
}

export interface HowItWorksProps {
  readonly title: string;
  /** Three or four steps. */
  readonly steps: readonly HowItWorksStep[];
  readonly className?: string;
}

/** The path in three or four numbered steps. */
export function HowItWorks({ title, steps, className }: HowItWorksProps) {
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      <h2>{title}</h2>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5"
          >
            <span
              aria-hidden="true"
              className="font-display text-display-xl leading-none text-accent-text"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="text-h4">{step.title}</h3>
            <p className="text-body-sm text-text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
