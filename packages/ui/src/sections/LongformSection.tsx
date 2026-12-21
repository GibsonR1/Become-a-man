import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Prose } from "./Prose";

export interface LongformSectionProps {
  readonly eyebrow?: string;
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
}

/** A sales-page text block (Forge): eyebrow, heading and long-form prose. */
export function LongformSection({ eyebrow, title, children, className }: LongformSectionProps) {
  return (
    <section className={cn("flex flex-col gap-4 py-12 md:py-16", className)}>
      {eyebrow ? <p className="text-overline text-accent-text">{eyebrow}</p> : null}
      <h2 className="max-w-3xl">{title}</h2>
      <Prose>{children}</Prose>
    </section>
  );
}
