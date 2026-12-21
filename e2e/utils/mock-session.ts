/**
 * Mock-session cookies read by the mock data layer (docs/BUILD_PLAN.md §8; built in Part 08).
 * Tests and the screenshot script set these to view a page as a given persona and scenario.
 * This file has no imports so scripts/screenshots.mjs can load it with Node's type stripping.
 */
export const PERSONA_COOKIE = "bam_mock_persona";
export const SCENARIO_COOKIE = "bam_mock_scenario";
/** Each test gets its own server-side store, so tests never see each other's writes. */
export const SESSION_COOKIE = "bam_mock_session";

export type Persona = "new" | "free" | "core" | "pro" | "forge" | "admin";

export type Scenario = "default" | "empty" | "error" | "slow" | "limit";
