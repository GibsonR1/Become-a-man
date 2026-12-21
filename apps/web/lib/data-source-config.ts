import type { DataSourceKind } from "@bam/db";

type Env = Readonly<Record<string, string | undefined>>;

/** DATA_SOURCE as set, with unset and blank both meaning the default, mock. */
function configuredKind(env: Env): string {
  const value = env.DATA_SOURCE?.trim();
  return value === undefined || value === "" ? "mock" : value;
}

/**
 * Which data source the server uses. Mock data is never allowed in production: this throws
 * at startup (instrumentation.ts) and on every call if a production deploy is set to mock.
 */
export function resolveDataSourceKind(env: Env): DataSourceKind {
  const kind = configuredKind(env);
  if (kind !== "mock" && kind !== "supabase") {
    throw new Error(`DATA_SOURCE must be "mock" or "supabase", not "${kind}".`);
  }
  if (kind === "mock" && env.VERCEL_ENV === "production") {
    throw new Error("DATA_SOURCE=mock is not allowed in production. Set DATA_SOURCE=supabase.");
  }
  return kind;
}

/** The /api/dev/* routes exist only for mock data outside production builds. */
export function devRoutesEnabled(env: Env): boolean {
  return env.NODE_ENV !== "production" && configuredKind(env) === "mock";
}
