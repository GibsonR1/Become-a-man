import {
  breakpoints,
  color,
  COLOR_ROLES,
  FLUID_RANGE_PX,
  font,
  motion,
  radius,
  shadcnAliases,
  shadow,
  typeScale,
  zIndex,
  type ColorScale,
  type TypeStep,
} from "./tokens";

const HEADER = `/*
 * Generated — edit tokens.ts.
 * Run \`pnpm --filter @bam/ui tokens\` after changing packages/ui/src/tokens/tokens.ts.
 * A unit test fails when this file is out of date.
 */`;

function round(value: number, places = 4): string {
  return String(Number(value.toFixed(places)));
}

/** A fluid size: minPx at the 375 px base, maxPx at 1280 px and wider, linear in between. */
export function fluidSize(minPx: number, maxPx: number): string {
  if (minPx === maxPx) return `${round(minPx / 16)}rem`;
  const slope = (maxPx - minPx) / (FLUID_RANGE_PX.max - FLUID_RANGE_PX.min);
  const interceptRem = (minPx - slope * FLUID_RANGE_PX.min) / 16;
  return `clamp(${round(minPx / 16)}rem, ${round(interceptRem)}rem + ${round(slope * 100)}vw, ${round(maxPx / 16)}rem)`;
}

function colorVars(scale: ColorScale): string[] {
  return COLOR_ROLES.map((role) => `  --bam-color-${role}: ${scale[role].toLowerCase()};`);
}

function shadowVars(set: Readonly<Record<string, string>>): string[] {
  return Object.entries(set).map(([name, value]) => `  --bam-shadow-${name}: ${value};`);
}

function typeVars(name: string, step: TypeStep): string[] {
  const lines = [
    `  --text-${name}: ${fluidSize(step.minPx, step.maxPx)};`,
    `  --text-${name}--line-height: ${String(step.lineHeight)};`,
    `  --text-${name}--font-weight: ${String(step.weight)};`,
  ];
  if (step.letterSpacing) lines.push(`  --text-${name}--letter-spacing: ${step.letterSpacing};`);
  return lines;
}

/** The full contents of packages/ui/src/tokens/theme.css. */
export function renderThemeCss(): string {
  const out: string[] = [HEADER, ""];

  out.push("/* Dark is the default theme (docs/PLAN.md: dark mode first). */");
  out.push(':root,\n[data-theme="dark"] {');
  out.push("  color-scheme: dark;");
  out.push(...colorVars(color.dark));
  out.push(...shadowVars(shadow.dark));
  out.push("}", "");

  out.push('[data-theme="light"] {');
  out.push("  color-scheme: light;");
  out.push(...colorVars(color.light));
  out.push(...shadowVars(shadow.light));
  out.push("}", "");

  out.push(":root {");
  for (const [name, value] of Object.entries(motion.duration))
    out.push(`  --duration-${name}: ${value};`);
  for (const [name, value] of Object.entries(zIndex)) out.push(`  --z-${name}: ${String(value)};`);
  out.push("}", "");

  out.push("/* Tailwind theme. Defaults are cleared so only these tokens exist as utilities. */");
  out.push("@theme inline {");
  out.push("  --color-*: initial;");
  out.push("  --color-transparent: transparent;");
  out.push("  --color-current: currentColor;");
  for (const role of COLOR_ROLES) out.push(`  --color-${role}: var(--bam-color-${role});`);
  out.push("  /* shadcn/ui names, aliased to our roles (tokens.ts: shadcnAliases). */");
  for (const [alias, role] of Object.entries(shadcnAliases))
    out.push(`  --color-${alias}: var(--bam-color-${role});`);
  out.push("");
  out.push("  --font-*: initial;");
  out.push(`  --font-display: var(${font.display.variable}), ${font.display.fallback};`);
  out.push(`  --font-sans: var(${font.sans.variable}), ${font.sans.fallback};`);
  out.push("");
  out.push("  --text-*: initial;");
  for (const [name, step] of Object.entries(typeScale)) out.push(...typeVars(name, step));
  out.push("");
  out.push("  --spacing: 0.25rem;");
  out.push("");
  out.push("  --radius-*: initial;");
  for (const [name, value] of Object.entries(radius)) out.push(`  --radius-${name}: ${value};`);
  out.push("");
  out.push("  --shadow-*: initial;");
  for (const name of Object.keys(shadow.dark))
    out.push(`  --shadow-${name}: var(--bam-shadow-${name});`);
  out.push("");
  out.push("  --ease-*: initial;");
  for (const [name, value] of Object.entries(motion.easing))
    out.push(`  --ease-${name}: ${value};`);
  out.push("");
  out.push("  --breakpoint-*: initial;");
  for (const [name, value] of Object.entries(breakpoints))
    out.push(`  --breakpoint-${name}: ${value};`);
  out.push("}", "");

  return `${out.join("\n")}\n`;
}
