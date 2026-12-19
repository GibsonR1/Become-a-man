import { LoaderCircle } from "lucide-react";
import { cn } from "../lib/cn";

const SIZE = { sm: "size-4", md: "size-5", lg: "size-8" } as const;

export interface SpinnerProps {
  readonly size?: keyof typeof SIZE;
  /** What is loading, for screen readers. Pass null when a parent already announces it. */
  readonly label?: string | null;
  readonly className?: string;
}

/** Inline loading indicator. It stops spinning when reduced motion is on. */
export function Spinner({ size = "md", label = "Loading", className }: SpinnerProps) {
  const icon = (
    <LoaderCircle
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn("animate-spin motion-reduce:animate-none", SIZE[size], className)}
    />
  );
  if (label === null) return icon;
  return (
    <span role="status" className="inline-flex items-center">
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}
