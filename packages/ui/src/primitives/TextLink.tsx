import { ExternalLink } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

const VARIANT = {
  inline:
    "text-accent-text underline underline-offset-4 hover:no-underline visited:text-steel-text",
  nav: "inline-flex min-h-11 items-center font-semibold text-text no-underline hover:text-accent-text",
  subtle: "text-text-muted underline underline-offset-4 hover:text-text",
} as const;

export interface TextLinkProps extends ComponentProps<"a"> {
  readonly variant?: keyof typeof VARIANT;
  /** Opens in a new tab and says so, with an icon and screen-reader text. */
  readonly external?: boolean;
  /** Render the child (for example Next's <Link>) with link styles. */
  readonly asChild?: boolean;
}

/** Inline and navigation links. Use Button for actions. */
export function TextLink({
  variant = "inline",
  external = false,
  asChild = false,
  className,
  children,
  ...props
}: TextLinkProps) {
  const classes = cn("rounded-sm", VARIANT[variant], className);
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <a
      className={classes}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
      {external ? (
        <>
          <ExternalLink
            aria-hidden="true"
            className="ml-1 inline size-4 align-[-0.125em]"
            strokeWidth={1.75}
          />{" "}
          <span className="sr-only">(opens in a new tab)</span>
        </>
      ) : null}
    </a>
  );
}
