"use client";

type ErrorPageProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p role="alert">
        This page could not load. Try again, and if it keeps failing, come back later.
      </p>
      {error.digest ? <p>Error reference: {error.digest}</p> : null}
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
