import type {
  CreateForgeApplicationInput,
  CreateLeadInput,
  ForgeApplication,
  Lead,
  Profile,
  Report,
  Subscription,
  TierKey,
} from "@bam/core";
import type { Page, PageRequest } from "../types";

export interface LeadRepository {
  /** Saves a lead; the same email again returns the existing lead (`conflict` is not raised). */
  create(input: CreateLeadInput): Promise<Lead>;
}

export interface ForgeRepository {
  apply(userId: string | null, input: CreateForgeApplicationInput): Promise<ForgeApplication>;
  mine(userId: string): Promise<ForgeApplication[]>;
}

export interface AdminOverview {
  readonly members: number;
  readonly payingMembers: number;
  readonly byTier: Readonly<Record<TierKey, number>>;
  /** Monthly recurring revenue in USD. */
  readonly mrr: number;
  readonly activeLast30Days: number;
}

/** What an admin may see about a member: never journal, coach or AI memory content. */
export interface MemberSummary {
  readonly profile: Pick<
    Profile,
    "id" | "displayName" | "rank" | "xp" | "role" | "createdAt" | "onboardingCompletedAt"
  >;
  readonly subscription: Pick<Subscription, "tier" | "status" | "source">;
}

export interface AdminRepository {
  overview(actorId: string): Promise<AdminOverview>;
  members(
    actorId: string,
    page?: PageRequest & { readonly query?: string },
  ): Promise<Page<MemberSummary>>;
  applications(actorId: string): Promise<ForgeApplication[]>;
  setApplicationStatus(
    actorId: string,
    id: string,
    status: ForgeApplication["status"],
    notes?: string,
  ): Promise<ForgeApplication>;
  reports(actorId: string): Promise<Report[]>;
  resolveReport(actorId: string, id: string, status: "actioned" | "dismissed"): Promise<Report>;
}
