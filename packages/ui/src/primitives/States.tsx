import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Skeleton } from "./Skeleton";

export interface EmptyStateProps {
  readonly icon?: LucideIcon;
  /** Say what is missing: "No habits yet." */
  readonly title: string;
  /** Say what to do next: "Add the one habit you'll keep this week." */
  readonly body?: ReactNode;
  /** One clear next step (a Button or link). */
  readonly action?: ReactNode;
  readonly variant?: "default" | "compact";
  readonly className?: string;
}

/** Nothing here yet, and the next step to take (docs/BUILD_PLAN.md §6.8). */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  body,
  action,
  variant = "default",
  className,
}: EmptyStateProps) {
  const compact = variant === "compact";
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-border-input text-center",
        compact ? "p-4" : "p-8",
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("text-text-muted", compact ? "size-6" : "size-10")}
        strokeWidth={1.5}
      />
      <p className={cn("font-semibold text-text", !compact && "text-h4")}>{title}</p>
      {body ? <div className="max-w-prose text-text-muted">{body}</div> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}

export interface LoadingStateProps {
  /** What is loading, for screen readers: "Loading your habits". */
  readonly label: string;
  /** Skeletons shaped like the content. Defaults to three text lines. */
  readonly skeleton?: ReactNode;
  readonly className?: string;
}

/** A region that is loading: skeletons for the eye, a label and aria-busy for screen readers. */
export function LoadingState({ label, skeleton, className }: LoadingStateProps) {
  return (
    <div role="status" aria-busy="true" className={cn("flex flex-col gap-3", className)}>
      <span className="sr-only">{label}</span>
      {skeleton ?? (
        <>
          <Skeleton shape="text" className="w-2/3" />
          <Skeleton shape="text" />
          <Skeleton shape="text" className="w-5/6" />
        </>
      )}
    </div>
  );
}

export { DEFAULT_ERROR_BODY, ErrorState, type ErrorStateProps } from "./ErrorState";
