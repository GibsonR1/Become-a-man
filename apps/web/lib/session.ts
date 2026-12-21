import "server-only";
import { hasTier, type TierKey } from "@bam/core";
import type { Session } from "@bam/db";
import { notFound, redirect } from "next/navigation";
import { getDataSource } from "./data-source";

/** The signed-in member, or null (docs/BUILD_PLAN.md §8 point 7). */
export async function getSession(): Promise<Session | null> {
  const ds = await getDataSource();
  return ds.auth.getSession();
}

/** The member, or a redirect to /login. */
export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** An onboarded member, or a redirect to the first onboarding step. */
export async function requireOnboarded(): Promise<Session> {
  const session = await requireUser();
  if (!session.onboarded) redirect("/onboarding/1");
  return session;
}

export interface TierDecision {
  readonly session: Session;
  readonly tier: TierKey;
  /** False means show the upgrade prompt (LockedOverlay), never the content. */
  readonly allowed: boolean;
  readonly requiredTier: TierKey;
}

/** Whether the member's tier reaches `minimum`. Pages render a lock when it doesn't. */
export async function requireTier(minimum: TierKey): Promise<TierDecision> {
  const session = await requireOnboarded();
  return {
    session,
    tier: session.tier,
    allowed: hasTier(session.tier, minimum),
    requiredTier: minimum,
  };
}

/** An admin, or a 404 (the admin area is not advertised to members). */
export async function requireAdmin(): Promise<Session> {
  const session = await requireUser();
  if (session.role !== "admin") notFound();
  return session;
}
