import { limitFor, localDay, weekStart } from "@bam/core";
import { DataError } from "../errors";
import type { DataSource } from "../repositories";
import { sleep, type MockContext } from "./context";
import { coachRepository, reviewRepository } from "./repos/ai";
import { communityRepository, gamificationRepository } from "./repos/community";
import {
  goalRepository,
  habitRepository,
  missionRepository,
  trackerRepository,
} from "./repos/daily";
import { adminRepository, forgeRepository, leadRepository } from "./repos/growth";
import {
  curriculumRepository,
  libraryRepository,
  programRepository,
  progressRepository,
} from "./repos/learning";
import {
  authRepository,
  billingRepository,
  dashboardRepository,
  manProfileRepository,
  notificationRepository,
  profileRepository,
  scoreRepository,
} from "./repos/member";
import { journalRepository, templateRepository, toolsRepository } from "./repos/tools";
import { seedStore } from "./seed";
import { personaUserId, type PersonaKey } from "./seed/personas";
import { MEMBER_TABLES, type MockStore } from "./store";

export const SCENARIO_KEYS = ["default", "empty", "error", "slow", "limit"] as const;

export type ScenarioKey = (typeof SCENARIO_KEYS)[number];

export interface MockDataSourceOptions {
  /** The signed-in persona; null when signed out. */
  readonly persona: PersonaKey | null;
  readonly scenario?: ScenarioKey;
  /** The store to read and write. Defaults to a fresh seed for `today`. */
  readonly store?: MockStore;
  readonly today?: Date;
  /** Delay between coach tokens (default 30 ms). */
  readonly tokenDelayMs?: number;
  /** Latency added by the `slow` scenario (default 1,500 ms). */
  readonly slowMs?: number;
}

/** Applies the `empty` and `limit` scenarios to a freshly seeded store. */
export function prepareStore(
  store: MockStore,
  persona: PersonaKey | null,
  scenario: ScenarioKey,
): MockStore {
  if (!persona) return store;
  const userId = personaUserId(persona);
  if (scenario === "empty") {
    for (const table of MEMBER_TABLES) {
      const rows = store[table] as { userId?: string | null }[];
      for (let index = rows.length - 1; index >= 0; index -= 1)
        if (rows[index]?.userId === userId) rows.splice(index, 1);
    }
  }
  if (scenario === "limit") {
    const tier = store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
    const limit = limitFor(tier, "coachMessages");
    const timezone = store.profiles.find((p) => p.id === userId)?.timezone ?? "UTC";
    if (limit) {
      const periodStart =
        limit.period === "week"
          ? weekStart(store.today, timezone)
          : `${localDay(store.today, timezone).slice(0, 7)}-01`;
      const others = store.aiUsage.filter((u) => u.userId !== userId);
      store.aiUsage = [
        ...others,
        {
          userId,
          periodStart,
          messagesUsed: limit.count,
          tokensIn: limit.count * 900,
          tokensOut: limit.count * 400,
        },
      ];
    }
  }
  return store;
}

const UNAVAILABLE = "We couldn't load this. Check your connection and try again.";

/** Wraps every repository method so it is always async and waits, or fails, first (scenarios). */
function guard<R extends object>(repository: R, before: () => Promise<void>): R {
  return new Proxy(repository, {
    get(target, property, receiver) {
      const value: unknown = Reflect.get(target, property, receiver);
      if (typeof value !== "function") return value;
      const method = value as (...args: unknown[]) => unknown;
      if (property === "streamReply") {
        return (...args: unknown[]) => ({
          async *[Symbol.asyncIterator]() {
            await before();
            yield* method.apply(target, args) as AsyncIterable<unknown>;
          },
        });
      }
      return async (...args: unknown[]) => {
        await before();
        return method.apply(target, args);
      };
    },
  });
}

/** The mock implementation of every repository (docs/BUILD_PLAN.md §8 point 3). */
export function createMockDataSource(options: MockDataSourceOptions): DataSource {
  const scenario = options.scenario ?? "default";
  const store =
    options.store ??
    prepareStore(seedStore(options.today ?? new Date()), options.persona, scenario);
  const ctx: MockContext = {
    store,
    persona: options.persona,
    tokenDelayMs: options.tokenDelayMs ?? 30,
  };
  const source: DataSource = {
    auth: authRepository(ctx),
    profiles: profileRepository(ctx),
    manProfile: manProfileRepository(ctx),
    scores: scoreRepository(ctx),
    dashboard: dashboardRepository(ctx),
    missions: missionRepository(ctx),
    curriculum: curriculumRepository(ctx),
    progress: progressRepository(ctx),
    programs: programRepository(ctx),
    habits: habitRepository(ctx),
    trackers: trackerRepository(ctx),
    goals: goalRepository(ctx),
    journal: journalRepository(ctx),
    tools: toolsRepository(ctx),
    templates: templateRepository(ctx),
    library: libraryRepository(ctx),
    coach: coachRepository(ctx),
    reviews: reviewRepository(ctx),
    gamification: gamificationRepository(ctx),
    community: communityRepository(ctx),
    billing: billingRepository(ctx),
    notifications: notificationRepository(ctx),
    leads: leadRepository(ctx),
    forge: forgeRepository(ctx),
    admin: adminRepository(ctx),
  };
  // Every method goes through `guard`, so a validation or ownership error is always a
  // rejected promise (never a synchronous throw), and the error and slow scenarios apply.
  const before =
    scenario === "error"
      ? () => Promise.reject(new DataError("unavailable", UNAVAILABLE))
      : scenario === "slow"
        ? () => sleep(options.slowMs ?? 1500)
        : () => Promise.resolve();
  const wrapped = {} as Record<keyof DataSource, unknown>;
  for (const key of Object.keys(source) as (keyof DataSource)[]) {
    // Reading the session is a local cookie read in every mode: scenarios simulate slow or
    // failing *data*, so the shell still renders and each section shows its own state.
    wrapped[key] = guard(source[key], key === "auth" ? () => Promise.resolve() : before);
  }
  return wrapped as DataSource;
}
