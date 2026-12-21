"use client";

import { ErrorState } from "@bam/ui";

type ErrorPageProps = Readonly<{
  error: Error & { digest?: string };
  retry: () => void;
}>;

/** The last-resort error page for anything without a closer error boundary. */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  return (
    <main id="main" className="mx-auto max-w-prose px-4 md:px-6">
      <ErrorState
        variant="full-page"
        title="Something went wrong"
        body={
          <>
            This page couldn&apos;t load. Try again, and if it keeps failing, come back later.
            {error.digest ? (
              <span className="mt-2 block text-body-sm text-text-subtle">
                Error reference: {error.digest}
              </span>
            ) : null}
          </>
        }
        onRetry={retry}
      />
    </main>
  );
}
