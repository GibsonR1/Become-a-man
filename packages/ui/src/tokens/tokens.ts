/**
 * Design tokens: the single source of truth for colour, type, spacing, radius, shadow,
 * z-index, motion and breakpoints (docs/BUILD_PLAN.md §6). `pnpm --filter @bam/ui tokens`
 * generates theme.css from this file. Components use the generated Tailwind utilities
 * (bg-bg, text-text-muted, ...), never these raw values.
 */

import type { PillarKey } from "@bam/core";

export { THEME_STORAGE_KEY } from "@bam/core";

/** Semantic colour roles. Every role has a value in both themes. */
export const COLOR_ROLES = [
  "bg",
  "surface",
  "surface-raised",
  "text",
  "text-muted",
  "text-subtle",
  "accent",
  "on-accent",
  "accent-text",
  "accent-hover",
  "accent-graphic",
  "steel",
  "steel-text",
  "success",
  "warning",
  "danger",
  "border",
  "border-input",
  "focus-ring",
  "pillar-mind",
  "pillar-strength",
  "pillar-character",
  "pillar-connection",
  "pillar-mission",
  "pillar-spirit",
] as const;

export type ColorRole = (typeof COLOR_ROLES)[number];
export type ColorScale = Readonly<Record<ColorRole, string>>;

/** §6.1. Contrast was checked for every text role; see the styleguide's contrast column. */
export const color = {
  dark: {
    bg: "#0E0F11",
    surface: "#1A1C20",
    "surface-raised": "#23262B",
    text: "#EDE8DF",
    "text-muted": "#A39D93",
    "text-subtle": "#938D84",
    accent: "#B8863B",
    "on-accent": "#0E0F11",
    "accent-text": "#D4A257",
    "accent-hover": "#C99A4E",
    "accent-graphic": "#B8863B",
    steel: "#6E8BA3",
    "steel-text": "#8FA9BE",
    success: "#6FAF7F",
    warning: "#D9A441",
    danger: "#E0756C",
    border: "#33373D",
    "border-input": "#6B7079",
    "focus-ring": "#D4A257",
    "pillar-mind": "#8FA9BE",
    "pillar-strength": "#E0756C",
    "pillar-character": "#D4A257",
    "pillar-connection": "#6FAF7F",
    "pillar-mission": "#C9B48A",
    "pillar-spirit": "#B39DDB",
  },
  light: {
    bg: "#F6F3EE",
    surface: "#FFFFFF",
    "surface-raised": "#EFEBE4",
    text: "#16181B",
    "text-muted": "#55514B",
    "text-subtle": "#6E6961",
    accent: "#B8863B",
    "on-accent": "#16181B",
    "accent-text": "#8A6224",
    // Lighter on hover so dark on-accent text stays above 4.5:1 (#A2772F gave 4.4:1).
    "accent-hover": "#C99A4E",
    // Bronze for chart marks and progress fills, which need 3:1 (WCAG 1.4.11). The accent
    // fill gives only 2.9:1 on the light page.
    "accent-graphic": "#A2772F",
    steel: "#4A6378",
    "steel-text": "#3E5567",
    success: "#2F6B3E",
    warning: "#8A5A00",
    danger: "#A33A32",
    border: "#D8D2C8",
    "border-input": "#857E73",
    "focus-ring": "#8A6224",
    "pillar-mind": "#3E5567",
    "pillar-strength": "#A33A32",
    "pillar-character": "#8A6224",
    "pillar-connection": "#2F6B3E",
    "pillar-mission": "#6E5C2E",
    "pillar-spirit": "#5E4B8B",
  },
} as const satisfies Record<"dark" | "light", ColorScale>;

/**
 * Roles shown with a contrast ratio on the styleguide (against bg, surface, raised).
 * Text needs 4.5:1; graphics and control boundaries need 3:1 (WCAG 1.4.11).
 */
export const TEXT_COLOR_ROLES = [
  "text",
  "text-muted",
  "text-subtle",
  "accent-text",
  "accent-graphic",
  "steel",
  "steel-text",
  "success",
  "warning",
  "danger",
  "border-input",
] as const satisfies readonly ColorRole[];

/** Minimum contrast for each role in TEXT_COLOR_ROLES: 4.5 unless listed here. */
export const CONTRAST_MINIMUM: Readonly<Partial<Record<ColorRole, number>>> = {
  "accent-graphic": 3, // chart marks and progress fills, not text
  steel: 3, // chart fills and secondary graphics, not text
  "border-input": 3, // form control boundaries
};

/**
 * shadcn/ui colour names mapped onto our roles, so a component added with the shadcn CLI
 * works without new colours. Only names that do not clash with ours are aliased: shadcn's
 * own `accent` (a hover background) and `border` mean something else here, so ours win.
 * Our components use our role names; these aliases exist for pasted shadcn code.
 */
