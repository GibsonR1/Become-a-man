import { emptyStore, type MockStore } from "../store";
import { seedContent } from "./content";
import { PERSONA_KEYS, PERSONAS, seedCommunity, seedPersona } from "./personas";

/** A fully seeded store for `today`. The same `today` always gives the same store. */
export function seedStore(today: Date): MockStore {
  const store = emptyStore(today);
  seedContent(store);
  seedCommunity(store);
  for (const key of PERSONA_KEYS) seedPersona(store, PERSONAS[key]);
  return store;
}
