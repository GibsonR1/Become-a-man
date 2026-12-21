import { SkipLink, Wordmark } from "@bam/ui";
import Link from "next/link";
import type { ReactNode } from "react";

/** Sign-up and log-in: a centred card with the emblem on a dark, textured background. */
export function AuthShell({ children }: { readonly children: ReactNode }) {
  return (
    <div
      className="flex min-h-dvh flex-col items-center bg-bg [background-image:repeating-linear-gradient(135deg,var(--bam-color-surface)_0_1px,transparent_1px_14px)] px-4 py-10"
      data-shell="auth"
    >
      <SkipLink />
      <header className="mb-8">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-sm no-underline">
          <Wordmark size={30} />
          {/* The name comes from the visible wordmark (WCAG 2.5.3), plus where it goes. */}
          <span className="sr-only">, home</span>
        </Link>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-lg focus:outline-none md:p-8"
      >
        {children}
      </main>
    </div>
  );
}
