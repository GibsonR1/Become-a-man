/**
 * Where data comes from. `mock` is the in-memory data layer used while the front end is
 * built (Stage C); `supabase` is the real backend (Stage D). See docs/BUILD_PLAN.md §8.
 */
export const DATA_SOURCES = ["mock", "supabase"] as const;

export type DataSourceKind = (typeof DATA_SOURCES)[number];

export { DataError, isDataError, type DataErrorCode } from "./errors";
export type * from "./repositories";
export type { DateRange, Page, PageRequest } from "./types";

// The mock data source (Stage C). Never used in production (apps/web/lib/data-source.ts).
export {
  createMockDataSource,
  SCENARIO_KEYS,
  type MockDataSourceOptions,
  type ScenarioKey,
} from "./mock/data-source";
export { getMockStore, resetMockSession } from "./mock/registry";
export { seedStore } from "./mock/seed";
export {
  PERSONA_KEYS,
  PERSONAS,
  personaManScore,
  personaUserId,
  type PersonaDefinition,
  type PersonaKey,
} from "./mock/seed/personas";
export type { MockStore } from "./mock/store";
