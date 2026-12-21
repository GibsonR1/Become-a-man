import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type VisuallyHiddenProps = ComponentProps<"span">;

/** Text for screen readers only. It stays in the accessibility tree but takes no space. */
export function VisuallyHidden({ className, ...props }: VisuallyHiddenProps) {
  return <span className={cn("sr-only", className)} {...props} />;
}
