/**
 * Where data comes from. `mock` is the in-memory data layer used while the front end is
 * built (Stage C); `supabase` is the real backend (Stage D). See docs/BUILD_PLAN.md §8.
 */
export const DATA_SOURCES = ["mock", "supabase"] as const;

export type DataSourceKind = (typeof DATA_SOURCES)[number];
