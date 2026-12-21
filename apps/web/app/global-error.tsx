"use client";

import "./globals.css";

type GlobalErrorProps = Readonly<{ retry: () => void }>;

/** Replaces the root layout if it fails, so it brings its own <html> and plain styles. */
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <main id="main" className="mx-auto max-w-prose px-4 py-16">
          <h1>Something went wrong</h1>
          <p className="mt-4 text-text-muted">
            The academy couldn&apos;t load. Try again in a moment.
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-md bg-accent px-4 font-semibold text-on-accent hover:bg-accent-hover"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