export const shadcnAliases = {
  background: "bg",
  foreground: "text",
  card: "surface",
  "card-foreground": "text",
  popover: "surface-raised",
  "popover-foreground": "text",
  primary: "accent",
  "primary-foreground": "on-accent",
  secondary: "surface-raised",
  "secondary-foreground": "text",
  muted: "surface-raised",
  "muted-foreground": "text-muted",
  destructive: "danger",
  input: "border-input",
  ring: "focus-ring",
} as const satisfies Record<string, ColorRole>;

/**
 * Opacity of disabled controls. 0.7 keeps disabled button text at 3:1 or more against its
 * fill in both themes (0.6 drops light primary buttons to 2.5:1); see tokens.test.ts.
 */
export const DISABLED_OPACITY = 0.7;

/** §6.2. The CSS variables come from next/font in apps/web (Oswald and Inter). */
export const font = {
  display: {
    variable: "--font-oswald",
    fallback: '"Arial Narrow", "Roboto Condensed", ui-sans-serif, sans-serif',
    letterSpacing: "0.02em",
  },
  sans: {
    variable: "--font-inter",
    fallback: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
} as const;

export interface TypeStep {
  /** Size at the 375 px design base, in px. */
  readonly minPx: number;
  /** Size at 1280 px and wider, in px (equal to minPx for fixed sizes). */
  readonly maxPx: number;
  readonly lineHeight: number;
  readonly weight: number;
  readonly family: "display" | "sans";
  readonly letterSpacing?: string;
  readonly uppercase?: boolean;
}

/** §6.2. Sizes scale fluidly between 375 px and 1280 px viewports. */
export const typeScale = {
  "display-2xl": { minPx: 44, maxPx: 72, lineHeight: 1.15, weight: 600, family: "display" },
  "display-xl": { minPx: 36, maxPx: 56, lineHeight: 1.15, weight: 600, family: "display" },
  h1: { minPx: 30, maxPx: 40, lineHeight: 1.15, weight: 600, family: "display" },
  h2: { minPx: 24, maxPx: 32, lineHeight: 1.15, weight: 500, family: "display" },
  h3: { minPx: 20, maxPx: 24, lineHeight: 1.15, weight: 600, family: "sans" },
  h4: { minPx: 18, maxPx: 20, lineHeight: 1.15, weight: 600, family: "sans" },
  "body-lg": { minPx: 18, maxPx: 18, lineHeight: 1.6, weight: 400, family: "sans" },
  body: { minPx: 16, maxPx: 16, lineHeight: 1.6, weight: 400, family: "sans" },
  "body-sm": { minPx: 14, maxPx: 14, lineHeight: 1.6, weight: 400, family: "sans" },
  caption: { minPx: 12, maxPx: 12, lineHeight: 1.5, weight: 500, family: "sans" },
  overline: {
    minPx: 12,
    maxPx: 12,
    lineHeight: 1.5,
    weight: 600,
    family: "sans",
    letterSpacing: "0.12em",
    uppercase: true,
  },
} as const satisfies Record<string, TypeStep>;

export type TypeStepName = keyof typeof typeScale;

/** The viewport widths between which fluid type scales (§6.2). */
export const FLUID_RANGE_PX = { min: 375, max: 1280 } as const;

/** §6.3. 4 px base; Tailwind's spacing scale (p-4 = 16 px) uses the same unit. */
export const space = {
  unitPx: 4,
  steps: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24],
} as const;

/** §6.3. Nothing above 12 px except pills. */
export const radius = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  full: "9999px",
} as const;

/** §6.3. Dark mode relies on borders and raised surfaces; only popovers cast a shadow. */
export const shadow = {
  dark: {
    sm: "none",
    md: "none",
    lg: "none",
    popover: "0 8px 24px rgb(0 0 0 / 0.5)",
  },
  light: {
    sm: "0 1px 2px rgb(22 24 27 / 0.06)",
    md: "0 4px 12px rgb(22 24 27 / 0.08)",
    lg: "0 12px 32px rgb(22 24 27 / 0.12)",
    popover: "0 12px 32px rgb(22 24 27 / 0.12)",
  },
} as const;

/** §6.3. */
export const zIndex = {
  base: 0,
  sticky: 10,
  header: 20,
  dropdown: 30,
  sheet: 40,
  dialog: 50,
  toast: 60,
} as const;

/** §6.4. */
export const motion = {
  duration: {
    fast: "120ms",
    base: "200ms",
    slow: "320ms",
    celebrate: "900ms",
  },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
  },
  /** For the habit tick (motion spring). */
  spring: { stiffness: 500, damping: 30 },
} as const;

/** §6.5. Min widths. Base (0) is designed and tested at 375 px. */
export const breakpoints = {
  md: "48rem",
  lg: "64rem",
  xl: "80rem",
  "2xl": "96rem",
} as const;

/**
 * §6.6. Lucide icon name per pillar. Spirit uses Sunrise because Flame is reserved for
 * streaks (StreakFlame, Part 06): one icon must never mean two things.
 */
export const pillarIcon = {
  mind: "Brain",
  strength: "Dumbbell",
  character: "Shield",
  connection: "Users",
  mission: "Target",
  spirit: "Sunrise",
} as const satisfies Record<PillarKey, string>;
