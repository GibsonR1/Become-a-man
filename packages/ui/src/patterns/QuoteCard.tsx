import { Quote } from "lucide-react";
import { cn } from "../lib/cn";

export interface QuoteCardProps {
  readonly quote: string;
  readonly author: string;
  /** Book, speech or passage, for example "Meditations, Book 5". */
  readonly source?: string;
  /** large is the Daily Code on the dashboard. */
  readonly variant?: "default" | "large";
  readonly className?: string;
}

/** A quote with attribution, as a figure with blockquote and figcaption. */
export function QuoteCard({
  quote,
  author,
  source,
  variant = "default",
  className,
}: QuoteCardProps) {
  const large = variant === "large";
  return (
    <figure
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-surface",
        large ? "p-6 md:p-8" : "p-4 md:p-5",
        className,
      )}
    >
      <Quote
        aria-hidden="true"
        className={cn("text-accent-text", large ? "size-8" : "size-5")}
        strokeWidth={1.75}
      />
      <blockquote
        className={cn("text-text", large ? "font-display text-h2 uppercase" : "text-body-lg")}
      >
        <p>{quote}</p>
      </blockquote>
      <figcaption className="text-body-sm text-text-muted">
        <span className="font-semibold text-text">{author}</span>
        {source ? (
          <>
            , <cite>{source}</cite>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
