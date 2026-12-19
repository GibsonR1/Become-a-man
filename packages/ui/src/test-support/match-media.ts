import { vi } from "vitest";

/**
 * The parts of MediaQueryList our hooks use, plus the legacy listener methods that
 * next-themes 0.4 still calls (typed here, not taken from the deprecated DOM type).
 */
type FakeMediaQueryList = Pick<
  MediaQueryList,
  "matches" | "media" | "addEventListener" | "removeEventListener"
> & {
  addListener: (listener: () => void) => void;
  removeListener: (listener: () => void) => void;
};

/** A controllable window.matchMedia for jsdom, which does not implement it. */
export function installMatchMedia(initial: Record<string, boolean> = {}) {
  const state = new Map(Object.entries(initial));
  const listeners = new Map<string, Set<() => void>>();
  vi.stubGlobal("matchMedia", (query: string): FakeMediaQueryList => ({
    get matches() {
      return state.get(query) ?? false;
    },
    media: query,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      const set = listeners.get(query) ?? new Set<() => void>();
      if (typeof listener === "function") {
        set.add(() => {
          listener(new Event("change"));
        });
      }
      listeners.set(query, set);
    },
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
  return {
    /** Change whether a query matches and notify its listeners. */
    set(query: string, matches: boolean) {
      state.set(query, matches);
      for (const listener of listeners.get(query) ?? []) listener();
    },
  };
}
