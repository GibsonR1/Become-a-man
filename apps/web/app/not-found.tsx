import { buttonVariants } from "@bam/ui";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-prose px-4 py-16 md:px-6">
      <h1>Page not found</h1>
      <p className="mt-4 text-body-lg text-text-muted">
        This page doesn&apos;t exist. Head back to your dashboard.
      </p>
      <div className="mt-8 flex flex-col gap-3 md:flex-row">
        <Link href="/app" className={buttonVariants({ variant: "primary" })}>
          Go to your dashboard
        </Link>
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
