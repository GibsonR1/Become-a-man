import { cn } from "../lib/cn";
import { Badge } from "../primitives/Badge";

export interface Testimonial {
  readonly quote: string;
  readonly name: string;
  /** For example "Member since March, Core". */
  readonly detail?: string;
}

export interface TestimonialStripProps {
  readonly title?: string;
  /** Real, consented testimonials only (docs/QUESTIONS.md Q26). Empty renders nothing. */
  readonly items: readonly Testimonial[];
  /** Development sample data: labelled "Sample" on every card. */
  readonly sample?: boolean;
  readonly className?: string;
}

/** Member testimonials. With none, the section is not rendered at all. */
export function TestimonialStrip({
  title = "From the brotherhood",
  items,
  sample = false,
  className,
}: TestimonialStripProps) {
  if (items.length === 0) return null;
  return (
    <section className={cn("flex flex-col gap-6 py-12 md:py-16", className)}>
      <h2>{title}</h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li key={`${item.name}-${item.quote.slice(0, 16)}`}>
            <figure className="flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-5">
              {sample ? (
                <Badge tone="warning" appearance="soft" className="self-start">
                  Sample
                </Badge>
              ) : null}
              <blockquote className="flex-1 text-body-lg text-text">
                <p>“{item.quote}”</p>
              </blockquote>
              <figcaption className="text-body-sm">
                <span className="font-semibold text-text">{item.name}</span>
                {item.detail ? <span className="block text-text-muted">{item.detail}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
