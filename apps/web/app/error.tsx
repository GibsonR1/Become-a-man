"use client";

type ErrorPageProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="mx-auto max-w-prose px-4 py-12 md:px-6">
      <h1>Something went wrong</h1>
      <p role="alert" className="mt-4 text-text-muted">
        This page could not load. Try again, and if it keeps failing, come back later.
      </p>
      {error.digest ? (
        <p className="mt-2 text-body-sm text-text-subtle">Error reference: {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex min-h-11 items-center rounded-md bg-accent px-4 font-semibold text-on-accent hover:bg-accent-hover"
      >
        Try again
      </button>
    </main>
  );
}
