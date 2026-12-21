import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Alert } from "../primitives/Alert";
import { formatLongDate } from "../patterns/format";
import { Prose } from "./Prose";

export interface LegalLayoutProps {
  readonly title: string;
  /** ISO date of the last change. */
  readonly updated: string;
  /** Not yet reviewed by a lawyer: shows the draft banner (Part 62 removes it). */
  readonly draft?: boolean;
  readonly headingLevel?: 1 | 2;
  readonly children: ReactNode;
  readonly className?: string;
}

/** A legal page: title, last-updated date, the draft banner when needed, and prose. */
export function LegalLayout({
  title,
  updated,
  draft = false,
  headingLevel = 1,
  children,
  className,
}: LegalLayoutProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <article className={cn("flex flex-col gap-6 py-10", className)}>
      <header className="flex flex-col gap-2">
        <Heading>{title}</Heading>
        <p className="text-body-sm text-text-muted">
          Last updated <time dateTime={updated}>{formatLongDate(updated)}</time>
        </p>
      </header>
      {draft ? (
        <Alert tone="warning" title="Draft">
          This text is waiting for legal review. It describes how the academy works today, but it is
          not final.
        </Alert>
      ) : null}
      <Prose>{children}</Prose>
    </article>
  );
}
