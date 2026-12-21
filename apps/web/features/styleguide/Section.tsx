import type { ReactNode } from "react";

export interface SectionProps {
  readonly id: string;
  readonly title: string;
  readonly intro?: string;
  readonly children: ReactNode;
}

export function Section({ id, title, intro, children }: SectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className="scroll-mt-6 border-t border-border pt-10">
      <h2 id={`${id}-title`} className="mb-2">
        {title}
      </h2>
      {intro ? <p className="mb-6 max-w-prose text-text-muted">{intro}</p> : null}
      {children}
    </section>
  );
}
