/**
 * The styleguide is a development tool: always on in development, and in production only
 * when STYLEGUIDE_PUBLIC is "true" (used by the e2e and screenshot servers). Part 37 adds
 * access for admins.
 */
export function isStyleguideEnabled(env: Readonly<Record<string, string | undefined>>): boolean {
  return env.NODE_ENV === "development" || env.STYLEGUIDE_PUBLIC === "true";
}
