# Part 03: Design tokens, fonts and theme

> **Stage:** B Design system · **Depends on:** 02 · **Checklist:** Part 03 in `docs/CHECKLIST.md`
> **PLAN.md:** Brand and design direction (colour, type, design rules, design system)
> **BUILD_PLAN.md:** §6 Design system spec (all of it), §5 intro rules

## Goal
Turn the brand into code:
- a typed token source in `packages/ui/src/tokens`
- generated CSS variables for dark (the default) and light themes, mapped into Tailwind v4 `@theme`
- Oswald and Inter fonts through `next/font`
- a no-flash theme switch (next-themes)
- reduced-motion support
- the first version of `/styleguide`, which shows every token

Every later component uses these tokens and never raw values.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 03": the boxes you will tick
4. docs/BUILD_PLAN.md §6.1 to §6.7 (exact token values and contrast table), §5 intro
5. docs/PLAN.md → "Brand and design direction"
6. docs/QUESTIONS.md Q08 (palette and logo assumptions)
7. Skills: `ui-ux-pro-max:design-system`, `.claude/skills/composition-patterns`
8. docs/reports/part-02-report.md

## Scope
In scope:
- tokens.ts, the token generator, theme.css, Tailwind v4 setup with the Prettier Tailwind plugin, fonts
- ThemeProvider, ThemeToggle, `useReducedMotion`
- the emblem and logo SVG, favicon and `icon.svg`
- `/styleguide` page with a tokens section
- a lint rule against raw hex values

Out of scope:
- shadcn components (Part 04 onward)
- page layouts and shells (Part 09)

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 03.1 Write the token source
Create `packages/ui/src/tokens/tokens.ts`. It exports typed objects, all `as const`:
- `color.dark` and `color.light`: the exact values from BUILD_PLAN §6.1, including the pillar marks
- `font`, `typeScale` (fluid clamp values from §6.2), `space`, `radius`, `shadow.dark` and `shadow.light`, `zIndex`, `motion` (durations and easings from §6.4), `breakpoints` (375 is the design base; md 768, lg 1024, xl 1280, 2xl 1536)

Also export `pillarIcon` (lucide names from §6.6; settle the Flame/Sunrise choice here and document it) and `THEME_STORAGE_KEY` (re-exported from `@bam/core` so the e2e helper from Part 02 works).

### 03.2 Generate theme.css and set up Tailwind v4
- Write a script, `packages/ui/scripts/build-tokens.ts`, run with tsx through `pnpm --filter @bam/ui tokens`. It generates `packages/ui/src/tokens/theme.css` with:
  - `:root, [data-theme="dark"] { --color-bg: …; … }`
  - `[data-theme="light"] { … }`
  - `@theme inline { --color-bg: var(--color-bg); …, --font-display, --font-sans, --breakpoint-* … }`, so Tailwind utilities like `bg-bg`, `text-text-muted`, `bg-accent`, `text-on-accent` and `ring-focus-ring` exist
- Commit the generated file with a header comment "Generated — edit tokens.ts". Add a unit test that fails if theme.css is stale (regenerate in memory and compare).
- apps/web: install tailwindcss 4.3.x and @tailwindcss/postcss. `postcss.config.mjs`. `app/globals.css` (replacing the interim system-colour rules from Part 02) contains `@import "tailwindcss"`, then `@import "@bam/ui/tokens/theme.css"`, then `@source` for `packages/ui/src`.
- Global base styles in globals.css:
  - body uses `bg-bg text-text font-sans antialiased`
  - `:focus-visible` gets the 2 px focus ring with a 2 px offset
  - `::selection` uses bronze
  - `@media (prefers-reduced-motion: reduce)` disables animations and transitions, except opacity transitions of 120 ms or less
- Add prettier-plugin-tailwindcss to the shared Prettier config.

### 03.3 Load the fonts
Load Oswald (weights 500 and 600) and Inter (variable) with `next/font/google` in `app/layout.tsx`. Expose them as `--font-display` and `--font-sans`, with `display: swap` and Latin subset only. Use `tabular-nums` through a `.numeric` utility.

### 03.4 Theme switching
- Install next-themes 0.4.6. Create `packages/ui/src/primitives/ThemeProvider.tsx` that wraps it with `attribute="data-theme"`, `defaultTheme="dark"`, `enableSystem={false}` (dark first is a brand rule; the user can pick light), `storageKey={THEME_STORAGE_KEY}` and `disableTransitionOnChange`.
- Create `ThemeToggle.tsx`: an icon button with the label "Switch to light theme" or "Switch to dark theme" and a Sun/Moon icon. Use it on the styleguide now; it moves into the shells in Part 09.
- There must be no flash of the wrong theme on load. Verify it with a slow-network screenshot.
- Follow-ups from the Part 01 review: replace Part 01's `viewport.colorScheme: "dark light"` in `app/layout.tsx` with `color-scheme` set per theme on `<html>` (dark or light), and add `viewport.themeColor` matching the `bg` token for each theme.

### 03.5 Add the hooks
`packages/ui/src/hooks/use-reduced-motion.ts`, which wraps motion's `useReducedMotion` or uses a media query with a server-safe default of true, and `use-media-query.ts`. Both are tested.

