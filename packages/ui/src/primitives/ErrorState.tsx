"use client";

import { CircleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";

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
