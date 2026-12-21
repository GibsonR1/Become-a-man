import {
  CreateForgeApplicationInput,
  CreateLeadInput,
  TIER_KEYS,
  TIER_PRICES,
  type TierKey,
} from "@bam/core";
import { DataError } from "../../errors";
import type {
  AdminRepository,
  ForgeRepository,
  LeadRepository,
  MemberSummary,
} from "../../repositories";
import { found, newId, now, paginate, parse, replace, type MockContext } from "../context";

export function leadRepository({ store }: MockContext): LeadRepository {
  return {
    create(input) {
      const data = parse(CreateLeadInput, input);
      const existing = store.leads.find((l) => l.email === data.email);
      if (existing) return Promise.resolve(existing);
      const lead = {
        id: newId(store, "lead"),
        email: data.email,
        source: data.source,
        quizResult: data.quizResult ?? null,
        consent: data.consent,
        createdAt: now(store),
      };
      store.leads.push(lead);
      return Promise.resolve(lead);
    },
  };
}

export function forgeRepository({ store }: MockContext): ForgeRepository {
  return {
    apply(userId, input) {
      const data = parse(CreateForgeApplicationInput, input);
      const at = now(store);
      const application = {
        id: newId(store, "forge-application"),
        userId,
        ...data,
        status: "new" as const,
        notes: null,
        createdAt: at,
        updatedAt: at,
      };
      store.forgeApplications.push(application);
      return Promise.resolve(application);
    },
    mine(userId) {
      return Promise.resolve(
        store.forgeApplications
          .filter((a) => a.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    },
  };
}

/** Admin reads never include journal, coach or AI memory content. */
export function adminRepository({ store }: MockContext): AdminRepository {
  const requireAdmin = (actorId: string) => {
    const actor = store.profiles.find((p) => p.id === actorId);
    if (actor?.role !== "admin") throw new DataError("forbidden", "Admins only.");
  };
  const requireModerator = (actorId: string) => {
    const actor = store.profiles.find((p) => p.id === actorId);
    if (actor?.role !== "admin" && actor?.role !== "moderator")
      throw new DataError("forbidden", "Moderators only.");
  };
  const summaryOf = (profile: (typeof store.profiles)[number]): MemberSummary => {
    const subscription = store.subscriptions.find((s) => s.userId === profile.id);
    return {
      profile: {
        id: profile.id,
        displayName: profile.displayName,
        rank: profile.rank,
        xp: profile.xp,
        role: profile.role,
        createdAt: profile.createdAt,
        onboardingCompletedAt: profile.onboardingCompletedAt,
      },
      subscription: {
        tier: subscription?.tier ?? "free",
        status: subscription?.status ?? "active",
        source: subscription?.source ?? "manual",
      },
    };
  };

  return {
    overview(actorId) {
      requireAdmin(actorId);
      const byTier = Object.fromEntries(TIER_KEYS.map((tier) => [tier, 0])) as Record<
        TierKey,
        number
      >;
      let mrr = 0;
      for (const profile of store.profiles) {
        const subscription = store.subscriptions.find((s) => s.userId === profile.id);
        const tier = subscription?.tier ?? "free";
        byTier[tier] += 1;
        if (
          subscription &&
          tier !== "free" &&
          tier !== "forge" &&
          subscription.status === "active"
        ) {
          mrr +=
            subscription.interval === "year"
              ? TIER_PRICES[tier].yearly / 12
              : TIER_PRICES[tier].monthly;
        }
      }
      const since = new Date(store.today.getTime() - 30 * 86_400_000).toISOString().slice(0, 10);
      const active = new Set(
        store.habitLogs.filter((l) => l.done && l.date >= since).map((l) => l.userId),
      );
      return Promise.resolve({
        members: store.profiles.length,
        payingMembers: store.profiles.length - byTier.free,
        byTier,
        mrr: Math.round(mrr * 100) / 100,
        activeLast30Days: active.size,
      });
    },
    members(actorId, page = {}) {
      requireAdmin(actorId);
      const text = page.query?.trim().toLowerCase();
      const rows = store.profiles
        .filter((p) => !text || p.displayName.toLowerCase().includes(text))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
        .map(summaryOf);
      return Promise.resolve(paginate(rows, page.cursor, page.limit));
    },
    applications(actorId) {
      requireAdmin(actorId);
      return Promise.resolve(
        [...store.forgeApplications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    },
    setApplicationStatus(actorId, id, status, notes) {
      requireAdmin(actorId);
      const row = found(
        store.forgeApplications.find((a) => a.id === id),
        "application",
      );
      return Promise.resolve(
        replace(store.forgeApplications, row, {
          ...row,
          status,
          notes: notes ?? row.notes,
          updatedAt: now(store),
        }),
      );
    },
    reports(actorId) {
      requireModerator(actorId);
      return Promise.resolve(
        [...store.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    },
    resolveReport(actorId, id, status) {
      requireModerator(actorId);
      const row = found(
        store.reports.find((r) => r.id === id),
        "report",
      );
      return Promise.resolve(
        replace(store.reports, row, {
          ...row,
          status,
          resolvedBy: actorId,
          resolvedAt: now(store),
        }),
      );
    },
  };
}
