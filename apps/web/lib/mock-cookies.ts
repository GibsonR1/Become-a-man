import { PERSONA_KEYS, SCENARIO_KEYS, type PersonaKey, type ScenarioKey } from "@bam/db";

/** Cookies the mock data layer reads (docs/BUILD_PLAN.md §8 points 4 and 5). */
export const PERSONA_COOKIE = "bam_mock_persona";
export const SCENARIO_COOKIE = "bam_mock_scenario";
/** Each browser or test gets its own in-memory store, so writes never leak between them. */
export const SESSION_COOKIE = "bam_mock_session";

export function parsePersona(value: string | undefined): PersonaKey | null {
  return PERSONA_KEYS.find((key) => key === value) ?? null;
}

export function parseScenario(value: string | undefined): ScenarioKey {
  return SCENARIO_KEYS.find((key) => key === value) ?? "default";
}

/** A session id is short, URL-safe and nothing else. */
export function parseSessionId(value: string | undefined): string {
  return value && /^[a-zA-Z0-9_-]{8,64}$/.test(value) ? value : "shared";
}
