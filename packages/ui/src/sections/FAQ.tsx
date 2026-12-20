import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Accordion } from "../primitives/Accordion";

export interface FAQItem {
  readonly question: string;
  readonly answer: ReactNode;
}

export interface FAQProps {
  readonly title?: string;
  readonly items: readonly FAQItem[];
  readonly className?: string;
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Questions and answers, built on Accordion (each question is a real h3 heading). */
export function FAQ({ title = "Questions", items, className }: FAQProps) {
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      <h2>{title}</h2>
      <Accordion
        type="multiple"
        headingLevel={3}
        items={items.map((item) => ({
          value: slug(item.question),
          title: item.question,
          content: item.answer,
        }))}
      />
    </section>
  );
}
