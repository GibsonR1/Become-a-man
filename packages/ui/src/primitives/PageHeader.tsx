import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface Crumb {
  readonly label: string;
  /** Omit for the current page (the last crumb). */
  readonly href?: string;
}

export interface PageHeaderProps {
  readonly title: string;
  readonly description?: ReactNode;
  /** Buttons for the page (one primary at most). */
  readonly actions?: ReactNode;
  readonly breadcrumb?: readonly Crumb[];
  /** Compact uses a smaller title, for dense app pages. */
  readonly variant?: "default" | "compact";
  /**
   * Heading level of the title. Always 1 on a real page (one h1 per page); 2 only when the
   * header is shown inside another page, such as the styleguide.
   */
  readonly level?: 1 | 2;
  readonly className?: string;
}

/** The page's h1, description, actions and optional breadcrumb trail. One per page. */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  variant = "default",
  level = 1,
  className,
}: PageHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <header className={cn("flex flex-col gap-3 pb-6", className)}>
      {breadcrumb && breadcrumb.length > 0 ? (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-body-sm text-text-muted">
            {breadcrumb.map((crumb, index) => (
              <li key={`${crumb.label}-${String(index)}`} className="flex items-center gap-1">
                {index > 0 ? (
                  <ChevronRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
                ) : null}
                {crumb.href ? (
                  <a
                    href={crumb.href}
                    className="inline-flex min-h-6 items-center text-text-muted underline underline-offset-4 hover:text-text"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span aria-current="page" className="text-text">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-prose flex-col gap-2">
          <Heading className={variant === "compact" ? "text-h2" : "text-h1"}>{title}</Heading>
          {description ? <div className="text-body-lg text-text-muted">{description}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
