/**
 * Theme names and the browser storage key that remembers the member's choice.
 * Dark is the default (docs/PLAN.md → "Dark mode first"). Part 03 wires these into
 * the theme provider; the e2e helpers set the same key.
 */
export const THEMES = ["dark", "light"] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "dark";

export const THEME_STORAGE_KEY = "bam-theme";
