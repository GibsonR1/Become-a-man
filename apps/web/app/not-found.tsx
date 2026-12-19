import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="mx-auto max-w-prose px-4 py-12 md:px-6">
      <h1>Page not found</h1>
      <p className="mt-4 text-text-muted">This page does not exist or has moved.</p>
      <p className="mt-6">
        <Link href="/">Go to the home page</Link>
      </p>
    </main>
  );
}
