"use client";

import { ErrorState, LoadingState, Skeleton } from "@bam/ui";
import { useTransition } from "react";

/** A section's loading skeleton (the `slow` scenario shows it for 1.5 s). */
export function SectionLoading({ label = "Loading this section" }: { readonly label?: string }) {
  return (
    <LoadingState
      label={label}
      skeleton={
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-72 max-w-full" />
          <Skeleton shape="card" />
          <Skeleton shape="rect" />
        </div>
      }
    />
  );
}

/**
 * A section's error state with a working Retry. `retry()` (stable since Next 16.3) re-fetches the
 * server data and re-renders the boundary's children; the button shows a pending title meanwhile.
 */
export function SectionError({ retry }: { readonly retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <ErrorState
      variant="full-page"
      onRetry={() => {
        startTransition(() => {
          retry();
        });
      }}
      {...(pending ? { title: "Trying again…" } : {})}
    />
  );
}
