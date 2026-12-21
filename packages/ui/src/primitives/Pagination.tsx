import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";

export interface PaginationProps {
  readonly page: number;
  readonly pageCount: number;
  /** Builds the link for a page, so pages are real links (shareable, work without JavaScript). */
  readonly hrefFor: (page: number) => string;
  readonly label?: string;
  readonly className?: string;
}

/** Page numbers to show: first, last, and the current page with its neighbours. 0 marks a gap. */
export function pageWindow(page: number, pageCount: number): number[] {
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  const out: number[] = [];
  for (const p of sorted) {
    const prev = out.at(-1);
    if (prev !== undefined && p - prev > 1) out.push(0);
    out.push(p);
  }
  return out;
}

const ITEM =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md px-3 font-semibold text-text no-underline hover:bg-surface-raised";

/** Previous, page numbers and next. The current page is marked; the ends are disabled. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
  label = "Pagination",
  className,
}: PaginationProps) {
  if (pageCount <= 1) return null;
  const atStart = page <= 1;
  const atEnd = page >= pageCount;
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {atStart ? (
            <span
              aria-disabled="true"
              className={cn(ITEM, "cursor-not-allowed opacity-70 hover:bg-transparent")}
            >
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
              Previous
            </span>
          ) : (
            <a href={hrefFor(page - 1)} className={ITEM} rel="prev">
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
              Previous
            </a>
          )}
        </li>
        {pageWindow(page, pageCount).map((p, index) =>
          p === 0 ? (
            <li key={`gap-${String(index)}`} aria-hidden="true" className="px-2 text-text-muted">
              …
            </li>
          ) : (
            <li key={p}>
              <a
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${String(p)}`}
                className={cn(
                  ITEM,
                  "numeric",
                  p === page && "bg-accent text-on-accent hover:bg-accent-hover",
                )}
              >
                {p}
              </a>
            </li>
          ),
        )}
        <li>
          {atEnd ? (
            <span
              aria-disabled="true"
              className={cn(ITEM, "cursor-not-allowed opacity-70 hover:bg-transparent")}
            >
              Next
              <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </span>
          ) : (
            <a href={hrefFor(page + 1)} className={ITEM} rel="next">
              Next
              <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </a>
          )}
        </li>
      </ul>
    </nav>
  );
}
