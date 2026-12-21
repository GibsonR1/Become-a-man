# Progress log

Newest entry first. Each part adds a dated entry: what was done, the check results, anything fixed in an earlier part, and the next part.

## 2026-12-21: Part 09: App shells and navigation, done

**Next: Part 10: Marketing: Home** (`docs/prompts/part-10-marketing-home.md`). Type "Continue" or "Start Part 10" to begin.

What was done:
- **One navigation config** (`features/navigation/nav.ts`) drives every menu, with `aria-current` on the active item.
- **Public layout:** sticky SiteHeader (Join free goes to `/waitlist` or `/signup` by `LAUNCH_MODE`) and a mobile menu Sheet. SiteFooter with the newsletter form, pillars, academy and legal links.
- **AcademyShell:**
  - mobile: top bar plus a 5-item bottom tab bar with safe-area padding, and a More sheet
  - desktop: a sidebar with rank and XP, collapse saved in a cookie
  - a Ctrl K command palette for sections and library titles
- **AdminShell**, the auth card layout and the onboarding layout (Exit asks first).
- **DevToolbar** for personas and scenarios, mock mode only.
- **Global states:** error, global error and not found. Every section has its own loading and error state.
- **Stubs:** 30 stub pages behind the flag registry (404 in production). All 33 routes are registered with personas.

Checks (final run): `pnpm verify` passed all 7 steps.
- test 939/939
- e2e 138/138, including 25 new `@part09` tests and the axe sweep of every route
- audit 0 problems, knip clean
- 66 screenshots plus 17 overlay and state shots, reviewed; 7 issues fixed

Report: `docs/reports/part-09-report.md`.

Decisions to know about (Gibson: please confirm the first):
- **No root `app/loading.tsx`.** In Next 16 a root loading state starts streaming before the layout guards run, which turns guard 404s and redirects into 200 pages. Loading skeletons live inside each shell instead. This is a change from the Part 09 prompt, recorded in the report.
- The `slow` and `error` scenarios affect data, not reading the session, so the shell stays up and each section shows its own state.
- Error boundaries use Next 16's `retry()`, which re-fetches; `reset()` didn't recover from a failed server render.
- `buttonVariants` and `ErrorState` moved to their own modules so server components can use them.

Fixed in earlier parts:
- The Part 01 smoke test now counts the six pillars inside `main` (the page has a header and footer now).
- `ProgressBar` wraps its value under the label in narrow places (Part 04).

---

## 2026-12-21: Part 08b: Repositories and mock data layer, done (Part 08 complete)

**Next: Part 09: App shells and navigation** (`docs/prompts/part-09-app-shells-navigation.md`). Type "Continue" or "Start Part 9." to begin.

What was done:
- **Repositories (`packages/db`):** 25 repository interfaces and the `DataSource`, `DataError` and paging.
- **Mock data source:**
  - a deterministic seeded store: content, 34 tracks, 15 written MVP lessons, 7 programs, 41 library items, badges, challenges, squads and sample posts
  - six consistent personas
  - five scenarios
  - schema validation and ownership checks
  - a canned coach stream with crisis and limit paths
- **Contract suites** for every area (`pnpm test:contract`).
- **Web:** `getDataSource()` and the session helpers, a startup guard against mock data in production, dev routes (404 in production), and the e2e persona fixture.

Checks (final run): `pnpm verify` passed all 7 steps.
- test 916/916, including 47 contract tests
- e2e 45/45
- audit 0 problems, knip clean

Report, with the persona summary for Gibson: `docs/reports/part-08b-report.md`.

Decisions to know about:
- Each browser or test gets its own mock store (`bam_mock_session` cookie), so e2e runs stay isolated even though the dev reset route is off in production builds.
- Every repository method is truly async: errors are rejections, never synchronous throws (the contract suite caught this).
- Admin reads never include journal, coach or memory content.
- Fixed by the contract suite: seed timestamps could be later than "now", which mis-sorted new entries.

---

