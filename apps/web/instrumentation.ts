import { resolveDataSourceKind } from "./lib/data-source-config";

/** Runs once when the server starts: a production deploy set to mock data fails here. */
export function register(): void {
  resolveDataSourceKind(process.env);
}