### 03.6 Emblem, logo and icons
- `packages/ui/src/brand/Emblem.tsx` is a shield monogram "BAM" as an inline SVG component with a `title` prop, using `currentColor` and an accent stroke.
- `Wordmark.tsx` is "BECOME-A-MAN" in Oswald next to the emblem.
- Export `app/icon.svg` from the emblem, replacing the interim "B" monogram added in Part 01. `app/apple-icon.png` is generated with `next/og` `ImageResponse` in `app/apple-icon.tsx`.
- Note in the report: "Logo is a replaceable draft (Q08)".

### 03.7 Build /styleguide v1
`app/styleguide/page.tsx` is reachable in dev. In production it returns `notFound()` unless the env flag `STYLEGUIDE_PUBLIC=true` is set; Part 37 adds admin access. It has sections:
- **Colours:** a swatch, the token name, the hex value for the current theme and the contrast ratio against bg/surface, computed at runtime with a small helper in `@bam/core` (`contrastRatio(hexA, hexB)`, unit tested against the BUILD_PLAN table)
- **Typography scale**, with a live sample at each step
- **Spacing**, **radius**, **shadows**, **motion** (a demo button that animates, with a static fallback when reduced motion is on), **breakpoints**, **icons** (the pillar icons with their labels), **brand** (emblem and wordmark at 16, 32 and 128 px)

The page has a table of contents with anchor links and the ThemeToggle at the top. Register `/styleguide` in the route registry for part 03.

### 03.8 Forbid raw colour values
Add an ESLint rule (`no-restricted-syntax`) for `.tsx` in apps and packages that forbids string literals matching `#[0-9a-fA-F]{3,8}` and `rgb(`. Allow tokens.ts and theme.css via an override.

## Acceptance criteria
1. `bg-bg`, `bg-surface`, `text-text`, `text-text-muted`, `bg-accent`, `text-on-accent`, `text-accent-text` and `ring-focus-ring` utilities render the §6.1 values in both themes. Prove it with a computed-style e2e assertion.
2. A first visit renders dark. Toggling to light persists across a reload, with no flash of the dark theme on the light reload.
3. The styleguide's contrast column matches the BUILD_PLAN §6.1 table to 1 decimal for every text token (unit test plus visual check).
4. With `prefers-reduced-motion: reduce` emulated, the motion demo does not move (e2e with `page.emulateMedia({ reducedMotion: "reduce" })`).
5. Headings use Oswald and body text uses Inter (computed `font-family` e2e check).
6. At 375 px, `/styleguide` has no horizontal scroll (`scrollWidth <= clientWidth`).
7. axe reports zero violations on `/styleguide` in dark and light.
8. A raw `#fff` in a component fails lint.
9. theme.css is generated, and the stale-check test passes.

## Tests to write
- Unit: `contrastRatio` against 6 pairs from BUILD_PLAN; the tokens snapshot of every key; the theme.css freshness check.
- Component: ThemeToggle switches the label and calls setTheme; `useReducedMotion` returns true when the media query matches.
- E2E (`@part03`): theme persistence and no flash; computed colours and fonts; reduced motion; no horizontal scroll at 375.
- Accessibility: the sweep covers `/styleguide` automatically through the registry.

Every test must test real behaviour. Use roles and labels for selectors, typed fakes for external services, and no live network calls in CI.

## Triple-check verification
Run all three checks. If any check fails, fix the cause and run **all three again** from Check 1. Never mark this part done with a failing, skipped or faked check, and never skip, weaken or delete a test to get green.

### Check 1: Automated
Run `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify` from the repo root. It runs, in order:
1. `pnpm typecheck` (`tsc --noEmit`, strict, every package)
2. `pnpm lint` and `pnpm format:check`
3. `pnpm test` (Vitest unit and React Testing Library component tests)
4. `pnpm build` (production build)
5. `pnpm e2e` (Playwright, the whole suite, not only this part's tag)
6. `pnpm e2e:a11y` (axe via Playwright on every route this part touches, dark and light, plus key states)
7. `pnpm audit:code`

Stage D and later also run `pnpm db:test` (pgTAP) and `pnpm test:contract` when the local Supabase stack is available (`pnpm db:start`). Record the pass counts for each step in the report. A step that cannot run in this container is a blocker to report, not a pass.

### Check 2: Spec audit
Write a table in the report with one line for every task (03.1–03.8) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 03` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
- Check each screen for:
  - layout and spacing that follow the tokens, with no horizontal overflow or clipped text at 375
  - every link and button goes somewhere real (no dead `#` links)
  - keyboard only: tab order, visible focus, Esc closes overlays, no focus traps
  - loading, empty and error states all reachable and correct (scenarios slow, empty and error)
  - no errors or warnings in the browser console
  - copy in the brand voice (strong, honest, brotherly, respectful), with no lorem ipsum and no unmarked placeholders
  - reduced motion honoured where there is animation
- Review the screens against `.claude/skills/web-design-guidelines` and fix what it finds.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 3: compare each swatch on the styleguide screenshots with BUILD_PLAN §6.1 by eye, in both themes, and note any mismatch.

### Report
Write `docs/reports/part-03-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-03/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 03.1–03.8 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (03.C1, 03.C2 and 03.C3 ticked).
- [ ] `docs/reports/part-03-report.md` is written (03.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 03: Design tokens, fonts and theme`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 04: Form and basic primitives** (`docs/prompts/part-04-primitives-forms.md`). It depends on: 03. Do not start it until Gibson says "Continue", "Next part" or "Start Part 4".
