import {
  localDay,
  SaveDashboardLayoutInput,
  SaveManProfileInput,
  UpdateNotificationPreferencesInput,
  UpdateProfileInput,
  type PillarKey,
  type PillarScoreMap,
} from "@bam/core";
import { DataError } from "../../errors";
import type {
  AuthRepository,
  BillingRepository,
  DashboardRepository,
  ManProfileRepository,
  NotificationRepository,
  ProfileRepository,
  ScoreRepository,
} from "../../repositories";
import { defined, found, now, owned, parse, replace, type MockContext } from "../context";
import { personaUserId } from "../seed/personas";

export function authRepository({ store, persona }: MockContext): AuthRepository {
  return {
    getSession() {
      if (!persona) return Promise.resolve(null);
      const userId = personaUserId(persona);
      const profile = found(
        store.profiles.find((p) => p.id === userId),
        "member",
      );
      const subscription = store.subscriptions.find((s) => s.userId === userId);
      return Promise.resolve({
        userId,
        role: profile.role,
        tier: subscription?.tier ?? "free",
        onboarded: profile.onboardingCompletedAt !== null,
        displayName: profile.displayName,
        timezone: profile.timezone,
      });
    },
  };
}

function profileOf({ store }: MockContext, userId: string) {
  return found(
    store.profiles.find((p) => p.id === userId),
    "member",
  );
}

export function profileRepository(ctx: MockContext): ProfileRepository {
  return {
    get(userId) {
      return Promise.resolve(profileOf(ctx, userId));
    },
    update(userId, input) {
      const changes = parse(UpdateProfileInput, input);
      const profile = profileOf(ctx, userId);
      return Promise.resolve(
        replace(ctx.store.profiles, profile, {
          ...profile,
          ...defined(changes),
          updatedAt: now(ctx.store),
        }),
      );
    },
    completeOnboarding(userId) {
      const profile = profileOf(ctx, userId);
      if (!ctx.store.manProfiles.some((m) => m.userId === userId)) {
        throw new DataError("conflict", "Finish your Man Profile first.");
      }
      return Promise.resolve(
        replace(ctx.store.profiles, profile, {
          ...profile,
          onboardingCompletedAt: profile.onboardingCompletedAt ?? now(ctx.store),
        }),
      );
    },
  };
}

export function manProfileRepository({ store }: MockContext): ManProfileRepository {
  return {
    get(userId) {
      return Promise.resolve(store.manProfiles.find((m) => m.userId === userId) ?? null);
    },
    save(userId, input) {
      const data = parse(SaveManProfileInput, input);
      const next = { ...data, userId, updatedAt: now(store) };
      const existing = store.manProfiles.find((m) => m.userId === userId);
      if (existing) return Promise.resolve(replace(store.manProfiles, existing, next));
      store.manProfiles.push(next);
      return Promise.resolve(next);
    },
  };
}

export function scoreRepository({ store }: MockContext): ScoreRepository {
  return {
    history(userId, weeks) {
      const rows = store.pillarScores
        .filter((s) => s.userId === userId)
        .sort((a, b) => a.weekStart.localeCompare(b.weekStart) || a.pillar.localeCompare(b.pillar));
      const weekStarts = [...new Set(rows.map((r) => r.weekStart))].slice(-Math.max(1, weeks));
      return Promise.resolve(rows.filter((r) => weekStarts.includes(r.weekStart)));
    },
    latest(userId) {
      const rows = store.pillarScores.filter((s) => s.userId === userId);
      if (rows.length === 0) return Promise.resolve(null);
      const week = rows.reduce((latest, r) => (r.weekStart > latest ? r.weekStart : latest), "");
      const scores = {} as Record<PillarKey, number>;
      for (const row of rows.filter((r) => r.weekStart === week)) scores[row.pillar] = row.score;
      return Promise.resolve(scores satisfies PillarScoreMap);
    },
  };
}

export function dashboardRepository({ store }: MockContext): DashboardRepository {
  return {
    getLayout(userId) {
      return Promise.resolve(
        store.dashboardLayouts.find((l) => l.userId === userId) ?? {
          userId,
          cards: [],
          updatedAt: now(store),
        },
      );
    },
    saveLayout(userId, input) {
      const { cards } = parse(SaveDashboardLayoutInput, input);
      const next = { userId, cards, updatedAt: now(store) };
      const existing = store.dashboardLayouts.find((l) => l.userId === userId);
      if (existing) return Promise.resolve(replace(store.dashboardLayouts, existing, next));
      store.dashboardLayouts.push(next);
      return Promise.resolve(next);
    },
  };
}

export function notificationRepository({ store }: MockContext): NotificationRepository {
  return {
    list(userId) {
      return Promise.resolve(
        store.notifications
          .filter((n) => n.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    },
    markRead(userId, id) {
      const row = owned(
        store.notifications.find((n) => n.id === id),
        userId,
        "notification",
      );
      return Promise.resolve(
        replace(store.notifications, row, { ...row, readAt: row.readAt ?? now(store) }),
      );
    },
    markAllRead(userId) {
      let count = 0;
      for (const row of store.notifications.filter(
        (n) => n.userId === userId && n.readAt === null,
      )) {
        replace(store.notifications, row, { ...row, readAt: now(store) });
        count += 1;
      }
      return Promise.resolve(count);
    },
    preferences(userId) {
      return Promise.resolve(
        found(
          store.notificationPreferences.find((p) => p.userId === userId),
          "preference set",
        ),
      );
    },
    updatePreferences(userId, input) {
      const changes = parse(UpdateNotificationPreferencesInput, input);
      const current = found(
        store.notificationPreferences.find((p) => p.userId === userId),
        "preference set",
      );
      return Promise.resolve(
        replace(store.notificationPreferences, current, { ...current, ...defined(changes) }),
      );
    },
  };
}

export function billingRepository({ store }: MockContext): BillingRepository {
  return {
    subscription(userId) {
      const row = store.subscriptions.find((s) => s.userId === userId);
      if (row) return Promise.resolve(row);
      // Members without a row are on Free.
      return Promise.resolve({
        id: userId,
        userId,
        tier: "free" as const,
        status: "active" as const,
        source: "manual" as const,
        interval: null,
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        pausedUntil: null,
        updatedAt: `${localDay(store.today, "UTC")}T00:00:00Z`,
      });
    },
  };
}
