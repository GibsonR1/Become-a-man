import { FLAGS, type FlagKey } from "@bam/core";
import type { DataSource } from "@bam/db";
import { EmptyState, PageHeader } from "@bam/ui";
import { Hammer } from "lucide-react";
import { notFound } from "next/navigation";
import { resolveDataSourceKind } from "@/lib/data-source-config";
import { getDataSource } from "@/lib/data-source";
import { getSession } from "@/lib/session";

export interface SectionStubProps {
  readonly title: string;
  readonly description?: string;
  readonly flag: FlagKey;
  /** The part that builds this page. */
  readonly part: number;
  /** A representative data call, so the slow and error scenarios show this section's states. */
  readonly probe?: (ds: DataSource, userId: string) => Promise<unknown>;
}

/**
 * The placeholder for a section that a later part builds. It renders only on mock data while
 * the feature is not wired; with real data it is a 404, and the navigation hides it (Q18).
 */
export async function SectionStub({ title, description, flag, part, probe }: SectionStubProps) {
  const kind = resolveDataSourceKind(process.env);
  const wired = FLAGS.find((candidate) => candidate.key === flag)?.wired ?? false;
  if (kind !== "mock" || wired) notFound();
  if (probe) {
    const session = await getSession();
    if (session) await probe(await getDataSource(), session.userId);
  }
  return (
    <>
      <PageHeader title={title} {...(description ? { description } : {})} />
      <EmptyState
        icon={Hammer}
        title={`This section is built in Part ${String(part)}.`}
        body="You're seeing the shell on mock data while the front end is built."
        className="mt-6"
      />
    </>
  );
}
