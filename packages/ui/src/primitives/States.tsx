"use client";

import { CircleAlert, Inbox, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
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

export const DEFAULT_ERROR_BODY = "We couldn’t load this. Check your connection and try again.";

export interface ErrorStateProps {
  readonly title?: string;
  readonly body?: ReactNode;
  /** Retry the load. While its promise is pending the button shows a loading state. */
  readonly onRetry?: () => unknown;
  readonly variant?: "default" | "compact" | "full-page";
  readonly className?: string;
}

/** Something failed to load: what happened and what to do. Never blames the member. */
export function ErrorState({
  title = "Something went wrong",
  body = DEFAULT_ERROR_BODY,
  onRetry,
  variant = "default",
  className,
}: ErrorStateProps) {
  const [retrying, setRetrying] = useState(false);
  const compact = variant === "compact";
  const TitleTag = variant === "full-page" ? "h1" : "p";
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 text-center",
        compact ? "rounded-md border border-danger p-4" : "rounded-lg border border-danger p-8",
        variant === "full-page" && "min-h-[60dvh] justify-center border-0",
        className,
      )}
    >
      <CircleAlert
        aria-hidden="true"
        className={cn("text-danger", compact ? "size-6" : "size-10")}
        strokeWidth={1.5}
      />
      <TitleTag
        className={cn("font-semibold text-text", !compact && variant !== "full-page" && "text-h4")}
      >
        {title}
      </TitleTag>
      <div className="max-w-prose text-text-muted">{body}</div>
      {onRetry ? (
        <Button
          variant="secondary"
          size={compact ? "sm" : "md"}
          loading={retrying}
          onClick={() => {
            setRetrying(true);
            void Promise.resolve(onRetry()).finally(() => {
              setRetrying(false);
            });
          }}
        >
          Try again
        </Button>
      ) : null}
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
