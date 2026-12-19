import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface LabelProps extends ComponentProps<"label"> {
  /** Shows "(required)" as text, not only a symbol. */
  readonly required?: boolean;
}

/** A form label. */
export function Label({ required = false, className, children, ...props }: LabelProps) {
  return (
    <label className={cn("text-body font-semibold text-text", className)} {...props}>
      {children}
      {required ? (
        <>
          {" "}
          <span className="font-normal text-text-muted">(required)</span>
        </>
      ) : null}
    </label>
  );
}
