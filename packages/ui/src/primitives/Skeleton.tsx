import { cn } from "../lib/cn";

const SHAPE = {
  text: "h-4 w-full rounded-sm",
  circle: "size-10 rounded-full",
  rect: "h-24 w-full rounded-md",
  card: "h-40 w-full rounded-lg",
} as const;

export interface SkeletonProps {
  readonly shape?: keyof typeof SHAPE;
  readonly className?: string;
}

/**
 * A loading placeholder. Hidden from screen readers: the region that is loading announces
 * it (aria-busy). It pulses, and stays still when reduced motion is on.
 */
export function Skeleton({ shape = "text", className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-shape={shape}
      className={cn(
        "animate-pulse bg-surface-raised motion-reduce:animate-none",
        SHAPE[shape],
        className,
      )}
    />
  );
}
