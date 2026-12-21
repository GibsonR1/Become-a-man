import type { MockStore } from "./store";
import { prepareStore, type ScenarioKey } from "./data-source";
import { seedStore } from "./seed";
import type { PersonaKey } from "./seed/personas";

/**
 * Server-side stores, one per mock session (BUILD_PLAN §8 point 3). A session is a browser
 * (or an e2e test) with its own `bam_mock_session` cookie, so tests never see each other's
 * writes. Stores live on globalThis so they survive hot reloads in `next dev`.
 */
const MAX_SESSIONS = 50;

interface Registry {
  readonly stores: Map<string, MockStore>;
}

const holder = globalThis as typeof globalThis & { __bamMockRegistry?: Registry };

function registry(): Registry {
  holder.__bamMockRegistry ??= { stores: new Map() };
  return holder.__bamMockRegistry;
}

function keyFor(sessionId: string, persona: PersonaKey | null, scenario: ScenarioKey): string {
  // empty and limit change the data itself, so they get their own copy.
  const variant = scenario === "empty" || scenario === "limit" ? scenario : "default";
  return `${sessionId}:${persona ?? "signed-out"}:${variant}`;
}

export function getMockStore(
  sessionId: string,
  persona: PersonaKey | null,
  scenario: ScenarioKey,
  today: Date,
): MockStore {
  const { stores } = registry();
  const key = keyFor(sessionId, persona, scenario);
  let store = stores.get(key);
  if (!store) {
    store = prepareStore(seedStore(today), persona, scenario);
    stores.set(key, store);
    while (stores.size > MAX_SESSIONS) {
      const oldest = stores.keys().next().value;
      if (oldest === undefined) break;
      stores.delete(oldest);
    }
  }
  return store;
}

/** Drops every store for a session, so the next request starts from a fresh seed. */
export function resetMockSession(sessionId: string): number {
  const { stores } = registry();
  let removed = 0;
  for (const key of [...stores.keys()]) {
    if (key.startsWith(`${sessionId}:`)) {
      stores.delete(key);
      removed += 1;
    }
  }
  return removed;
}
