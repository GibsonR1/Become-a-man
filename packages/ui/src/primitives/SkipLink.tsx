import { cn } from "../lib/cn";

export interface SkipLinkProps {
  /** The id of the main content, with #. */
  readonly href?: string;
  readonly children?: string;
  readonly className?: string;
}

/** The first link on every page. Hidden until it receives focus, then shown top left. */
export function SkipLink({
  href = "#main",
  children = "Skip to main content",
  className,
}: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "sr-only rounded-md bg-surface font-semibold text-text no-underline shadow-popover",
        // Padding only once visible, so the hidden link is a true 1 px screen-reader-only box.
        "focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-(--z-toast) focus:px-4 focus:py-3",
        className,
      )}
    >
      {children}
    </a>
  );
}