## 2026-12-20: Part 08a: Core domain types and business logic, done

**Next: Part 08b: Repositories and mock data layer** (tasks 08.4–08.8 of `docs/prompts/part-08-domain-types-mock-data.md`).

Part 08 was split in two (too big for one session; see CHECKLIST.md).

What was done in `@bam/core`:
- **Constants:** pillars, 34 tracks, tiers and prices, ranks, trackers, templates, programs, site config and 21 badges.
- **Schemas:** Zod schemas and types for every §7 entity (50), plus 36 strict mutation inputs with the §11 caps.
- **Business logic:**
  - entitlements: `can`, `limitFor` and `canOpenLesson`
  - Man Score scoring (Q31), XP and ranks (Q04)
  - days and streaks in the member's time zone (Q30), and the feature-flag registry
  - `ActionResult`, the crisis screen and the crisis helplines (Q25)

Checks (final run): `pnpm verify` passed all 7 steps.
- test 758/758, with core at 431 tests and 100% lines
- e2e 41/41, a11y 8/8
- audit 0 problems, knip clean

Report: `docs/reports/part-08a-report.md`.

Decisions to know about:
- Q56 (decided): 34 tracks, one per PLAN.md topic. The plan's "41" was a miscount, and the prompts were corrected.
- Q57 (open, for Gibson): tiers for the AI features the pricing table doesn't place.
- The crisis screen errs toward showing help, and records rule ids only, never the text.

---

## 2026-12-20: Part 07: Content and interaction patterns, done

**Next: Part 08: Domain types and mock data layer** (`docs/prompts/part-08-domain-types-mock-data.md`). Type "Continue" or "Start Part 8." to begin.

What was done:
- Every remaining §5.3 pattern:
  - learning cards
  - MissionCard, HabitTick and HabitGrid (motion spring, off with reduced motion)
  - TrackerRow, TimerDisplay and CalculatorResult
  - ChatBubble with a safe markdown renderer, Composer, NextActionCard and CrisisPanel
  - PricingCard, UpgradePrompt, LockedOverlay (inert) and UsageMeter
  - VideoPlayer, Stepper, QuoteCard and ShareCard
- Every §5.4 section except the shells (Part 09).
- Each has component tests and a styleguide section with every state.
- Added to core: tiers (Q14), levels (Q15) and `emailSchema`. Added to ui: `AppLink`/`LinkProvider`.
- Added `content/charter/crisis-message.md` as a draft for Gibson.

Checks (final run): `pnpm verify` passed all 7 steps.
- test 353/353; e2e 41/41, including 7 new `@part07` tests and a11y 8/8
- audit 0 problems, knip clean
- focus walk over the new sections: 88 stops, all visible

This was the last design-system part. The full styleguide review is in `docs/reports/part-07-report.md`.

Decisions to know about:
- Pattern links go through `AppLink`; Part 09 plugs in Next's `<Link>` (note on 09.1).
- The chat bubble prop is `author`, not `role`.
- Newsletter consent is a separate, optional checkbox.
- The crisis panel inverts the theme for maximum contrast. Its helplines are Q25 samples until Part 08 moves them to core.
- Fixed in Part 04: a keyboard test's checkbox locator is now `exact`, because the new consent label starts with the same words.

---

## 2026-12-20: Part 06: Progress and gamification patterns, done

**Next: Part 07: Content and interaction patterns** (`docs/prompts/part-07-patterns-content-interaction.md`). Type "Continue" or "Start Part 7." to begin.

What was done: the progress patterns in `packages/ui/src/patterns`, each with component tests and a styleguide section showing every state:
- HexagonChart: custom accessible SVG with a title, a description naming the strongest and weakest pillar, a table toggle, a dashed comparison and a legend; mini, md and lg sizes; an empty state.
- ProgressRing, StatTile, RankBadge (six distinct emblems; current and locked), XPBar (thresholds from props), StreakFlame (active, at risk, broken), BadgeMedal and PillarChip.
- LineChart30 and BarChart30 on Recharts 3.11.3, with keyboard tooltips and a "View data" table.

Checks (final run): `pnpm verify` passed all 7 steps.
- test 265/265; e2e 34/34, including 6 new `@part06` tests and a11y 8/8
- audit 0 problems, knip clean
- focus walk over the new sections: 15 stops, all with visible focus, at 375 and 1280 in both themes

Report: `docs/reports/part-06-report.md`.

Decisions to know about:
- New colour token `accent-graphic` (dark #B8863B, light #A2772F) for chart marks, rank emblems and progress fills. The bronze fill was only 2.9:1 on the light page. BUILD_PLAN §6.1 is updated.
- Fixed in Part 05: `ProgressBar`'s accent tone now uses `accent-graphic`, for the same reason. Its checks still pass.
- `RANK_KEYS`, `RANK_NAMES` and `PILLAR_NAMES` are now in `@bam/core`; two duplicate pillar-name maps were removed.
- Import charts from `@bam/ui/patterns/MetricChart`; Recharts stays out of the root barrel.
- The hexagon draw and badge glow are CSS keyframes. The `motion` library moves to Part 07 (habit-tick spring); noted on 07.2.
- `scripts/screenshots.mjs` now refuses to run when its port is taken, and always stops its own server.
- Fixed in Part 05: CI caught a flaky overlay axe test. The menu and popover scans now wait for their fade-in, as the dialog scans already did. Repeated runs pass.

---

## 2026-12-19: Part 05: Layout, overlay and feedback primitives, done

**Next: Part 06: Progress and gamification patterns** (`docs/prompts/part-06-patterns-progress-gamification.md`). Type "Continue" or "Start Part 6." to begin.

What was done: every component in BUILD_PLAN §5.2: Card, Container/Stack/Grid, Separator, PageHeader, Dialog and ConfirmDialog, Sheet, DropdownMenu, Popover, Tabs, Accordion, Pagination, Toasts with `notify` (mounted in the root layout), Alert with the crisis tone, ProgressBar, EmptyState/ErrorState/LoadingState, Table and DataTable. Each has component tests and a styleguide section; a new States section shows loading, empty and error side by side.

Checks (final run): `pnpm verify` passed all 7 steps: test 202/202, e2e 28/28 (a11y 8/8, including scans with each overlay open in both themes), audit 0 problems with knip clean. Screenshots of the open dialog and bottom sheet at 375 and 1280 in both themes are in the key set. Report: `docs/reports/part-05-report.md`.

Decisions to know about:
- Use `notify.success / info / error / xp` for toasts; errors stay until dismissed.
- The crisis Alert is never dismissible and never animates; links inside it use its text colour.
- Open-overlay a11y scans cover the overlay itself (Radix hides the rest of the page while a modal is open).

---

## 2026-12-19: Part 04: Form and basic primitives, done

**Next: Part 05: Layout, overlay and feedback primitives** (`docs/prompts/part-05-primitives-overlays-feedback.md`).

What was done: all 22 primitives from BUILD_PLAN §5.1 (buttons, links, inputs, FormField, select, combobox, checkbox, radio, switch, slider, rating scale, badge, avatar, tooltip, skeleton, spinner, kbd, visually hidden, skip link) on Radix and cmdk, restyled to tokens, each with component tests and a styleguide section with every variant and state.

Checks (final run): `pnpm verify` passed all 7 steps: test 148/148, e2e 19/19 (a11y 6/6), audit 0 problems with knip clean. A full keyboard walk of the styleguide at 375 and 1280 px found a visible focus indicator on every stop. Report: `docs/reports/part-04-report.md`.

Decisions to know about:
- Q55: the shadcn registry host is blocked here, so components were written from shadcn's official GitHub sources; `components.json` is ready for the CLI.
- Disabled controls use `aria-disabled` (still focusable) at 0.7 opacity, which keeps button text at 3:1 or more (tested).
- The styleguide can force hover, focus and active states with `data-force-state`; Tailwind's own variants were extended for it.

---

## 2026-12-19: Part 03: Design tokens, fonts and theme, done

**Next: Part 04: Form and basic primitives** (`docs/prompts/part-04-primitives-forms.md`). Type "Continue" or "Start Part 4." to begin.

What was done:
- `packages/ui/src/tokens/tokens.ts` (every §6 token) → generated `theme.css` (CSS variables per theme + Tailwind v4 `@theme inline`, Tailwind defaults cleared), with a freshness test.
- Tailwind 4.3 in apps/web; Oswald + Inter via `next/font`; base styles (focus ring, selection, reduced motion).
- `ThemeProvider` / `ThemeToggle` (dark first, no flash, theme-color meta follows the theme), `useMediaQuery`, `useReducedMotion`.
- Emblem, wordmark, `icon.svg`, Apple icon (logo is a replaceable draft, Q08).
- `/styleguide` v1 with live contrast ratios (`contrastRatio` in `@bam/core`); a lint rule against raw colours in `.tsx`.

Checks (final run): `pnpm verify` passed all 7 steps: typecheck, lint, format, test 65/65, build, e2e 16/16 (a11y 6/6), audit:code 0 problems with knip clean. Frozen install and peers clean, `pnpm audit` clean. Screenshots: 12 PNG + 4 JPEG with no console problems. Report: `docs/reports/part-03-report.md`.

Corrections and decisions to know about:
- BUILD_PLAN §6.1: four contrast values corrected (rounding), and light `accent-hover` changed from #A2772F to #C99A4E, because dark button text on the old hover fill was only 4.4:1.
- `steel` is a chart fill and is held to 3:1 (graphics), not 4.5:1; `CONTRAST_MINIMUM` in tokens.ts records this.
- Spirit's icon is Sunrise; Flame is reserved for streaks.
- `cn()` now knows our token names (before, `cn("text-body", "text-text-muted")` dropped the font size).
- pnpm 12 needs an explicit build-script decision: `allowBuilds: { esbuild: false }` (without it CI's install would fail).
- The interim home, not-found and error pages now have token spacing (Tailwind's reset had removed it).

---

## 2026-12-19: Part 02: Quality gates, testing and CI, done

**Next: Part 03: Design tokens, fonts and theme** (`docs/prompts/part-03-design-tokens-theme.md`). Type "Continue" or "Start Part 3." to begin.

What was done:
- Vitest 5 (projects: core, db, scripts in node; ui, web in jsdom) with React Testing Library; core coverage of at least 90% is enforced. 23 tests.
- Playwright 1.66 + axe in a new `e2e/` workspace package: smoke spec, registry-driven a11y sweep (WCAG 2.2 AA, dark and light), route registry, theme/console/mock-session helpers.
- `pnpm screenshots`, `pnpm audit:code` (unit-tested rules + knip) and `pnpm verify` (7 steps, stops at the first failure, summary table).
- CI workflow (verify, gitleaks, `pnpm audit`) with every action pinned to a commit SHA; actionlint clean.
- Root tooling (`scripts/`, `vitest.config.ts`) is now type-checked and linted too.

Checks (final run): `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify` passed all 7 steps: typecheck, lint, format, test 23/23, build, e2e 6/6 (a11y 4/4), audit:code 0 problems and knip clean. Peers clean, `pnpm audit` clean. Screenshots: 6 PNG + 2 JPEG with no console problems. Report: `docs/reports/part-02-report.md`.

Fix to Part 01: the new a11y sweep found that the not-found link failed colour contrast in dark mode, because the page had no explicit background. `apps/web/app/globals.css` now sets the `Canvas`/`CanvasText` system colours (replaced by tokens in task 03.2). Part 01's checks were re-run in this part's final run and pass.

Decisions to know about:
- `pnpm e2e -- --grep @partNN` now filters correctly (pnpm 12 passes the `--` through; a small wrapper drops it).
- The e2e server never reuses a running server, so tests always hit the build they just made.
- The a11y sweep fails loudly on member/admin routes until persona support lands in Part 08 (task 08.7).
- CI has not run yet on GitHub; this push is its first run.

---

## 2026-12-19: Part 01: Monorepo scaffold, done

**Next: Part 02: Quality gates, testing and CI** (`docs/prompts/part-02-quality-gates.md`). Type "Continue" or "Start Part 2." to begin.

What was done:
- Turborepo + pnpm 12.30.1 workspace with `apps/web` (Next.js 16.5.3, React 19.3.1), `packages/core`, `packages/db`, `packages/ui` (one real export each) and `packages/config` (strict tsconfig bases, ESLint 10 flat configs, Prettier).
- Holding page (`h1` "Become-A-Man", the mission line, the six pillars from `@bam/core`), plus not-found and error pages.
- Root scripts, `.env.example`, `.gitignore`, `.nvmrc`, `.npmrc`, `.editorconfig`, README.

Checks (final run): typecheck 4/4, lint 7/7 (0 warnings), format clean, build OK, peers clean, clean-copy frozen install OK. Unit, e2e and axe: N/A until Part 02. Screenshots at 375/768/1280 in dark and light, with no overflow and no console errors. Report: `docs/reports/part-01-report.md`.

Decisions to know about:
- Q52: ESLint 10 is kept; the React and jsx-a11y plugins run on it with an explicit React version, and their peer range is widened with pnpm `overrides`. Next rules come from `@next/eslint-plugin-next` directly instead of `eslint-config-next`.
- Q53: Next's Cache Components (on by default in create-next-app 16.5) is left off until Part 59.
- Q54: sentence case for headings and buttons.
- `apps/web/AGENTS.md` is written by `next dev` (version-matched Next docs pointer) and is committed; upgrade nudges are off.
- An interim `app/icon.svg` stops a favicon 404; Part 03 (task 03.6) replaces it. Part 03 task 03.4 also picks up `color-scheme` per theme and `themeColor`.
- Turbo and Next telemetry are turned off in this container (machine setting only).

---

## 2026-12-18: Planning complete

**Next: Part 01: Monorepo scaffold** (`docs/prompts/part-01-monorepo-scaffold.md`). To start, type "Start Part 1."

What was done (planning session, no application code):
- `docs/PLAN.md`: Gibson's product plan, copied in unchanged.
- `docs/QUESTIONS.md`: 51 open, unclear, contradictory or missing items, each with the default assumed (Q01–Q51).
- `docs/BUILD_PLAN.md`: product summary, stack with versions checked on 2026-12-18 via `npm view`, repo structure, route map, component inventory, design system with contrast-checked tokens, data model with RLS, mock data layer, state and forms, testing strategy, security and privacy, build order (75 parts), risks.
- `docs/CHECKLIST.md`: 75 parts, 407 tasks plus C1/C2/C3/R verification items for each part, a coverage table mapping every PLAN.md item to a part and task, and the Deferred list.
- `docs/prompts/`: one self-contained prompt per part, each with the triple-check protocol.
- `CLAUDE.md`: project memory and the Continue routine.
- `.claude/skills/`: 7 project skills installed from supabase/agent-skills and vercel-labs/agent-skills (sources in its README).

Notes for the build:
- TypeScript is pinned to 6.0.x: the 7.x line is out, but typescript-eslint 8.76 and eslint-config-next 16.5 only support TypeScript below 6.1 (Q41). Re-check at Part 01.
- This container has Node 22 and Playwright's Chromium at `/opt/pw-browsers/chromium`; run Check 1 with `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify`.
- Planning added three items PLAN.md mentions that had no task: the skill tree (30.6), Pro early access to programs (21.1) and Pro tracker CSV export (26.4). Mentor review of Master-level work is on the Deferred list.
- Gibson's open decisions (PLAN.md "Open decisions") use the defaults in QUESTIONS.md Q01–Q12 until he answers them.
