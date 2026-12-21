# Become-A-Man: build checklist

The master task list. One section per part, in build order. Tick a box (`- [x]`) only when the work is done **and** its checks pass. Each part ends with three verification items (C1 automated, C2 spec audit, C3 experience audit) and a report item (R). A part is done only when every box in its section is ticked.

- Prompts: `docs/prompts/part-NN-<slug>.md` (one per part)
- Plan: `docs/PLAN.md` · Build plan: `docs/BUILD_PLAN.md` · Open questions: `docs/QUESTIONS.md` · Log: `docs/PROGRESS.md`

If a part has to be split, rename its tasks into `NNa`/`NNb` sections here and tell Gibson. If an earlier part needs a fix, untick the affected box, fix it, re-run its checks and note it in PROGRESS.md.

## Stages

| Stage | Parts |
| --- | --- |
| A Foundation | 01–02 (2 parts) |
| B Design system | 03–07 (5 parts) |
| C Front end on mock data | 08–39 (32 parts) |
| D Backend and wiring | 40–58 (19 parts) |
| E Launch readiness | 59–63 (5 parts) |
| F Mobile and later | 64–75 (12 parts) |

## Part 01: Monorepo scaffold

- **Goal:** Create the Turborepo monorepo that every later part builds on: pnpm workspaces, a Next.js 16 App Router app in `apps/web`, empty but buildable `packages/ui`, `packages/core`, `packages/db` and `packages/config`, strict TypeScript, ESLint and Prettier. No product features. At the end, `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm build` all pass, and the dev server serves a plain holding page.
- **Stage:** A Foundation
- **Depends on:** none
- **PLAN.md section:** Tech stack and architecture; Claude Code build prompts (Starter CLAUDE.md, prompt 1 "Scaffold")
- **BUILD_PLAN.md section:** §2 Tech stack, §3 Repository structure
- **Prompt:** [`docs/prompts/part-01-monorepo-scaffold.md`](prompts/part-01-monorepo-scaffold.md)

Tasks:

- [x] 01.1 Create the root workspace
- [x] 01.2 Create packages/config
- [x] 01.3 Create packages/core, packages/db and packages/ui
- [x] 01.4 Create apps/web (Next.js 16 App Router)
- [x] 01.5 Wire the root scripts and docs

Verification:

- [x] 01.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit (tests N/A until Part 02)
- [x] 01.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 01.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 01.R Report `docs/reports/part-01-report.md` written, PROGRESS.md entry added, commit `Part 01: Monorepo scaffold` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 02: Quality gates, testing and CI

- **Goal:** Install and wire every tool the triple-check protocol needs, so every later part can run `pnpm verify` and get a trustworthy answer: Vitest with React Testing Library; Playwright with axe-core; the screenshot script; the code-audit script and knip; `pnpm verify`; a GitHub Actions workflow that runs Check 1 on every push
- **Stage:** A Foundation
- **Depends on:** 01
- **PLAN.md section:** Claude Code build prompts (prompt 1: ESLint, Prettier and a GitHub Actions check; "Add tests for core logic")
- **BUILD_PLAN.md section:** §10 Testing strategy, §11 Security (secret scan, audit)
- **Prompt:** [`docs/prompts/part-02-quality-gates.md`](prompts/part-02-quality-gates.md)

Tasks:

- [x] 02.1 Set up Vitest
- [x] 02.2 Write the first unit and component tests
- [x] 02.3 Set up Playwright and axe
- [x] 02.4 Write the screenshot script
- [x] 02.5 Write the code audit script and knip
- [x] 02.6 Write the verify script
- [x] 02.7 Add CI

Verification:

- [x] 02.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 02.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 02.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 02.R Report `docs/reports/part-02-report.md` written, PROGRESS.md entry added, commit `Part 02: Quality gates, testing and CI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 03: Design tokens, fonts and theme

- **Goal:** Turn the brand into code: a typed token source in `packages/ui/src/tokens`; generated CSS variables for dark (the default) and light themes, mapped into Tailwind v4 `@theme`; Oswald and Inter fonts through `next/font`; a no-flash theme switch (next-themes); reduced-motion support; the first version of `/styleguide`, which shows every token Every later component uses these tokens and never raw values.
- **Stage:** B Design system
- **Depends on:** 02
- **PLAN.md section:** Brand and design direction (colour, type, design rules, design system)
- **BUILD_PLAN.md section:** §6 Design system spec (all of it), §5 intro rules
- **Prompt:** [`docs/prompts/part-03-design-tokens-theme.md`](prompts/part-03-design-tokens-theme.md)

Tasks:

- [x] 03.1 Write the token source
- [x] 03.2 Generate theme.css and set up Tailwind v4 (replaces the interim `app/globals.css` system colours from Part 02)
- [x] 03.3 Load the fonts
- [x] 03.4 Theme switching (includes the Part 01 follow-ups: `color-scheme` per theme and `viewport.themeColor`)
- [x] 03.5 Add the hooks
- [x] 03.6 Emblem, logo and icons (replaces the interim `app/icon.svg` from Part 01)
- [x] 03.7 Build /styleguide v1
- [x] 03.8 Forbid raw colour values

Verification:

- [x] 03.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 03.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 03.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 03.R Report `docs/reports/part-03-report.md` written, PROGRESS.md entry added, commit `Part 03: Design tokens, fonts and theme` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 04: Form and basic primitives

- **Goal:** Build the basic, form and inline primitives in `packages/ui` on shadcn/ui and Radix, restyled to our tokens, each with every variant and state from BUILD_PLAN §5.1, a component test, and a `/styleguide` section. These are the building blocks of every form and page.
- **Stage:** B Design system
- **Depends on:** 03
- **PLAN.md section:** Brand and design direction (design system: buttons, accessible rules)
- **BUILD_PLAN.md section:** §5.1 Primitives, §6.7 Accessibility, §9 Forms
- **Prompt:** [`docs/prompts/part-04-primitives-forms.md`](prompts/part-04-primitives-forms.md)

Tasks:

- [x] 04.1 Initialise shadcn for the monorepo
- [x] 04.2 Button and IconButton
- [x] 04.3 Text inputs and FormField
- [x] 04.4 Choice controls
- [x] 04.5 Display primitives
- [x] 04.6 Styleguide sections
- [x] 04.7 Export map

Verification:

- [x] 04.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 04.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 04.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 04.R Report `docs/reports/part-04-report.md` written, PROGRESS.md entry added, commit `Part 04: Form and basic primitives` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 05: Layout, overlay and feedback primitives

- **Goal:** Complete the primitive layer with surfaces, overlays and feedback: Card, Dialog, Sheet, DropdownMenu, Popover, Tabs, Accordion; Toast, Alert (including the crisis tone), ProgressBar, Separator, Table/DataTable, Pagination; EmptyState, ErrorState, LoadingState; layout helpers and PageHeader Every later screen's loading, empty and error states come from here.
- **Stage:** B Design system
- **Depends on:** 04
- **PLAN.md section:** Brand and design direction (design system, "one primary action per screen", accessible)
- **BUILD_PLAN.md section:** §5.2 Layout, overlay and feedback primitives, §6.4 Motion, §6.7
- **Prompt:** [`docs/prompts/part-05-primitives-overlays-feedback.md`](prompts/part-05-primitives-overlays-feedback.md)

Tasks:

- [x] 05.1 Surfaces and layout helpers
- [x] 05.2 Overlays
- [x] 05.3 Navigation in place
- [x] 05.4 Feedback
- [x] 05.5 State components
- [x] 05.6 Table and DataTable
- [x] 05.7 Styleguide sections

Verification:

- [x] 05.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 05.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 05.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 05.R Report `docs/reports/part-05-report.md` written, PROGRESS.md entry added, commit `Part 05: Layout, overlay and feedback primitives` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 06: Progress and gamification patterns

- **Goal:** Build the patterns that make progress visible: the Man Score **HexagonChart** (an accessible SVG radar of the six pillars); ProgressRing, StatTile; RankBadge for all six ranks, XPBar, StreakFlame, BadgeMedal; PillarChip; the 30-day MetricChart (line and bar, with Recharts) They are pure presentational components fed by props, shown on `/styleguide` in every state.
- **Stage:** B Design system
- **Depends on:** 05
- **PLAN.md section:** Core features (dashboard: Man Score hexagon, streaks, progress always visible), Engagement and gamification (ranks, badges), Brand (micro-interactions)
- **BUILD_PLAN.md section:** §5.3 (HexagonChart, ProgressRing, StatTile, RankBadge, XPBar, StreakFlame, BadgeMedal, PillarChip, MetricChart), §6.4 Motion, §6.7 item 9
- **Prompt:** [`docs/prompts/part-06-patterns-progress-gamification.md`](prompts/part-06-patterns-progress-gamification.md)

Tasks:

- [x] 06.1 HexagonChart
- [x] 06.2 ProgressRing and StatTile
- [x] 06.3 Ranks and XP
- [x] 06.4 Streaks and badges
- [x] 06.5 MetricChart
- [x] 06.6 Styleguide sections

Verification:

- [x] 06.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 06.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 06.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 06.R Report `docs/reports/part-06-report.md` written, PROGRESS.md entry added, commit `Part 06: Progress and gamification patterns` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 07: Content and interaction patterns

- **Goal:** Build the remaining patterns and the marketing page sections, so every Stage C screen can be assembled from finished parts: lesson, track and program cards; mission and habit controls with satisfying tick animations; tracker rows; chat bubbles and composer; pricing cards and locks; the usage meter, video player shell, timers and the crisis panel; the §5.4 sections: Hero, PillarGrid, FAQ, CTASection and the rest
- **Stage:** B Design system
- **Depends on:** 06
- **PLAN.md section:** Curriculum architecture (lesson cards, five parts), Core features (missions, habits, trackers), AI features (chat), Business model (pricing, locks), Brand (micro-interactions)
- **BUILD_PLAN.md section:** §5.3 (LessonCard, TrackCard, ProgramCard, MissionCard, HabitTick, HabitGrid, TrackerRow, ChatBubble, Composer, NextActionCard, QuoteCard, PricingCard, Stepper, LockedOverlay, UpgradePrompt, UsageMeter, VideoPlayer, TimerDisplay, CalculatorResult, CrisisPanel, ShareCard), §5.4 sections
- **Prompt:** [`docs/prompts/part-07-patterns-content-interaction.md`](prompts/part-07-patterns-content-interaction.md)

Tasks:

- [x] 07.1 Learning cards
- [x] 07.2 Missions and habits (includes: install `motion` 15.x for the habit-tick spring, moved from Part 06)
- [x] 07.3 Tracker row and timers
- [x] 07.4 Chat patterns
- [x] 07.5 Commerce and gating patterns
- [x] 07.6 Media, stepper, quote and share
- [x] 07.7 Page sections
- [x] 07.8 Styleguide sections

Verification:

- [x] 07.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 07.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 07.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 07.R Report `docs/reports/part-07-report.md` written, PROGRESS.md entry added, commit `Part 07: Content and interaction patterns` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 08: Domain types and mock data layer

- **Goal:** Build the typed backbone of the front end: Zod schemas and types for every domain object in `packages/core`; the core business logic: entitlements, Man Score scoring, XP and ranks, streaks and days, feature flags; repository interfaces for every area in `packages/db`; a deterministic in-memory mock data source with personas and scenarios, plus a contract test suite Every Stage C screen reads data through this layer. Stage D swaps in Supabase behind the same interfaces.
- **Stage:** C Front end on mock data
- **Depends on:** 02
- **PLAN.md section:** Data model; Personalization and AI (Man Profile); Business model (tiers); Engagement (ranks, XP); Curriculum (structure)
- **BUILD_PLAN.md section:** §8 Mock data layer (all), §7 Data model (entities), §9 State and validation, §3 packages/core and packages/db
- **Prompt:** [`docs/prompts/part-08-domain-types-mock-data.md`](prompts/part-08-domain-types-mock-data.md)

Split on 2026-12-20 into 08a and 08b (too big for one session; CLAUDE.md). Each half has its own checks, report and commit. Prompt: the same file; 08a covers tasks 08.1–08.3, 08b covers 08.4–08.8.

### Part 08a: Core domain (constants, schemas, business logic)

Tasks:

- [x] 08.1 Core constants
- [x] 08.2 Domain schemas
- [x] 08.3 Business logic in core

Verification:

- [x] 08a.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 08a.C2 Check 2 (spec audit) passes: tasks 08.1–08.3 and acceptance criteria 1, 2, 3, 7 and 10 PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 08a.C3 Check 3 (experience audit) passes: no screens in 08a; full regression green and the styleguide unchanged apart from intended data sources
- [x] 08a.R Report `docs/reports/part-08a-report.md` written, PROGRESS.md entry added, commit `Part 08a: Core domain types and business logic` pushed

### Part 08b: Repositories, mock data source and session

Tasks:

- [x] 08.4 Repository interfaces
- [x] 08.5 Mock store and seeds
- [x] 08.6 Personas and scenarios
- [x] 08.7 Wire the data source and session into apps/web (includes: persona and scenario support in the e2e a11y sweep, so member and admin routes can be registered)
- [x] 08.8 Contract test suite

Verification:

- [x] 08b.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, contract tests, build, e2e, axe, code audit
- [x] 08b.C2 Check 2 (spec audit) passes: tasks 08.4–08.8 and acceptance criteria 4, 5, 6, 8 and 9 PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 08b.C3 Check 3 (experience audit) passes: the persona summary script output is in the report for Gibson; full regression green
- [x] 08b.R Report `docs/reports/part-08b-report.md` written, PROGRESS.md entry added, commit `Part 08b: Repositories and mock data layer` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 09: App shells and navigation

- **Goal:** Build the three layouts every page sits in: the public **SiteHeader/SiteFooter** layout; the logged-in **AcademyShell**: a sidebar on desktop, a top bar and a bottom tab bar on mobile; the **AdminShell** Also build the mock-mode **DevToolbar**, the route groups with guards, and global loading, error and not-found pages. After this part, every route in BUILD_PLAN §4 can be added as a thin page inside the right shell.
- **Stage:** C Front end on mock data
- **Depends on:** 07, 08
- **PLAN.md section:** Site map and user flows (public site, logged-in academy, admin); Brand (mobile first, one primary action per screen)
- **BUILD_PLAN.md section:** §4 Route map (layouts), §5.5 App shells, §6.5 Breakpoints, §6.7 (skip link, landmarks, consistent help)
- **Prompt:** [`docs/prompts/part-09-app-shells-navigation.md`](prompts/part-09-app-shells-navigation.md)

Tasks:

- [x] 09.1 Navigation config (includes: wrap the app in `LinkProvider` with Next's `<Link>` so `AppLink` navigates on the client; from Part 07)
- [x] 09.2 Public layout
- [x] 09.3 AcademyShell
- [x] 09.4 AdminShell and the other layouts
- [x] 09.5 DevToolbar (includes: an e2e test that switching persona changes the signed-in member shown in the shell; the fixture and server-side switch are tested in Part 08b)
- [x] 09.6 Global states
- [x] 09.7 Section stubs and the route registry

Verification:

- [x] 09.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [x] 09.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [x] 09.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [x] 09.R Report `docs/reports/part-09-report.md` written, PROGRESS.md entry added, commit `Part 09: App shells and navigation` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 10: Marketing: Home

- **Goal:** Build the Home page, which turns a visitor from TikTok or Instagram into a free member: a manifesto hero; the six pillars; how it works; Gibson's member-zero story; real testimonials only; a pricing teaser; a join call to action Mobile first, fast and in the brand voice.
- **Stage:** C Front end on mock data
- **Depends on:** 09
- **PLAN.md section:** Site map → Public site (Home); Vision and positioning; Brand and design direction; Content production (build in public, member zero)
- **BUILD_PLAN.md section:** §4.1 `/`, §5.4 sections, §6.8 voice
- **Prompt:** [`docs/prompts/part-10-marketing-home.md`](prompts/part-10-marketing-home.md)

Tasks:

- [ ] 10.1 Write the Home copy
- [ ] 10.2 Build the Home sections
- [ ] 10.3 Metadata
- [ ] 10.4 Performance basics
- [ ] 10.5 Analytics hooks

Verification:

- [ ] 10.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 10.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 10.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 10.R Report `docs/reports/part-10-report.md` written, PROGRESS.md entry added, commit `Part 10: Marketing: Home` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 11: Marketing: Academy and Programs

- **Goal:** Show visitors the whole curriculum before they join: the Academy overview; a page per pillar; a preview page per track (levels and lesson titles, with free Foundation tracks marked); the Programs index; a landing page per program All are statically generated from the mock data source.
- **Stage:** C Front end on mock data
- **Depends on:** 10
- **PLAN.md section:** Site map → Public site (The Academy, Programs); Curriculum architecture (pillars, tracks, levels, programs)
- **BUILD_PLAN.md section:** §4.1 academy and programs routes
- **Prompt:** [`docs/prompts/part-11-marketing-academy-programs.md`](prompts/part-11-marketing-academy-programs.md)

Tasks:

- [ ] 11.1 /academy
- [ ] 11.2 /academy/[pillar]
- [ ] 11.3 /academy/[pillar]/[track]
- [ ] 11.4 /programs and /programs/[slug]
- [ ] 11.5 Write the copy
- [ ] 11.6 Metadata and structured data

Verification:

- [ ] 11.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 11.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 11.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 11.R Report `docs/reports/part-11-report.md` written, PROGRESS.md entry added, commit `Part 11: Marketing: Academy and Programs` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 12: Marketing: Pricing and Forge

- **Goal:** Build the pricing page (tier comparison, monthly/yearly toggle, FAQ, guarantee) and the Forge high-ticket sales page with its multi-step application form. The form validates and "submits" to the mock ForgeRepository; Part 73 adds the real pipeline.
- **Stage:** C Front end on mock data
- **Depends on:** 10
- **PLAN.md section:** Business model (tier table, high-ticket offer, payments); Site map → Pricing, Forge
- **BUILD_PLAN.md section:** §4.1 /pricing, /forge, /forge/apply; §5.4 PricingTable, ComparisonTable, FAQ
- **Prompt:** [`docs/prompts/part-12-marketing-pricing-forge.md`](prompts/part-12-marketing-pricing-forge.md)

Tasks:

- [ ] 12.1 Pricing data
- [ ] 12.2 /pricing
- [ ] 12.3 /forge
- [ ] 12.4 /forge/apply
- [ ] 12.5 /forge/apply/thanks

Verification:

- [ ] 12.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 12.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 12.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 12.R Report `docs/reports/part-12-report.md` written, PROGRESS.md entry added, commit `Part 12: Marketing: Pricing and Forge` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 13: Marketing: About, Blog, Resources, Legal shell

- **Goal:** Build the rest of the public site: About / The Movement (Gibson's story, the code, social links); the Blog (index and article pages from MDX files); Free Resources (lead magnets in exchange for an email); the Legal page shell for all seven legal pages, showing clearly marked draft text
- **Stage:** C Front end on mock data
- **Depends on:** 10
- **PLAN.md section:** Site map → Blog and Free Resources, About / The Movement, Legal; Content production (newsletter, lead magnets); Safety, legal and risks (legal pages needed)
- **BUILD_PLAN.md section:** §4.1 /about, /blog, /resources, /legal/[slug]
- **Prompt:** [`docs/prompts/part-13-marketing-about-blog-resources-legal.md`](prompts/part-13-marketing-about-blog-resources-legal.md)

Tasks:

- [ ] 13.1 MDX loader
- [ ] 13.2 /about
- [ ] 13.3 Blog
- [ ] 13.4 Resources
- [ ] 13.5 Legal shell
- [ ] 13.6 Footer links

Verification:

- [ ] 13.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 13.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 13.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 13.R Report `docs/reports/part-13-report.md` written, PROGRESS.md entry added, commit `Part 13: Marketing: About, Blog, Resources, Legal shell` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 14: Man Score quiz and waitlist

- **Goal:** Build the top-of-funnel lead magnet: a public Man Score quiz (12 quick questions across the six pillars); a results page with the hexagon, the weakest pillar and an email capture; the pre-launch `/waitlist` page Phase 0's gate is 200 waitlist emails, so this must be shareable, fast and convincing. Results carry into signup.
- **Stage:** C Front end on mock data
- **Depends on:** 10
- **PLAN.md section:** Growth loops (Man Score quiz lead magnet); Phased roadmap (Phase 0 gate: 200 waitlist emails); Personalization (self-assessment)
- **BUILD_PLAN.md section:** §4.1 /man-score, /man-score/quiz, /man-score/results, /waitlist
- **Prompt:** [`docs/prompts/part-14-man-score-quiz-waitlist.md`](prompts/part-14-man-score-quiz-waitlist.md)

Tasks:

- [ ] 14.1 Question bank
- [ ] 14.2 /man-score landing
- [ ] 14.3 /man-score/quiz
- [ ] 14.4 /man-score/results
- [ ] 14.5 /waitlist

Verification:

- [ ] 14.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 14.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 14.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 14.R Report `docs/reports/part-14-report.md` written, PROGRESS.md entry added, commit `Part 14: Man Score quiz and waitlist` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 15: Auth screens (mock)

- **Goal:** Build every auth screen on the mock AuthRepository: sign up: email and password, Google, and Apple behind a flag, plus birth year, an 18+ confirmation and terms consent; log in; forgot password, reset password and verify email; log out They have accessible forms, clear errors, and keep the chosen plan and Man Score result through sign-up. Part 44 swaps in Supabase Auth without changing these screens.
- **Stage:** C Front end on mock data
- **Depends on:** 09
- **PLAN.md section:** Key flows (Sign-up: join free with email or Google or Apple); Safety (18+); Site map
- **BUILD_PLAN.md section:** §4.2 auth routes, §6.7 items 6–7 (accessible authentication), §8 point 7 (mock auth)
- **Prompt:** [`docs/prompts/part-15-auth-screens.md`](prompts/part-15-auth-screens.md)

Tasks:

- [ ] 15.1 Auth schemas
- [ ] 15.2 /signup
- [ ] 15.3 /login
- [ ] 15.4 Password recovery
- [ ] 15.5 /verify-email and log out
- [ ] 15.6 Auth guards and redirects

Verification:

- [ ] 15.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 15.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 15.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 15.R Report `docs/reports/part-15-report.md` written, PROGRESS.md entry added, commit `Part 15: Auth screens (mock)` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 16: Onboarding: Man Profile quiz and plan reveal

- **Goal:** Build the 5 to 8 minute onboarding that creates the Man Profile: one question per screen with a progress bar, covering every input in the plan's Man Profile table; the starting pillar scores and Man Score, computed and saved; a personal plan reveal screen (a starting Man Score, the weakest pillar and a first-week preview from a rules-based plan; Part 53 upgrades it with AI)
- **Stage:** C Front end on mock data
- **Depends on:** 15
- **PLAN.md section:** Personalization and AI → The Man Profile (all inputs); Key flows (onboarding quiz, personal plan revealed); AI features 2 (plan generator, revealed here as a preview)
- **BUILD_PLAN.md section:** §4.2 onboarding routes, §9 forms (RHF + Zod, sessionStorage draft)
- **Prompt:** [`docs/prompts/part-16-onboarding-man-profile.md`](prompts/part-16-onboarding-man-profile.md)

Tasks:

- [ ] 16.1 Step config
- [ ] 16.2 Onboarding UI
- [ ] 16.3 Save onboarding
- [ ] 16.4 Starter plan
- [ ] 16.5 /onboarding/plan reveal
- [ ] 16.6 Reusable ManProfileForm

Verification:

- [ ] 16.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 16.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 16.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 16.R Report `docs/reports/part-16-report.md` written, PROGRESS.md entry added, commit `Part 16: Onboarding: Man Profile quiz and plan reveal` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 17: Dashboard core cards

- **Goal:** Build the dashboard, the one screen that tells a man where he stands and what to do today: the Man Score card (hexagon, score and weakest pillar); Today (missions done/skip, habits with tick, today's lesson); the Daily Briefing card; Streaks; Continue learning; the Rank/XP card Each card has loading, empty and error states. The layout is mobile-first.
- **Stage:** C Front end on mock data
- **Depends on:** 16
- **PLAN.md section:** Core features → The dashboard (Man Score, Today, Streaks, Continue learning); AI features 3 (Daily Briefing card); Engagement (ranks)
- **BUILD_PLAN.md section:** §4.3 /app, §5.3 patterns, §9 optimistic UI
- **Prompt:** [`docs/prompts/part-17-dashboard-core-cards.md`](prompts/part-17-dashboard-core-cards.md)

Tasks:

- [ ] 17.1 Load the dashboard data
- [ ] 17.2 ManScoreCard (includes: check the md hexagon at 375 px with real content, about 150 px wide with corner labels; from Part 06)
- [ ] 17.3 TodayCard
- [ ] 17.4 BriefingCard
- [ ] 17.5 StreaksCard, ContinueLearningCard and RankCard
- [ ] 17.6 Layout and actions

Verification:

- [ ] 17.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 17.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 17.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 17.R Report `docs/reports/part-17-report.md` written, PROGRESS.md entry added, commit `Part 17: Dashboard core cards` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 18: Dashboard custom layout and evening check-in

- **Goal:** Let members make the dashboard their own (pin, hide and reorder cards, saved per member, with keyboard and button alternatives to drag), and build the evening check-in that closes the daily loop: mood and energy; wins; tomorrow's intention; saving the streak and writing a journal entry
- **Stage:** C Front end on mock data
- **Depends on:** 17
- **PLAN.md section:** Core features → The dashboard (custom layout: pin, hide, reorder); Key flows (Daily loop: evening check-in, streak saved); Tools (journal evening review)
- **BUILD_PLAN.md section:** §5 (drag and drop rules), §6.7 item 4 (2.5.7 Dragging Movements), §7 dashboard_layouts
- **Prompt:** [`docs/prompts/part-18-dashboard-layout-checkin.md`](prompts/part-18-dashboard-layout-checkin.md)

Tasks:

- [ ] 18.1 Layout model
- [ ] 18.2 Edit-layout mode
- [ ] 18.3 Persist the layout
- [ ] 18.4 /app/check-in
- [ ] 18.5 Reminder banner

Verification:

- [ ] 18.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 18.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 18.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 18.R Report `docs/reports/part-18-report.md` written, PROGRESS.md entry added, commit `Part 18: Dashboard custom layout and evening check-in` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 19: Learn: pillars and tracks

- **Goal:** Build the logged-in curriculum browser: the Learn home (active tracks, pillars, recommended tracks by profile); pillar pages; track pages with levels, lessons, progress and tier locks Personalization changes the **order** things appear in, never what is visible (Q16).
- **Stage:** C Front end on mock data
- **Depends on:** 09
- **PLAN.md section:** Curriculum architecture (Pillar → Track → Level → Lesson; three levels; free Foundation); Site map → Learn
- **BUILD_PLAN.md section:** §4.3 learn routes, §5.3 LessonCard, TrackCard, LockedOverlay
- **Prompt:** [`docs/prompts/part-19-learn-browse.md`](prompts/part-19-learn-browse.md)

Tasks:

- [ ] 19.1 Personalised ordering
- [ ] 19.2 /app/learn
- [ ] 19.3 /app/learn/[pillar]
- [ ] 19.4 /app/learn/[pillar]/[track]
- [ ] 19.5 Gating

Verification:

- [ ] 19.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 19.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 19.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 19.R Report `docs/reports/part-19-report.md` written, PROGRESS.md entry added, commit `Part 19: Learn: pillars and tracks` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 20: Lesson page (five parts)

- **Goal:** Build the lesson page with the five-part layout every lesson shares: 1. **Learn:** video or article 2. **Understand:** key ideas, a framework and library links 3. **Apply:** a mission to do within 24 to 72 hours, which can be added to Today 4. **Track:** the habit or metric the lesson adds 5. **Reflect:** a journal prompt with a mock AI debrief Add Mark complete with XP, and next and previous lesson navigation. Lesson bodies render from MDX.
- **Stage:** C Front end on mock data
- **Depends on:** 19
- **PLAN.md section:** Curriculum architecture → "Every lesson has the same five parts" (Learn, Understand, Apply, Track, Reflect); Academy video production (captions)
- **BUILD_PLAN.md section:** §4.3 lesson route, §5.3 VideoPlayer, MissionCard, §6.7 item 10 (captions)
- **Prompt:** [`docs/prompts/part-20-lesson-page.md`](prompts/part-20-lesson-page.md)

Tasks:

- [ ] 20.1 Lesson MDX format
- [ ] 20.2 Write 3 sample lessons
- [ ] 20.3 Lesson layout
- [ ] 20.4 The five sections
- [ ] 20.5 Completion and navigation

Verification:

- [ ] 20.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 20.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 20.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 20.R Report `docs/reports/part-20-report.md` written, PROGRESS.md entry added, commit `Part 20: Lesson page (five parts)` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 21: Programs in the academy and My progress

- **Goal:** Build guided programs inside the academy: the program list, program detail with enrolment, the day view (lessons plus missions, mark the day done), and a My progress page across tracks and programs. Free members get the 7-Day Reset, and everything else is Core and above.
- **Stage:** C Front end on mock data
- **Depends on:** 20
- **PLAN.md section:** Curriculum architecture → Programs (guided paths); Business model (Free: 7-Day Reset only)
- **BUILD_PLAN.md section:** §4.3 programs and progress routes
- **Prompt:** [`docs/prompts/part-21-programs-in-app.md`](prompts/part-21-programs-in-app.md)

Tasks:

- [ ] 21.1 /app/learn/programs
- [ ] 21.2 /app/learn/programs/[slug]
- [ ] 21.3 Day view
- [ ] 21.4 Missions flow into Today
- [ ] 21.5 /app/learn/progress

Verification:

- [ ] 21.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 21.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 21.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 21.R Report `docs/reports/part-21-report.md` written, PROGRESS.md entry added, commit `Part 21: Programs in the academy and My progress` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 22: Knowledge Library and Ask the Library UI

- **Goal:** Build the Knowledge Library: browse and search every item type; filter by type, pillar and topic; an item page per type; the Ask the Library chat-style screen with cited answers, from mock answers now and live in Part 54 Faith passages follow the member's tradition and visibility.
- **Stage:** C Front end on mock data
- **Depends on:** 19
- **PLAN.md section:** Curriculum architecture → The Knowledge Library (book summaries, frameworks, role model profiles, scripture and philosophy passages, quotes, glossary; tagged by pillar and topic); AI features 5 (Ask the Library)
- **BUILD_PLAN.md section:** §4.3 library routes, §7 library_items
- **Prompt:** [`docs/prompts/part-22-library.md`](prompts/part-22-library.md)

Tasks:

- [ ] 22.1 /app/library index
- [ ] 22.2 Item pages
- [ ] 22.3 Faith handling
- [ ] 22.4 /app/library/ask

Verification:

- [ ] 22.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 22.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 22.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 22.R Report `docs/reports/part-22-report.md` written, PROGRESS.md entry added, commit `Part 22: Knowledge Library and Ask the Library UI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 23: Coach chat UI

- **Goal:** Build the AI Coach experience on the mock streaming coach: the thread list; the chat with streaming replies; the "one concrete next action" card that adds to Today; the usage meter and limit-reached state; the crisis screen that replaces coaching when risk is detected It must feel fast, calm and safe. Part 52 swaps in Claude behind the same interface.
- **Stage:** C Front end on mock data
- **Depends on:** 17
- **PLAN.md section:** AI features 1 (AI Coach: knows profile, ends with one concrete next action); Guardrails (crisis detection, usage limits, see and delete memory); Business model (AI limits per tier)
- **BUILD_PLAN.md section:** §4.3 coach routes, §5.3 ChatBubble, Composer, NextActionCard, CrisisPanel, UsageMeter, §11 item 8
- **Prompt:** [`docs/prompts/part-23-coach-chat.md`](prompts/part-23-coach-chat.md)

Tasks:

- [ ] 23.1 /app/coach
- [ ] 23.2 Chat thread
- [ ] 23.3 Streaming
- [ ] 23.4 Next action
- [ ] 23.5 Limits
- [ ] 23.6 Crisis
- [ ] 23.7 AI disclaimer

Verification:

- [ ] 23.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 23.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 23.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 23.R Report `docs/reports/part-23-report.md` written, PROGRESS.md entry added, commit `Part 23: Coach chat UI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 24: Scenario Simulator and Manipulation Detector UI

- **Goal:** Build two practice tools on mock AI responses: the **Scenario Simulator**: pick a hard conversation, role-play it with the AI, then get a score and coaching; the **Manipulation Detector**: paste a message or describe a situation, see the named tactics and an honest response Both are framed strictly for recognition, defence and honest leadership.
- **Stage:** C Front end on mock data
- **Depends on:** 23
- **PLAN.md section:** AI features 6 (Scenario Simulator: job interview, sales call, approaching a woman, setting a boundary, resisting a manipulation tactic; AI scores and coaches) and 7 (Manipulation Detector: names tactics, suggests honest response; defensive by design); Safety (manipulation content)
- **BUILD_PLAN.md section:** §4.3 simulator and detector routes
- **Prompt:** [`docs/prompts/part-24-coach-tools.md`](prompts/part-24-coach-tools.md)

Tasks:

- [ ] 24.1 Scenario catalogue
- [ ] 24.2 /app/coach/simulator
- [ ] 24.3 Run a scenario
- [ ] 24.4 /app/coach/detector
- [ ] 24.5 Tactic taxonomy

Verification:

- [ ] 24.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 24.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 24.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 24.R Report `docs/reports/part-24-report.md` written, PROGRESS.md entry added, commit `Part 24: Scenario Simulator and Manipulation Detector UI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 25: Briefing, Weekly Review, Insights and Plan UI

- **Goal:** Build the screens for the AI's scheduled and planning features on mock data: the full Daily Briefing; the Sunday Weekly Review with "accept next week's focus"; Journal Insights patterns; the Personal Plan view (30, 60 or 90 days, with weekly focuses and daily missions) and its re-plan flow
- **Stage:** C Front end on mock data
- **Depends on:** 23
- **PLAN.md section:** AI features 2 (Personal Plan Generator: 30/60/90 day plan; re-plans when behind), 3 (Daily Briefing), 4 (Weekly Review: scores pillars, one win, one weakness, next week's focus), 8 (Journal Insights); Key flows (Weekly loop)
- **BUILD_PLAN.md section:** §4.3 coach/review, briefing, insights and plan routes
- **Prompt:** [`docs/prompts/part-25-ai-reviews-plans-ui.md`](prompts/part-25-ai-reviews-plans-ui.md)

Tasks:

- [ ] 25.1 AI output schemas
- [ ] 25.2 /app/coach/briefing
- [ ] 25.3 Weekly Review
- [ ] 25.4 /app/coach/insights
- [ ] 25.5 /app/coach/plan

Verification:

- [ ] 25.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 25.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 25.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 25.R Report `docs/reports/part-25-report.md` written, PROGRESS.md entry added, commit `Part 25: Briefing, Weekly Review, Insights and Plan UI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 26: Trackers: hub, habits and charts

- **Goal:** Build the tracker foundation: the Track hub (today's logging at a glance and quick-add for every tracker); the full Habit tracker (create, edit, archive, schedule, week grid, streaks); one generic tracker entry form and a 30-day chart view Parts 27 and 28 configure these for each tracker.
- **Stage:** C Front end on mock data
- **Depends on:** 17
- **PLAN.md section:** Core features → Trackers and tracksheets (habit tracker; flexible tracker_entries design tip); Streaks
- **BUILD_PLAN.md section:** §4.3 /app/track and habits, §7 habits, habit_logs, tracker_entries
- **Prompt:** [`docs/prompts/part-26-trackers-habits-core.md`](prompts/part-26-trackers-habits-core.md)

Tasks:

- [ ] 26.1 Tracker config
- [ ] 26.2 /app/track hub
- [ ] 26.3 Habit tracker
- [ ] 26.4 Generic tracker components
- [ ] 26.5 Actions

Verification:

- [ ] 26.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 26.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 26.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 26.R Report `docs/reports/part-26-report.md` written, PROGRESS.md entry added, commit `Part 26: Trackers: hub, habits and charts` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 27: Trackers: workouts, body and discipline

- **Goal:** Build the Strength and Character trackers on the generic tracker foundation: the **Workout log** (exercises with sets, reps and weight; personal records detected and celebrated); **Body and health** (weight, sleep, steps, water, mood, energy); the **Discipline log** (urges resisted, no-phone hours, cold showers, early wakes)
- **Stage:** C Front end on mock data
- **Depends on:** 26
- **PLAN.md section:** Trackers table (Workout log: exercises, sets, reps, weight, PRs; Body and health: weight, sleep hours, steps, water, mood, energy; Discipline log: urges resisted, no-phone hours, cold showers, early wakes)
- **BUILD_PLAN.md section:** §4.3 workouts, body, discipline routes
- **Prompt:** [`docs/prompts/part-27-trackers-body-workout-discipline.md`](prompts/part-27-trackers-body-workout-discipline.md)

Tasks:

- [ ] 27.1 Workout model
- [ ] 27.2 Workout pages
- [ ] 27.3 Body and health
- [ ] 27.4 Discipline log
- [ ] 27.5 Tier

Verification:

- [ ] 27.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 27.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 27.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 27.R Report `docs/reports/part-27-report.md` written, PROGRESS.md entry added, commit `Part 27: Trackers: workouts, body and discipline` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 28: Trackers: goals, money, reading, social and faith

- **Goal:** Build the remaining five trackers: **Goals** with milestones and percent complete; **Money** (income, savings, side-hustle revenue); **Reading** (books, pages, takeaways); **Social reps** (conversations, approaches, networking contacts); **Faith** (prayer, scripture, service, place of worship), shown only when the member has faith turned on
- **Stage:** C Front end on mock data
- **Depends on:** 26
- **PLAN.md section:** Trackers table (Goal tracker: milestones, percent; Money tracker: income, savings, side-hustle revenue; Reading log: books, pages, takeaways; Social reps: conversations started, approaches, networking contacts; Faith log: prayer, scripture, service, attendance)
- **BUILD_PLAN.md section:** §4.3 goals, money, reading, social, faith routes
- **Prompt:** [`docs/prompts/part-28-trackers-goals-money-reading-social-faith.md`](prompts/part-28-trackers-goals-money-reading-social-faith.md)

Tasks:

- [ ] 28.1 Goals
- [ ] 28.2 Money
- [ ] 28.3 Reading
- [ ] 28.4 Social reps
- [ ] 28.5 Faith

Verification:

- [ ] 28.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 28.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 28.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 28.R Report `docs/reports/part-28-report.md` written, PROGRESS.md entry added, commit `Part 28: Trackers: goals, money, reading, social and faith` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 29: Tools: journal, focus timer and routines

- **Goal:** Build the daily-practice tools: the Tools hub; the guided **Journal** (morning intention, evening review, gratitude, confession and redemption, and free writing, with mood); the **Focus timer** with lock-in mode; the **Routine Builder** with a step-by-step runner and timers
- **Stage:** C Front end on mock data
- **Depends on:** 17
- **PLAN.md section:** Tools → Journal (guided prompts: morning intention, evening review, gratitude, confession and redemption); Focus timer with lock-in mode; Routine Builder (morning and night routines with timers)
- **BUILD_PLAN.md section:** §4.3 tools routes, §7 journal_entries, focus_sessions, routines
- **Prompt:** [`docs/prompts/part-29-tools-journal-focus-routines.md`](prompts/part-29-tools-journal-focus-routines.md)

Tasks:

- [ ] 29.1 /app/tools hub
- [ ] 29.2 Journal
- [ ] 29.3 Focus timer
- [ ] 29.4 Routines

Verification:

- [ ] 29.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 29.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 29.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 29.R Report `docs/reports/part-29-report.md` written, PROGRESS.md entry added, commit `Part 29: Tools: journal, focus timer and routines` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 30: Tools: vision board, life plan, values and role models

- **Goal:** Build the identity tools: the **Vision Board** (images and statements of the man he is becoming); the **Life Plan** (1, 5 and 10 year visions per pillar); the **Values Finder** (pick, rank and write a personal code); the **Role Model Board** (the men he studies, their traits and lessons); the **Skill Tree** (the skills he chose in his Man Profile, with levels and weekly practice missions) These feed the coach's personalization.
- **Stage:** C Front end on mock data
- **Depends on:** 29
- **PLAN.md section:** Tools → Vision Board builder (images and statements), Life Plan builder (1, 5 and 10 year vision by pillar), Values Finder (pick and rank core values, write a personal code), Role Model Board (men he studies, traits, lessons)
- **BUILD_PLAN.md section:** §4.3 tools routes, §7 vision_items, life_plans, personal_values, personal_code, role_models
- **Prompt:** [`docs/prompts/part-30-tools-vision-lifeplan-values-rolemodels.md`](prompts/part-30-tools-vision-lifeplan-values-rolemodels.md)

Tasks:

- [ ] 30.1 Vision Board
- [ ] 30.2 Life Plan
- [ ] 30.3 Values Finder
- [ ] 30.4 Role Model Board
- [ ] 30.5 Tier
- [ ] 30.6 Skill Tree

Verification:

- [ ] 30.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 30.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 30.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 30.R Report `docs/reports/part-30-report.md` written, PROGRESS.md entry added, commit `Part 30: Tools: vision board, life plan, values and role models` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 31: Tools: calculators and templates

- **Goal:** Build the three calculators, with pure formulas in core and accessible forms, and all 12 fillable templates, which are saved in-app and printable or savable as PDF through a print stylesheet (Q34).
- **Stage:** C Front end on mock data
- **Depends on:** 29
- **PLAN.md section:** Tools → Calculators (calories and macros, savings and compound growth, hourly worth); Templates (downloadable and fillable in-app: weekly planner, morning routine, goal-setting sheet, workout program, meal plan, budget, CV and LinkedIn profile, sales script, first-date planning checklist, conflict conversation script, personal code of honor, 90-day transformation tracker)
- **BUILD_PLAN.md section:** §4.3 calculators and templates routes, §7 template_entries
- **Prompt:** [`docs/prompts/part-31-tools-calculators-templates.md`](prompts/part-31-tools-calculators-templates.md)

Tasks:

- [ ] 31.1 Calculator formulas
- [ ] 31.2 Calculator pages
- [ ] 31.3 Template definitions
- [ ] 31.4 Templates list and form

Verification:

- [ ] 31.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 31.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 31.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 31.R Report `docs/reports/part-31-report.md` written, PROGRESS.md entry added, commit `Part 31: Tools: calculators and templates` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 32: Ranks, badges and share cards

- **Goal:** Make growth visible and shareable: the rank ladder with the XP rules; the badge gallery; the global rank-up celebration and badge-earned modal; share images for rank-ups and badges in Instagram story format (1080×1920) and square The badge-awarding rules engine lives in core.
- **Stage:** C Front end on mock data
- **Depends on:** 17
- **PLAN.md section:** Engagement and gamification (Ranks Recruit → Patriarch earned by XP; Badges; rank-up animation; shareable badges and rank-ups formatted for Instagram stories)
- **BUILD_PLAN.md section:** §4.3 ranks and badges routes; §5.3 RankBadge, BadgeMedal, ShareCard; §6.4 celebrate motion
- **Prompt:** [`docs/prompts/part-32-gamification-ranks-badges.md`](prompts/part-32-gamification-ranks-badges.md)

Tasks:

- [ ] 32.1 Badge rules engine
- [ ] 32.2 /app/profile/ranks
- [ ] 32.3 /app/profile/badges
- [ ] 32.4 Celebrations
- [ ] 32.5 Share images

Verification:

- [ ] 32.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 32.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 32.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 32.R Report `docs/reports/part-32-report.md` written, PROGRESS.md entry added, commit `Part 32: Ranks, badges and share cards` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 33: Brotherhood: feed

- **Goal:** Build the community feed on mock data: posts with text and an optional image; comments and "respect" reactions; reporting; accepting the community guidelines once; tier rules (Free reads; Core and above post, comment and react) The tone is brotherhood, not social media noise.
- **Stage:** C Front end on mock data
- **Depends on:** 32
- **PLAN.md section:** Engagement → Brotherhood (community feed); Business model (Free: read-only feed; Core: feed); Safety (code of conduct, moderation)
- **BUILD_PLAN.md section:** §4.3 brotherhood feed routes, §7 posts, comments, reactions, reports
- **Prompt:** [`docs/prompts/part-33-brotherhood-feed.md`](prompts/part-33-brotherhood-feed.md)

Tasks:

- [ ] 33.1 Feed
- [ ] 33.2 Composer
- [ ] 33.3 Post detail
- [ ] 33.4 Reports and guidelines
- [ ] 33.5 Feature flag

Verification:

- [ ] 33.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 33.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 33.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 33.R Report `docs/reports/part-33-report.md` written, PROGRESS.md entry added, commit `Part 33: Brotherhood: feed` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 34: Brotherhood: challenges, squads, partners and events

- **Goal:** Build the rest of the Brotherhood on mock data: monthly **Challenges** with join, log progress and a leaderboard (Core); **Squads** of 5 to 8 men with a squad feed (Pro); **Accountability partner** matching by goals with check-ins (Pro); **Events**, including the monthly live Q&A (Pro)
- **Stage:** C Front end on mock data
- **Depends on:** 33
- **PLAN.md section:** Engagement → Challenges (monthly community challenges with a leaderboard), Brotherhood (accountability partners matched by goals, squads of 5 to 8 men); Business model (Pro: squads, accountability partner, monthly live Q&A)
- **BUILD_PLAN.md section:** §4.3 challenges, squads, partner, events routes
- **Prompt:** [`docs/prompts/part-34-brotherhood-challenges-squads-partners-events.md`](prompts/part-34-brotherhood-challenges-squads-partners-events.md)

Tasks:

- [ ] 34.1 Challenges
- [ ] 34.2 Squads (Pro)
- [ ] 34.3 Accountability partner (Pro)
- [ ] 34.4 Events
- [ ] 34.5 Gating

Verification:

- [ ] 34.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 34.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 34.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 34.R Report `docs/reports/part-34-report.md` written, PROGRESS.md entry added, commit `Part 34: Brotherhood: challenges, squads, partners and events` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 35: Profile and settings

- **Goal:** Build the member's own space: **Profile:** rank, XP, badges, stats and a Man Profile summary, with editing of every Man Profile input; **Settings:** account, time zone, units, theme, notification preferences, and privacy (AI memory view and delete, faith visibility, analytics consent, data export and delete account, both mock here and real in Part 61)
- **Stage:** C Front end on mock data
- **Depends on:** 32
- **PLAN.md section:** Site map → Profile (Man Profile inputs, rank, badges, stats), Settings (account, notifications, privacy and AI memory); Guardrails (members see and delete AI memory); Safety (export and delete account)
- **BUILD_PLAN.md section:** §4.3 profile and settings routes; §11 item 9 (privacy)
- **Prompt:** [`docs/prompts/part-35-profile-settings-privacy.md`](prompts/part-35-profile-settings-privacy.md)

Tasks:

- [ ] 35.1 /app/profile
- [ ] 35.2 /app/profile/man-profile
- [ ] 35.3 Account and notification settings
- [ ] 35.4 Privacy settings

Verification:

- [ ] 35.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 35.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 35.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 35.R Report `docs/reports/part-35-report.md` written, PROGRESS.md entry added, commit `Part 35: Profile and settings` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 36: Billing UI, upgrade and tier gating

- **Goal:** Build every money screen on mock billing: the **Upgrade** page reached from any lock (what you gain, plan picker, trial); **Billing settings** (current plan, change plan, manage payment, invoices); the **Cancel flow** with win-back offers (pause, cheaper plan) Also audit tier gating across every Stage C screen, so locks are consistent and always lead here.
- **Stage:** C Front end on mock data
- **Depends on:** 35
- **PLAN.md section:** Business model (tiers, trial, payments); Key flows (Upgrade: hits a locked lesson or AI limit, sees what he gains, checkout, instantly unlocked; Win-back: cancel flow offers pause or a cheaper plan)
- **BUILD_PLAN.md section:** §4.3 upgrade and billing routes, §9 entitlements
- **Prompt:** [`docs/prompts/part-36-billing-ui-gating.md`](prompts/part-36-billing-ui-gating.md)

Tasks:

- [ ] 36.1 /app/upgrade
- [ ] 36.2 /app/settings/billing
- [ ] 36.3 Cancel flow
- [ ] 36.4 Gating audit
- [ ] 36.5 Trial and past-due banners

Verification:

- [ ] 36.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 36.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 36.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 36.R Report `docs/reports/part-36-report.md` written, PROGRESS.md entry added, commit `Part 36: Billing UI, upgrade and tier gating` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 37: Admin: overview, members and coupons

- **Goal:** Build Gibson's admin home on mock data: an analytics overview: members, paying members, MRR, the 30-day active rate, AI spend and the sign-up funnel; the member list and detail, with privacy limits so no journal or coach content is ever shown; coupon and promotion code management
- **Stage:** C Front end on mock data
- **Depends on:** 09
- **PLAN.md section:** Site map → Admin (you only: content manager, members, analytics, coupons, moderation)
- **BUILD_PLAN.md section:** §4.4 admin routes, §11 item 9 (admin never sees journal or coach text)
- **Prompt:** [`docs/prompts/part-37-admin-overview-members-coupons.md`](prompts/part-37-admin-overview-members-coupons.md)

Tasks:

- [ ] 37.1 /admin overview
- [ ] 37.2 Members
- [ ] 37.3 Coupons
- [ ] 37.4 Access

Verification:

- [ ] 37.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 37.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 37.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 37.R Report `docs/reports/part-37-report.md` written, PROGRESS.md entry added, commit `Part 37: Admin: overview, members and coupons` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 38: Admin: content manager, moderation and Forge pipeline

- **Goal:** Finish the admin UI on mock data: the **content manager** (browse tracks, lessons, programs and library items; preview; publish or draft; tier; order; video ID; sync status with MDX files, per Q17); the **moderation queue** (reports with hide, warn, ban and dismiss), open to moderators; the **Forge applications pipeline** (status board and detail)
- **Stage:** C Front end on mock data
- **Depends on:** 37
- **PLAN.md section:** Site map → Admin (content manager, moderation); Business model (high-ticket application pipeline); Key flows (High ticket)
- **BUILD_PLAN.md section:** §4.4 content, moderation and forge routes
- **Prompt:** [`docs/prompts/part-38-admin-content-moderation-forge.md`](prompts/part-38-admin-content-moderation-forge.md)

Tasks:

- [ ] 38.1 Content list
- [ ] 38.2 Content editors
- [ ] 38.3 Moderation
- [ ] 38.4 Forge pipeline

Verification:

- [ ] 38.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 38.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 38.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 38.R Report `docs/reports/part-38-report.md` written, PROGRESS.md entry added, commit `Part 38: Admin: content manager, moderation and Forge pipeline` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 39: Notifications centre and Stage C review

- **Goal:** Close Stage C: build the in-app **notification centre** (bell, list, mark read, deep links); write the **member journey** end-to-end suites covering the plan's six key flows on mock data; run a full UI consistency and quality pass across every screen When this part is done, Gibson can click through the whole product on mock data.
- **Stage:** C Front end on mock data
- **Depends on:** 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38
- **PLAN.md section:** Engagement → Notifications (reminders for missions, streak warnings, weekly review ready); Key flows (all six); Brand design rules
- **BUILD_PLAN.md section:** §4.3 /app/notifications; §5; §6; §10 (journeys)
- **Prompt:** [`docs/prompts/part-39-notifications-stage-c-review.md`](prompts/part-39-notifications-stage-c-review.md)

Tasks:

- [ ] 39.1 Notification centre
- [ ] 39.2 Member journey suites
- [ ] 39.3 Consistency pass
- [ ] 39.4 Stage C sign-off

Verification:

- [ ] 39.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 39.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 39.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 39.R Report `docs/reports/part-39-report.md` written, PROGRESS.md entry added, commit `Part 39: Notifications centre and Stage C review` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 40: Supabase setup

- **Goal:** Stand up the Supabase foundation with no product tables yet: the Supabase CLI and local stack, or a development branch through the Supabase MCP connector if Docker is not available; typed env handling; per-request Supabase clients for server components, actions, route handlers and `proxy.ts`; the migration and type-generation workflow; the shared SQL helper functions; the pgTAP test harness; the contract-test runner pointed at Supabase
- **Stage:** D Backend and wiring
- **Depends on:** 39
- **PLAN.md section:** Tech stack and architecture (Supabase: Postgres, Auth, Storage, RLS, Edge Functions; how the parts talk)
- **BUILD_PLAN.md section:** §2 (Supabase versions), §3 supabase/ folder, §7.2–7.3 (helpers, RLS patterns), §8 point 10, §10 (db tests, contract), §11 items 1–2
- **Prompt:** [`docs/prompts/part-40-supabase-setup.md`](prompts/part-40-supabase-setup.md)

Tasks:

- [ ] 40.1 Choose the environment
- [ ] 40.2 Configuration
- [ ] 40.3 First migration
- [ ] 40.4 Typed env
- [ ] 40.5 Supabase clients
- [ ] 40.6 Scripts
- [ ] 40.7 pgTAP harness
- [ ] 40.8 Contract runner and CI

Verification:

- [ ] 40.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 40.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 40.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 40.R Report `docs/reports/part-40-report.md` written, PROGRESS.md entry added, commit `Part 40: Supabase setup` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 41: Schema: members, billing and AI

- **Goal:** Create the member, billing and AI tables with exact columns, constraints, indexes and RLS from BUILD_PLAN §7. Include the sign-up trigger that creates a profile and its defaults. Every policy is proven by pgTAP tests for own vs other vs anon vs admin.
- **Stage:** D Backend and wiring
- **Depends on:** 40
- **PLAN.md section:** Data model (Members, Billing, AI rows; RLS on every member-owned table); Guardrails (members see and delete AI memory)
- **BUILD_PLAN.md section:** §7.4 rows profiles … ai_usage, coach_threads, coach_messages, ai_memory, weekly_reviews, daily_briefings, crisis_events, notifications, notification_preferences, dashboard_layouts; §7.2 current_tier, award_xp (stub table dependency), increment_ai_usage
- **Prompt:** [`docs/prompts/part-41-schema-members-billing-ai.md`](prompts/part-41-schema-members-billing-ai.md)

Tasks:

- [ ] 41.1 Members migration
- [ ] 41.2 Sign-up trigger
- [ ] 41.3 Billing migration
- [ ] 41.4 AI migration
- [ ] 41.5 Indexes and advisors
- [ ] 41.6 pgTAP tests
- [ ] 41.7 Types

Verification:

- [ ] 41.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 41.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 41.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 41.R Report `docs/reports/part-41-report.md` written, PROGRESS.md entry added, commit `Part 41: Schema: members, billing and AI` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 42: Schema: content, progress, tracking, tools, library and gamification

- **Goal:** Create the curriculum, progress, tracking, goals and tools, library (with pgvector and full-text search), and gamification tables, plus the Storage buckets. Include the `award_xp` and `match_library` functions. Every policy is tested.
- **Stage:** D Backend and wiring
- **Depends on:** 41
- **PLAN.md section:** Data model (Curriculum, Progress, Tracking, Goals and tools, Library, Gamification rows; tracker design tip)
- **BUILD_PLAN.md section:** §7.4 rows pillars … xp_events, challenges, challenge_entries; §7.2 award_xp, match_library; Storage buckets
- **Prompt:** [`docs/prompts/part-42-schema-content-progress-tracking-tools.md`](prompts/part-42-schema-content-progress-tracking-tools.md)

Tasks:

- [ ] 42.1 Curriculum migration
- [ ] 42.2 Progress and tracking migration
- [ ] 42.3 Tools migration
- [ ] 42.4 Library migration
- [ ] 42.5 Gamification migration
- [ ] 42.6 Storage
- [ ] 42.7 Seed and pgTAP tests
- [ ] 42.8 Types and mappers

Verification:

- [ ] 42.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 42.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 42.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 42.R Report `docs/reports/part-42-report.md` written, PROGRESS.md entry added, commit `Part 42: Schema: content, progress, tracking, tools, library and gamification` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 43: Schema: community, growth and operations

- **Goal:** Create the last tables: community: posts, comments, reactions, squads, squad members, partnerships, reports, events; growth and operations: leads, Forge applications, referrals, the admin audit log; the `post-media` bucket Tier-aware RLS uses `has_tier()`. All of it is tested. After this part, the whole BUILD_PLAN §7 schema exists.
- **Stage:** D Backend and wiring
- **Depends on:** 42
- **PLAN.md section:** Data model (Community row); Growth loops (referrals, lead magnets); Business model (high-ticket application); Safety (moderation reports)
- **BUILD_PLAN.md section:** §7.4 rows posts … rate_limits; Storage post-media
- **Prompt:** [`docs/prompts/part-43-schema-community-growth-ops.md`](prompts/part-43-schema-community-growth-ops.md)

Tasks:

- [ ] 43.1 Community migration
- [ ] 43.2 Growth and operations migration
- [ ] 43.3 Storage
- [ ] 43.4 Moderation functions
- [ ] 43.5 pgTAP tests
- [ ] 43.6 Final schema check

Verification:

- [ ] 43.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 43.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 43.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 43.R Report `docs/reports/part-43-report.md` written, PROGRESS.md entry added, commit `Part 43: Schema: community, growth and operations` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 44: Real authentication

- **Goal:** Replace mock auth with Supabase Auth behind the same `AuthRepository`: email and password with verification and password reset; Google OAuth; Apple OAuth behind its flag; the `auth/callback` route; session refresh in `proxy.ts`; 18+ data saved, rate limits, and admin and moderator roles read from `app_metadata` The auth screens from Part 15 must not change except where the provider requires it.
- **Stage:** D Backend and wiring
- **Depends on:** 41
- **PLAN.md section:** Key flows (Sign-up: email or Google or Apple); Tech stack (Supabase Auth: login with email, Google and Apple); Safety (minors)
- **BUILD_PLAN.md section:** §4.2 auth routes, §8 point 7, §11 items 3, 5, 10
- **Prompt:** [`docs/prompts/part-44-real-auth.md`](prompts/part-44-real-auth.md)

Tasks:

- [ ] 44.1 SupabaseAuthRepository
- [ ] 44.2 Callback and proxy
- [ ] 44.3 OAuth providers
- [ ] 44.4 Rate limits
- [ ] 44.5 Roles
- [ ] 44.6 Switch auth to Supabase (includes: `logOut()` in `apps/web/features/auth/actions.ts` signs out with Supabase; it throws outside mock mode until then; from Part 09)

Verification:

- [ ] 44.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 44.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 44.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 44.R Report `docs/reports/part-44-report.md` written, PROGRESS.md entry added, commit `Part 44: Real authentication` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 45: Content pipeline (MDX to database)

- **Goal:** Make `content/` the source of truth for curriculum and library metadata: a validated loader for every content type; a sync script that upserts pillars, tracks, levels, lessons, programs and days, library items, badges and scenarios into Supabase, with content hashes; lesson bodies served from MDX after a server-side entitlement check; lesson authoring templates and the 3 MVP tracks' Foundation lesson files in place for Gibson
- **Stage:** D Backend and wiring
- **Depends on:** 42
- **PLAN.md section:** Tech stack (Content: lessons as MDX files in the repo at first); Curriculum architecture; Academy video production (script each lesson to the five-part template)
- **BUILD_PLAN.md section:** §3 content/, §7 lessons.content_path and content_hash, §4.4 content manager sync status
- **Prompt:** [`docs/prompts/part-45-content-pipeline.md`](prompts/part-45-content-pipeline.md)

Tasks:

- [ ] 45.1 Content loader
- [ ] 45.2 Sync script
- [ ] 45.3 Serving bodies
- [ ] 45.4 Authoring kit
- [ ] 45.5 Supabase repositories

Verification:

- [ ] 45.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 45.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 45.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 45.R Report `docs/reports/part-45-report.md` written, PROGRESS.md entry added, commit `Part 45: Content pipeline (MDX to database)` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 46: Wire profile, onboarding, dashboard and missions

- **Goal:** Swap the first set of screens to real data: the profile, Man Profile and onboarding save; pillar scores; the dashboard layout; missions (Today), the check-in and the account settings Supabase repositories implement the same interfaces, the contract suites pass against both sources, and the flag registry marks these features `wired`.
- **Stage:** D Backend and wiring
- **Depends on:** 44, 45
- **PLAN.md section:** Personalization (Man Profile engine); Core features (dashboard); Key flows (sign-up to dashboard)
- **BUILD_PLAN.md section:** §8 point 10 (swap), §9 (actions), §7 profiles, man_profile, pillar_scores, dashboard_layouts, missions
- **Prompt:** [`docs/prompts/part-46-wire-profile-onboarding-dashboard.md`](prompts/part-46-wire-profile-onboarding-dashboard.md)

Tasks:

- [ ] 46.1 Supabase repositories
- [ ] 46.2 Wire the data source
- [ ] 46.3 Onboarding and dashboard on real data
- [ ] 46.4 Flags and contract
- [ ] 46.5 Journeys on Supabase

Verification:

- [ ] 46.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 46.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 46.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 46.R Report `docs/reports/part-46-report.md` written, PROGRESS.md entry added, commit `Part 46: Wire profile, onboarding, dashboard and missions` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 47: Wire habits, trackers and goals

- **Goal:** Swap every tracker to Supabase: habits and logs (with streaks computed in the member's time zone), the flexible tracker entries for all nine trackers (workouts in `data` jsonb), and goals and milestones. Contract suites pass on both sources.
- **Stage:** D Backend and wiring
- **Depends on:** 46
- **PLAN.md section:** Trackers and tracksheets (all); Streaks
- **BUILD_PLAN.md section:** §7 habits, habit_logs, tracker_entries, goals, goal_milestones
- **Prompt:** [`docs/prompts/part-47-wire-trackers-habits-goals.md`](prompts/part-47-wire-trackers-habits-goals.md)

Tasks:

- [ ] 47.1 HabitRepository
- [ ] 47.2 TrackerRepository
- [ ] 47.3 GoalRepository
- [ ] 47.4 Flags, contracts and performance

Verification:

- [ ] 47.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 47.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 47.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 47.R Report `docs/reports/part-47-report.md` written, PROGRESS.md entry added, commit `Part 47: Wire habits, trackers and goals` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 48: Wire learning, programs, XP, badges and notifications

- **Goal:** Swap learning and progression to Supabase: lesson progress, reflections and completion; program enrolments, days and missions from programs; XP awarded **only on the server** through `award_xp`, with badge evaluation after each award event; in-app notifications Rank-ups and badges trigger the existing celebrations from real data.
- **Stage:** D Backend and wiring
- **Depends on:** 46
- **PLAN.md section:** Curriculum (progress, programs); Engagement (XP, ranks, badges, notifications)
- **BUILD_PLAN.md section:** §7 lesson_progress, program_enrollments, program_days, xp_events, user_badges, notifications; §7.2 award_xp
- **Prompt:** [`docs/prompts/part-48-wire-learning-programs-gamification.md`](prompts/part-48-wire-learning-programs-gamification.md)

Tasks:

- [ ] 48.1 Progress and programs
- [ ] 48.2 Server-side XP
- [ ] 48.3 Notifications
- [ ] 48.4 Flags and contracts

Verification:

- [ ] 48.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 48.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 48.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 48.R Report `docs/reports/part-48-report.md` written, PROGRESS.md entry added, commit `Part 48: Wire learning, programs, XP, badges and notifications` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 49: Wire tools, journal and templates

- **Goal:** Swap every tool to Supabase: the journal (all kinds); vision board images in private Storage with signed URLs; life plan, values and personal code, role models (presets and own), routines, focus sessions and template entries The contract suites pass, and the flags are set to wired.
- **Stage:** D Backend and wiring
- **Depends on:** 46
- **PLAN.md section:** Tools (journal, vision board, life plan, values, role models, routines, focus timer); Templates
- **BUILD_PLAN.md section:** §7 journal_entries, vision_items (Storage), personal_values, personal_code, role_models, life_plans, routines, template_entries, focus_sessions
- **Prompt:** [`docs/prompts/part-49-wire-tools-journal-templates.md`](prompts/part-49-wire-tools-journal-templates.md)

Tasks:

- [ ] 49.1 Journal
- [ ] 49.2 Storage helpers
- [ ] 49.3 The other tools
- [ ] 49.4 Flags and contracts

Verification:

- [ ] 49.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 49.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 49.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 49.R Report `docs/reports/part-49-report.md` written, PROGRESS.md entry added, commit `Part 49: Wire tools, journal and templates` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 50: Stripe subscriptions

- **Goal:** Take real payments (in Stripe **test mode**): products and prices for Core and Pro, monthly and yearly; Checkout with the 7-day Core trial and promotion codes; the Customer Portal; a signed, idempotent webhook that keeps the `subscriptions` table in sync The billing UI from Part 36 switches to Stripe behind BillingRepository.
- **Stage:** D Backend and wiring
- **Depends on:** 44
- **PLAN.md section:** Business model (tiers, prices, trials, coupons); Payments (Stripe for subscriptions, trials, coupons and the customer billing portal); Tech stack (Stripe Billing + Customer Portal; webhooks update one subscriptions table)
- **BUILD_PLAN.md section:** §4.5 stripe routes and webhook, §7 subscriptions, stripe_events, §11 item 7
- **Prompt:** [`docs/prompts/part-50-stripe-subscriptions.md`](prompts/part-50-stripe-subscriptions.md)

Tasks:

- [ ] 50.1 Stripe setup script
- [ ] 50.2 Checkout route
- [ ] 50.3 Portal route
- [ ] 50.4 Webhook
- [ ] 50.5 BillingRepository on Supabase and Stripe
- [ ] 50.6 Local testing

Verification:

- [ ] 50.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 50.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 50.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 50.R Report `docs/reports/part-50-report.md` written, PROGRESS.md entry added, commit `Part 50: Stripe subscriptions` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 51: Live entitlements, gating and win-back

- **Goal:** Make the tier the server-enforced truth everywhere: one `getEntitlements(userId)` reads `subscriptions` (RevenueCat-ready); every gated action, route and query uses it, on top of RLS; the AI usage quota service; an instant unlock after checkout; the real win-back flow (pause and downgrade through Stripe)
- **Stage:** D Backend and wiring
- **Depends on:** 50, 48
- **PLAN.md section:** Business model (what each tier gets); Key flows (Upgrade: instantly unlocked; Win-back: pause or a cheaper plan, lapsed check-in email series); Tech stack ("every feature checks the member's tier from there")
- **BUILD_PLAN.md section:** §9 entitlements, §7.2 current_tier/has_tier, §11 item 3
- **Prompt:** [`docs/prompts/part-51-entitlements-gating-live.md`](prompts/part-51-entitlements-gating-live.md)

Tasks:

- [ ] 51.1 Entitlements helper
- [ ] 51.2 Enforce on the server
- [ ] 51.3 AI quota
- [ ] 51.4 Instant unlock
- [ ] 51.5 Win-back flow

Verification:

- [ ] 51.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 51.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 51.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 51.R Report `docs/reports/part-51-report.md` written, PROGRESS.md entry added, commit `Part 51: Live entitlements, gating and win-back` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 52: AI coach (Anthropic) with guardrails

- **Goal:** Make the coach real with Claude: a streaming server route; a system prompt built from the coach charter, the Man Profile, the current program, the last 7 days of trackers and the AI memory (with prompt caching); two-layer crisis detection before any reply; refusal handling and fallbacks; quota and rate limits; memory extraction that members can see and delete Ship it only after the opt-in red-team evaluation passes.
- **Stage:** D Backend and wiring
- **Depends on:** 51
- **PLAN.md section:** AI features 1 (AI Coach: knows profile, program, trackers, journal; tough love; ends with one concrete next action; built on Claude); Guardrails for the AI (charter, crisis detection, no medical/legal/financial advice, usage limits, see and delete memory)
- **BUILD_PLAN.md section:** §2 Claude API rules, §11 item 8, §9 streaming, §7 coach_threads, coach_messages, ai_memory, crisis_events
- **Prompt:** [`docs/prompts/part-52-ai-coach.md`](prompts/part-52-ai-coach.md)

Tasks:

- [ ] 52.1 Coach charter
- [ ] 52.2 Prompt builder
- [ ] 52.3 Crisis detection
- [ ] 52.4 Coach route
- [ ] 52.5 Memory
- [ ] 52.6 Evaluation suite

Verification:

- [ ] 52.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 52.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 52.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 52.R Report `docs/reports/part-52-report.md` written, PROGRESS.md entry added, commit `Part 52: AI coach (Anthropic) with guardrails` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 53: AI plans, daily briefings, weekly reviews, insights

- **Goal:** Generate the scheduled and planning AI outputs with Claude structured outputs that validate against the core schemas from Part 25: personal 30, 60 or 90 day plans saved as private programs, with re-planning; daily briefings (cron); Sunday weekly reviews (cron through the Message Batches API); journal insights; the lesson reflection debrief
- **Stage:** D Backend and wiring
- **Depends on:** 52
- **PLAN.md section:** AI features 2 (Personal Plan Generator; re-plans when behind), 3 (Daily Briefing), 4 (Weekly Review), 8 (Journal Insights); Curriculum (lesson Reflect step: short AI debrief); Key flows (Weekly loop)
- **BUILD_PLAN.md section:** §4.5 cron routes, §7 programs (owner_user_id), program_days, weekly_reviews, daily_briefings, §2 Claude API rules
- **Prompt:** [`docs/prompts/part-53-ai-plans-briefings-reviews.md`](prompts/part-53-ai-plans-briefings-reviews.md)

Tasks:

- [ ] 53.1 Plan generator
- [ ] 53.2 Re-plan
- [ ] 53.3 Daily briefing cron
- [ ] 53.4 Weekly review cron
- [ ] 53.5 Journal insights
- [ ] 53.6 Lesson debrief
- [ ] 53.7 Shared AI rules

Verification:

- [ ] 53.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 53.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 53.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 53.R Report `docs/reports/part-53-report.md` written, PROGRESS.md entry added, commit `Part 53: AI plans, daily briefings, weekly reviews, insights` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 54: Ask the Library, Simulator and Detector (live)

- **Goal:** Make the last three AI features live: **Ask the Library**: Supabase `gte-small` embeddings plus hybrid search, with Claude answering only from the retrieved items and citing them; the **Scenario Simulator**: role-play with Claude, then a scored debrief against the scenario criteria; the **Manipulation Detector**: structured tactic analysis with honest responses, refusing to help anyone manipulate
- **Stage:** D Backend and wiring
- **Depends on:** 52, 45
- **PLAN.md section:** AI features 5 (Ask the Library: plain-language search with links to exact lessons and summaries), 6 (Scenario Simulator), 7 (Manipulation Detector: defensive by design); Tech stack (pgvector in Supabase for library search)
- **BUILD_PLAN.md section:** §7 library_embeddings, match_library, §2 Claude API rules, §11 item 8
- **Prompt:** [`docs/prompts/part-54-ai-library-simulator-detector.md`](prompts/part-54-ai-library-simulator-detector.md)

Tasks:

- [ ] 54.1 Embeddings
- [ ] 54.2 Ask the Library
- [ ] 54.3 Simulator
- [ ] 54.4 Detector
- [ ] 54.5 Evaluations

Verification:

- [ ] 54.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 54.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 54.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 54.R Report `docs/reports/part-54-report.md` written, PROGRESS.md entry added, commit `Part 54: Ask the Library, Simulator and Detector (live)` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 55: Video with Mux

- **Goal:** Serve lesson video through Mux: admin direct upload from the content manager; signed playback (protected) for gated lessons; required captions; a webhook that records the asset status; the VideoPlayer switched to Mux Player with the same props and states
- **Stage:** D Backend and wiring
- **Depends on:** 45
- **PLAN.md section:** Tech stack (Video: Mux, adaptive streaming, protected playback, captions); Academy video production (captions on every video); Brand (captions on every video)
- **BUILD_PLAN.md section:** §4.4 content editor video field, §4.5 /api/webhooks/mux, §5.3 VideoPlayer
- **Prompt:** [`docs/prompts/part-55-video-mux.md`](prompts/part-55-video-mux.md)

Tasks:

- [ ] 55.1 Upload
- [ ] 55.2 Signed playback
- [ ] 55.3 Captions
- [ ] 55.4 Player
- [ ] 55.5 Docs

Verification:

- [ ] 55.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 55.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 55.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 55.R Report `docs/reports/part-55-report.md` written, PROGRESS.md entry added, commit `Part 55: Video with Mux` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 56: Email and newsletter

- **Goal:** Send real email: Resend transactional templates in React Email (welcome, streak at risk, weekly review ready, win-back series, plus the auth emails through Supabase SMTP settings); lead capture to the `leads` table and Kit (waitlist, quiz, resources, newsletter), with consent and one-click unsubscribe; every email respects notification preferences and quiet hours
- **Stage:** D Backend and wiring
- **Depends on:** 44
- **PLAN.md section:** Tech stack (Email: Resend for transactional mail, plus Kit or Beehiiv for newsletters; onboarding, streak reminders, newsletters); Growth loops (lead magnets, newsletter); Key flows (Win-back: lapsed members get a check-in email series); Notifications
- **BUILD_PLAN.md section:** §4.5 /api/newsletter/subscribe and cron, §7 leads, notification_preferences
- **Prompt:** [`docs/prompts/part-56-email-newsletter.md`](prompts/part-56-email-newsletter.md)

Tasks:

- [ ] 56.1 Templates
- [ ] 56.2 Sending
- [ ] 56.3 Leads and newsletter (includes: wire the site footer's newsletter `EmailCaptureForm` in `components/shells/SiteFooter.tsx`, which only reports success until then; from Part 09)
- [ ] 56.4 Cron jobs
- [ ] 56.5 Auth emails
- [ ] 56.6 Unsubscribe

Verification:

- [ ] 56.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 56.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 56.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 56.R Report `docs/reports/part-56-report.md` written, PROGRESS.md entry added, commit `Part 56: Email and newsletter` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 57: Analytics, feature flags and error tracking

- **Goal:** Measure the business and catch errors without compromising privacy: PostHog with consent (a cookie banner and settings), a defined event taxonomy covering the plan's funnels and phase gates, and feature flags layered over the registry; Sentry for server and client errors with scrubbing
- **Stage:** D Backend and wiring
- **Depends on:** 44
- **PLAN.md section:** Tech stack (Analytics: PostHog for funnels, retention, feature flags, A/B tests; Errors: Sentry); Safety (data privacy)
- **BUILD_PLAN.md section:** §9 flags, §11 item 9 (consent, masking, scrubbing)
- **Prompt:** [`docs/prompts/part-57-analytics-flags-errors.md`](prompts/part-57-analytics-flags-errors.md)

Tasks:

- [ ] 57.1 Event taxonomy
- [ ] 57.2 Consent
- [ ] 57.3 Server capture and flags
- [ ] 57.4 Sentry
- [ ] 57.5 Docs and funnels

Verification:

- [ ] 57.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 57.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 57.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 57.R Report `docs/reports/part-57-report.md` written, PROGRESS.md entry added, commit `Part 57: Analytics, feature flags and error tracking` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 58: Admin wiring

- **Goal:** Make the admin real: the overview metrics from the database and Stripe (plus PostHog for funnels if its API key is available); member management with audited actions; Stripe coupons and promotion codes; the content manager writing database fields; moderation actions through the service-role functions Everything checks the admin or moderator role from `app_metadata`.
- **Stage:** D Backend and wiring
- **Depends on:** 50, 55, 57
- **PLAN.md section:** Site map → Admin (content manager, members, analytics, coupons, moderation); Phased roadmap (gate metrics)
- **BUILD_PLAN.md section:** §4.4 admin routes, §11 items 3, 9
- **Prompt:** [`docs/prompts/part-58-admin-wiring.md`](prompts/part-58-admin-wiring.md)

Tasks:

- [ ] 58.1 Metrics
- [ ] 58.2 Members
- [ ] 58.3 Coupons
- [ ] 58.4 Content and moderation

Verification:

- [ ] 58.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 58.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 58.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 58.R Report `docs/reports/part-58-report.md` written, PROGRESS.md entry added, commit `Part 58: Admin wiring` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 59: Performance and SEO

- **Goal:** Make the site fast on a mid-range phone and easy to find: Core Web Vitals budgets enforced in CI with Lighthouse CI; bundle analysis and fixes; image and font optimisation, caching and ISR strategy; complete metadata, sitemap, robots, structured data and OG images
- **Stage:** E Launch readiness
- **Depends on:** 58
- **PLAN.md section:** Brand (mobile first: most members arrive from TikTok and Instagram on a phone); Site map (public site SEO); Growth loops
- **BUILD_PLAN.md section:** §4.1, §6.5, §10
- **Prompt:** [`docs/prompts/part-59-performance-seo.md`](prompts/part-59-performance-seo.md)

Tasks:

- [ ] 59.1 Lighthouse CI
- [ ] 59.2 Bundles (includes: measure Recharts on chart routes; it is kept out of the `@bam/ui` root barrel, from Part 06)
- [ ] 59.3 Rendering and caching
- [ ] 59.4 SEO
- [ ] 59.5 Images and fonts

Verification:

- [ ] 59.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 59.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 59.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 59.R Report `docs/reports/part-59-report.md` written, PROGRESS.md entry added, commit `Part 59: Performance and SEO` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 60: Accessibility audit

- **Goal:** A full WCAG 2.2 AA audit of the whole product: automated axe in three browsers; manual keyboard and screen-reader passes on the key journeys; zoom and reflow, reduced motion and forced colours; a written conformance report Every issue found is fixed in this part.
- **Stage:** E Launch readiness
- **Depends on:** 59
- **PLAN.md section:** Brand → Design rules (Accessible: contrast AA or better, keyboard navigation, captions on every video)
- **BUILD_PLAN.md section:** §6.7 (all 14 rules), §10 (axe)
- **Prompt:** [`docs/prompts/part-60-accessibility-audit.md`](prompts/part-60-accessibility-audit.md)

Tasks:

- [ ] 60.1 Automated sweep
- [ ] 60.2 Keyboard
- [ ] 60.3 Screen reader (includes: confirm modals are announced correctly with Radix aria-hidden on the page; consider `inert`, from Part 05)
- [ ] 60.4 Reflow and zoom
- [ ] 60.5 Motion and colour
- [ ] 60.6 Media and content
- [ ] 60.7 Statement

Verification:

- [ ] 60.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 60.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 60.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 60.R Report `docs/reports/part-60-report.md` written, PROGRESS.md entry added, commit `Part 60: Accessibility audit` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 61: Security and privacy review

- **Goal:** A full security and privacy review before launch: threat model; RLS and Supabase advisors audit; headers and CSP; secrets and dependency scans; rate limits; a webhook and cron review; AI abuse tests; **real** data export and account deletion (GDPR and CCPA rights) Fix everything found.
- **Stage:** E Launch readiness
- **Depends on:** 60
- **PLAN.md section:** Safety, legal and risks (data privacy: RLS, encryption, GDPR and CCPA-style rights, export and delete account; AI cost overrun; minors); Guardrails
- **BUILD_PLAN.md section:** §11 (all items), §7.3
- **Prompt:** [`docs/prompts/part-61-security-privacy-review.md`](prompts/part-61-security-privacy-review.md)

Tasks:

- [ ] 61.1 Threat model
- [ ] 61.2 Database review
- [ ] 61.3 Headers and CSP
- [ ] 61.4 Export and delete
- [ ] 61.5 Scans (includes: if the repo moves to a GitHub organisation, add the `GITLEAKS_LICENSE` secret that gitleaks-action needs there)
- [ ] 61.6 Abuse tests
- [ ] 61.7 Security review skill

Verification:

- [ ] 61.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 61.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 61.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 61.R Report `docs/reports/part-61-report.md` written, PROGRESS.md entry added, commit `Part 61: Security and privacy review` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 62: Legal pages and compliance

- **Goal:** Bring every legal and compliance item to launch quality: complete legal page drafts that match the product as built, ready for a lawyer; disclaimers placed in every place the plan calls for them; consent records; 18+ enforcement; crisis resources verified; a launch compliance checklist The banner stays until Gibson confirms a lawyer's review.
- **Stage:** E Launch readiness
- **Depends on:** 61
- **PLAN.md section:** Safety, legal and risks (legal pages needed before taking money: terms, privacy, refund, community guidelines, medical and fitness disclaimer, AI disclaimer; lawyer review before high-ticket); Minors; Faith opt-in
- **BUILD_PLAN.md section:** §4.1 /legal/[slug]
- **Prompt:** [`docs/prompts/part-62-legal-compliance.md`](prompts/part-62-legal-compliance.md)

Tasks:

- [ ] 62.1 Legal drafts
- [ ] 62.2 Consents
- [ ] 62.3 Disclaimer audit
- [ ] 62.4 Crisis resources
- [ ] 62.5 Auto-renewal and payments compliance
- [ ] 62.6 Launch checklist

Verification:

- [ ] 62.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 62.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 62.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 62.R Report `docs/reports/part-62-report.md` written, PROGRESS.md entry added, commit `Part 62: Legal pages and compliance` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 63: Production deploy and launch

- **Goal:** Ship to production safely: a Vercel project with preview and production environments; a production Supabase project with the migrations applied; the Stripe live-mode checklist (gated by Part 62); the domain and email DNS; cron jobs, monitoring, backups and a runbook; smoke tests against production Gibson becomes member zero.
- **Stage:** E Launch readiness
- **Depends on:** 62
- **PLAN.md section:** Tech stack (Hosting: Vercel for web; push to GitHub and it deploys); Phased roadmap (Phase 1: Gibson uses it daily as member zero; gate 50 beta members); Cost at launch
- **BUILD_PLAN.md section:** §2, §11, §13
- **Prompt:** [`docs/prompts/part-63-production-deploy.md`](prompts/part-63-production-deploy.md)

Tasks:

- [ ] 63.1 Preparation
- [ ] 63.2 Supabase production
- [ ] 63.3 Vercel
- [ ] 63.4 Stripe live
- [ ] 63.5 DNS and email
- [ ] 63.6 Monitoring
- [ ] 63.7 Smoke tests and launch

Verification:

- [ ] 63.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 63.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 63.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 63.R Report `docs/reports/part-63-report.md` written, PROGRESS.md entry added, commit `Part 63: Production deploy and launch` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 64: Mobile scaffold and native tokens

- **Goal:** Create `apps/mobile`: an Expo SDK 58 app with Expo Router inside the monorepo, sharing `@bam/core` and `@bam/db`, with design tokens rendered natively (dark first), a component starter set, and testing and CI. The web build keeps passing.
- **Stage:** F Mobile and later
- **Depends on:** 63
- **PLAN.md section:** Mobile app and widgets (build after the web app works, reusing the same database and shared code); Tech stack (Expo with Expo Router); Brand (design system feels the same on web and app)
- **BUILD_PLAN.md section:** §2 mobile row, §3 apps/mobile, §6 tokens
- **Prompt:** [`docs/prompts/part-64-mobile-scaffold.md`](prompts/part-64-mobile-scaffold.md)

Tasks:

- [ ] 64.1 Scaffold
- [ ] 64.2 Native tokens and theme
- [ ] 64.3 Component starter set
- [ ] 64.4 Testing and CI
- [ ] 64.5 Expo web preview

Verification:

- [ ] 64.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 64.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 64.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 64.R Report `docs/reports/part-64-report.md` written, PROGRESS.md entry added, commit `Part 64: Mobile scaffold and native tokens` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 65: Mobile auth, Today, logging and offline sync

- **Goal:** The core daily loop in the app: sign in (email and password, Google, Apple), sharing accounts with the web; the Today screen (missions, habits, briefing, streak, Man Score mini); habit and tracker logging that works offline and syncs when back online; the tab navigation (Today, Learn, Coach, Track, Profile)
- **Stage:** F Mobile and later
- **Depends on:** 64
- **PLAN.md section:** Mobile app first release (Today screen, habit and tracker logging, streaks and ranks, offline logging that syncs later); Key flows (Daily loop starts from a notification or widget)
- **BUILD_PLAN.md section:** §3 apps/mobile, §8 repositories (shared), §11 (RLS on device)
- **Prompt:** [`docs/prompts/part-65-mobile-auth-today-logging-offline.md`](prompts/part-65-mobile-auth-today-logging-offline.md)

Tasks:

- [ ] 65.1 Auth
- [ ] 65.2 Tabs and Today
- [ ] 65.3 Offline logging
- [ ] 65.4 Shared repositories

Verification:

- [ ] 65.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 65.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 65.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 65.R Report `docs/reports/part-65-report.md` written, PROGRESS.md entry added, commit `Part 65: Mobile auth, Today, logging and offline sync` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 66: Mobile learn, coach, journal and profile

- **Goal:** Complete the first-release app: **Learn:** tracks, lesson reader, Mux video with captions, mark complete; **Coach:** streaming chat with crisis and limit handling; **Journal:** guided prompts; **Profile:** rank, badges, streaks and settings links
- **Stage:** F Mobile and later
- **Depends on:** 65
- **PLAN.md section:** Mobile app first release (lessons with video, AI coach chat, journal, streaks and ranks)
- **BUILD_PLAN.md section:** §3 apps/mobile
- **Prompt:** [`docs/prompts/part-66-mobile-learn-coach-journal-profile.md`](prompts/part-66-mobile-learn-coach-journal-profile.md)

Tasks:

- [ ] 66.1 Learn
- [ ] 66.2 Coach
- [ ] 66.3 Journal
- [ ] 66.4 Profile
- [ ] 66.5 Gating

Verification:

- [ ] 66.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 66.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 66.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 66.R Report `docs/reports/part-66-report.md` written, PROGRESS.md entry added, commit `Part 66: Mobile learn, coach, journal and profile` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 67: Mobile push and RevenueCat purchases

- **Goal:** Add push reminders (missions, streak at risk, weekly review ready) through Expo Notifications, respecting preferences and quiet hours. Add in-app purchases through RevenueCat, with a webhook that writes the same `subscriptions` table, so one entitlement covers the web and both stores.
- **Stage:** F Mobile and later
- **Depends on:** 66
- **PLAN.md section:** Mobile app (push reminders); Business model (Payments: app store in-app purchases follow Apple and Google rules); App store rules (RevenueCat keeps both in sync; members who subscribe on the website keep access); Tech stack (RevenueCat over Apple and Google in-app purchases; one entitlement)
- **BUILD_PLAN.md section:** §4.5 /api/webhooks/revenuecat, §7 subscriptions.source, notification_preferences
- **Prompt:** [`docs/prompts/part-67-mobile-push-revenuecat.md`](prompts/part-67-mobile-push-revenuecat.md)

Tasks:

- [ ] 67.1 Push
- [ ] 67.2 RevenueCat
- [ ] 67.3 Conflict rules
- [ ] 67.4 Store rules check

Verification:

- [ ] 67.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 67.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 67.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 67.R Report `docs/reports/part-67-report.md` written, PROGRESS.md entry added, commit `Part 67: Mobile push and RevenueCat purchases` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 68: Home and lock screen widgets

- **Goal:** Build the five widgets from the plan for iOS (expo-widgets) and Android: **Today's Missions** (medium, tap to complete); **Streak** (small); **Man Score** (small, with the weakest pillar); **Daily Code** (small and lock screen); **Habit Grid** (large) They are fed by data the app shares through app groups or shared storage, and refreshed when the app logs something.
- **Stage:** F Mobile and later
- **Depends on:** 67
- **PLAN.md section:** Mobile app and widgets (Today's Missions medium with tap-to-complete; Streak small; Man Score small; Daily Code small or lock screen; Habit Grid large); Tech stack (expo-widgets on iOS and an Android widget module)
- **BUILD_PLAN.md section:** §3 apps/mobile/widgets
- **Prompt:** [`docs/prompts/part-68-mobile-widgets.md`](prompts/part-68-mobile-widgets.md)

Tasks:

- [ ] 68.1 Shared data
- [ ] 68.2 iOS widgets
- [ ] 68.3 Android widgets
- [ ] 68.4 Design and accessibility
- [ ] 68.5 Testing

Verification:

- [ ] 68.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 68.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 68.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 68.R Report `docs/reports/part-68-report.md` written, PROGRESS.md entry added, commit `Part 68: Home and lock screen widgets` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 69: Health app sync

- **Goal:** Import steps, sleep and workouts from Apple Health (HealthKit) and Google Health Connect into tracker entries, with clear opt-in, read-only permissions, deduplication and a "Synced from Health" label.
- **Stage:** F Mobile and later
- **Depends on:** 65
- **PLAN.md section:** Mobile app → Later (Apple Health and Google Health Connect sync: steps, sleep, workouts); Phased roadmap Phase 3 (health app sync)
- **BUILD_PLAN.md section:** §7 tracker_entries
- **Prompt:** [`docs/prompts/part-69-mobile-health-sync.md`](prompts/part-69-mobile-health-sync.md)

Tasks:

- [ ] 69.1 Permissions
- [ ] 69.2 Sync
- [ ] 69.3 Conflicts

Verification:

- [ ] 69.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 69.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 69.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 69.R Report `docs/reports/part-69-report.md` written, PROGRESS.md entry added, commit `Part 69: Health app sync` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 70: Mobile release (EAS, TestFlight, stores)

- **Goal:** Ship the app: the EAS Build and Submit configuration; TestFlight and Play internal testing; a closed beta with 20 to 50 members; store listings with privacy labels and data safety forms; review readiness (Apple sign-in, account deletion in-app, subscriptions disclosures); the Phase 3 gate: approved on both stores
- **Stage:** F Mobile and later
- **Depends on:** 68, 69
- **PLAN.md section:** Mobile app → Release path (test builds with EAS and TestFlight, closed beta with 20 to 50 members, then the stores); App store rules; Phased roadmap (Phase 3 gate: app approved on both stores)
- **BUILD_PLAN.md section:** §2 hosting row (EAS Build and Submit)
- **Prompt:** [`docs/prompts/part-70-mobile-release.md`](prompts/part-70-mobile-release.md)

Tasks:

- [ ] 70.1 EAS
- [ ] 70.2 Review compliance
- [ ] 70.3 Listings
- [ ] 70.4 Beta
- [ ] 70.5 Submission

Verification:

- [ ] 70.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 70.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 70.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 70.R Report `docs/reports/part-70-report.md` written, PROGRESS.md entry added, commit `Part 70: Mobile release (EAS, TestFlight, stores)` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 71: Community backend: feed and moderation

- **Goal:** Turn the Brotherhood feed on for real: the Supabase CommunityRepository (posts, comments, reactions, reports, image uploads to `post-media`); Realtime for new posts and comments; server-side content checks; rate limits; moderation actions live; the `brotherhood` flag switched to wired
- **Stage:** F Mobile and later
- **Depends on:** 63
- **PLAN.md section:** Engagement → Brotherhood (community feed); Safety (code of conduct, moderation); Business model (Free read-only, Core posts)
- **BUILD_PLAN.md section:** §7 posts, comments, reactions, reports (Part 43 schema), §11 items 4–5
- **Prompt:** [`docs/prompts/part-71-community-feed-backend.md`](prompts/part-71-community-feed-backend.md)

Tasks:

- [ ] 71.1 Repository and images
- [ ] 71.2 Realtime
- [ ] 71.3 Content check
- [ ] 71.4 Moderation
- [ ] 71.5 Turn it on

Verification:

- [ ] 71.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 71.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 71.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 71.R Report `docs/reports/part-71-report.md` written, PROGRESS.md entry added, commit `Part 71: Community backend: feed and moderation` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 72: Community backend: challenges, squads, partners, events

- **Goal:** Make the rest of the Brotherhood real: challenges with auto-progress from trackers and leaderboards; squad assignment (5 to 8 men) and squad feeds; accountability partner matching and check-ins; events with tier-gated join links and reminders
- **Stage:** F Mobile and later
- **Depends on:** 71
- **PLAN.md section:** Engagement → Challenges (monthly with leaderboard), Brotherhood (accountability partners matched by goals; squads of 5 to 8); Business model (Pro: squads, partner, monthly live Q&A)
- **BUILD_PLAN.md section:** §7 challenges, challenge_entries, squads, squad_members, partnerships, events
- **Prompt:** [`docs/prompts/part-72-community-challenges-squads-partners.md`](prompts/part-72-community-challenges-squads-partners.md)

Tasks:

- [ ] 72.1 Challenges
- [ ] 72.2 Squads
- [ ] 72.3 Partners
- [ ] 72.4 Events
- [ ] 72.5 Flags

Verification:

- [ ] 72.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 72.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 72.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 72.R Report `docs/reports/part-72-report.md` written, PROGRESS.md entry added, commit `Part 72: Community backend: challenges, squads, partners, events` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 73: Forge high-ticket backend

- **Goal:** Run Forge end to end: the real application pipeline; the engagement-based invite for Pro members; a booking link for the sales call (Cal.com); payment by Stripe invoice; Forge entitlements (unlimited AI with fair use, human review, a private group, direct messages with Gibson, weekly calls); a custom program written by Gibson with AI drafting help
- **Stage:** F Mobile and later
- **Depends on:** 63
- **PLAN.md section:** Business model → High-ticket offer (12-week Forge: application form, sales call, custom plan, weekly group calls, 1-to-1 check-ins, in-person weekend later; sold through an application page, not a checkout button); Key flows (High ticket: Pro member with strong engagement gets an invite, applies, books a call, joins Forge); Pricing table (Forge column)
- **BUILD_PLAN.md section:** §4.4 /admin/forge, §7 forge_applications
- **Prompt:** [`docs/prompts/part-73-forge-high-ticket.md`](prompts/part-73-forge-high-ticket.md)

Tasks:

- [ ] 73.1 Applications
- [ ] 73.2 Pipeline
- [ ] 73.3 Invite
- [ ] 73.4 Payment
- [ ] 73.5 Forge space
- [ ] 73.6 Custom program

Verification:

- [ ] 73.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 73.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 73.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 73.R Report `docs/reports/part-73-report.md` written, PROGRESS.md entry added, commit `Part 73: Forge high-ticket backend` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 74: Growth: referrals, share images, member wins

- **Goal:** Build the growth loops the plan names: **referrals** (give a month, get a month: a Stripe credit or coupon on qualification); polished **share images** for badges, rank-ups and the Man Score through `next/og`; a **member wins** submission with explicit consent, which feeds an admin queue Gibson can use for social content and for real testimonials (Q26)
- **Stage:** F Mobile and later
- **Depends on:** 63
- **PLAN.md section:** Growth loops (referral program: give a month, get a month; shareable badges and rank-ups formatted for Instagram stories; member wins shared as content with permission; build in public; collaborations); Content production (member wins feed social content)
- **BUILD_PLAN.md section:** §7 referrals, profiles.referral_code; §4.5 /api/og
- **Prompt:** [`docs/prompts/part-74-growth-referrals-sharing.md`](prompts/part-74-growth-referrals-sharing.md)

Tasks:

- [ ] 74.1 Referrals
- [ ] 74.2 Rewards
- [ ] 74.3 Share images
- [ ] 74.4 Member wins

Verification:

- [ ] 74.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 74.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 74.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 74.R Report `docs/reports/part-74-report.md` written, PROGRESS.md entry added, commit `Part 74: Growth: referrals, share images, member wins` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Part 75: Content repurposing admin tool

- **Goal:** Give Gibson the "one idea, many pieces" tool. He pastes or picks one core lesson script, and Claude drafts: a YouTube video outline; 5 to 7 short clip scripts (TikTok, Reels, Shorts); 2 carousel outlines; a newsletter draft (one lesson, one mission, one win); an academy lesson MDX draft in the five-part format; a library entry All of it is editable and exportable, and nothing is auto-published.
- **Stage:** F Mobile and later
- **Depends on:** 58, 53
- **PLAN.md section:** Content production → One idea, many pieces (each week one core lesson becomes a YouTube video, 5 to 7 short clips, 2 carousels, a newsletter, an academy lesson and an AI coach library entry; build an in-house content repurposing admin tool later); Platform roles table
- **BUILD_PLAN.md section:** §4.4 /admin/repurpose
- **Prompt:** [`docs/prompts/part-75-content-repurposing-tool.md`](prompts/part-75-content-repurposing-tool.md)

Tasks:

- [ ] 75.1 Schema
- [ ] 75.2 Generation
- [ ] 75.3 UI
- [ ] 75.4 Safety

Verification:

- [ ] 75.C1 Check 1 (automated) passes: typecheck, lint, format, unit and component tests, build, e2e, axe, code audit
- [ ] 75.C2 Check 2 (spec audit) passes: every task and acceptance criterion PASS with evidence; no TODO, placeholders, `any` or `console.log`; knip clean
- [ ] 75.C3 Check 3 (experience audit) passes: 375/768/1280 in dark and light, keyboard, states, console, copy; full regression green
- [ ] 75.R Report `docs/reports/part-75-report.md` written, PROGRESS.md entry added, commit `Part 75: Content repurposing admin tool` pushed

**Definition of done:** every box above is ticked in one final run, with no failing or skipped check.

## Coverage: every PLAN.md item mapped to a part and task

Every feature, page, tool, tracker, template, AI feature, flow, tier rule, widget, growth loop and risk mitigation in `docs/PLAN.md` is listed below with the task that builds it. "First" is where it is built on mock data; "Live" is where it is wired to the real backend. Items that are not software, or that are deferred, are listed after the table.


### Vision, positioning and audience

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Mission, manifesto and who it is for (copy on Home, About) | 10.1, 13.2 | — |
| Brand voice: strong, honest, brotherly, respectful | 10.1, 11.5 (voice review in Check 2 of every copy part) | 75.4 |

### Curriculum architecture

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Six pillars (Mind, Strength, Character, Connection, Mission, Spirit) | 08.1, 11.1, 19.2 | 42.1, 45.2 |
| All 34 tracks under the pillars (Pillar → Track → Level → Lesson) | 08.5, 11.2, 11.3, 19.3 | 42.1, 45.2 |
| Three levels per track: Foundation, Builder, Master | 19.4 | 42.1, 51.2 |
| Master level: case studies, live calls, mentor-reviewed work (shown as level content and status) | 19.4 | 45.2 (mentor review workflow: see Deferred) |
| Five-part lesson: Learn, Understand, Apply, Track, Reflect | 20.1, 20.3, 20.4 | 45.3 |
| Lesson mission done in 24 to 72 hours, adds a habit or metric to the dashboard | 20.4, 21.4 | 48.1 |
| Reflect: journal prompt and short AI debrief that feeds the profile | 20.4 | 53.6 |
| Programs: 30-Day Reset (and free 7-Day Reset), Discipline Bootcamp, Confidence and Approach, Career Launch, Marriage-Ready Man, Redemption Road | 11.4, 21.1, 21.2, 21.3 | 45.2, 48.1 |
| Knowledge Library: book summaries, frameworks, role model profiles, scripture and philosophy, quotes, glossary; tagged by pillar and topic | 22.1, 22.2, 22.3 | 45.2, 54.1 |

### Personalization: the Man Profile

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| 5 to 8 minute onboarding, one question per screen, progress bar | 16.1, 16.2 | 46.3 |
| Life stage → recommended programs and topics | 16.1, 19.1 | 46.3 |
| Self-assessment 1 to 10 per pillar → starting Man Score and weakest-pillar focus | 16.1, 16.3, 16.4 | 46.3 |
| Goals (body, income, relationship, 1-year vision) → missions and targets | 16.1, 16.4, 28.1 | 46.3, 53.1 |
| Faith → faith content shown or hidden, scripture style in coach replies | 16.1, 16.3, 22.3, 28.5, 35.4 | 52.2 |
| Role models → role model library, quotes, "what would he do" prompts | 16.1, 30.4, 17.4 | 49.3, 53.3 |
| Ideal partner → relationship track and coach dating and marriage advice | 16.1, 19.1 | 52.2 |
| Career path → career and business tracks, skill suggestions | 16.1, 19.1 | 46.3 |
| Skills to build → skill tree and weekly practice missions | 16.1, 30.6 | 49.3 |
| Coaching style (drill sergeant, older brother, mentor, stoic) → coach tone | 16.1, 23.1 | 52.2 |
| Time per day → daily plan size | 16.1, 16.4 | 53.1 |
| Editable any time from Settings | 16.6, 35.2 | 46.3 |
| Everything open by default; personalization only changes ordering, tone and suggestions | 19.1 | 46.3 |

### AI features

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| 1. AI Coach: knows profile, program, trackers, journal; tough love; always ends with one next action | 23.1, 23.2, 23.3, 23.4 | 52.2, 52.4 |
| 2. Personal Plan Generator: 30/60/90-day plan, re-plans when behind | 16.4, 25.5 | 53.1, 53.2 |
| 3. Daily Briefing: missions, one lesson, one role-model quote, streak status (dashboard, app, widget) | 17.4, 25.2 | 53.3, 65.2, 68.1 |
| 4. Weekly Review: reads the week, scores pillars, one win, one weakness, next week's focus | 25.3 | 53.4 |
| 5. Ask the Library: plain-language answers with links to lessons and summaries | 22.4 | 54.1, 54.2 |
| 6. Scenario Simulator: interview, sales call, approach, boundary, resisting manipulation; scored with coaching | 24.1, 24.2, 24.3 | 54.3 |
| 7. Manipulation Detector: names tactics, suggests an honest response, defensive only | 24.4, 24.5 | 54.4 |
| 8. Journal Insights: patterns such as mood drops after poor sleep | 25.4 | 53.5 |

### Guardrails for the AI

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Written coach charter (honest, respectful to women, no hate, no shaming, faith-respectful) | 23.7 | 52.1, 52.6 |
| Crisis detection routes to helplines and a human-written message, never coaching | 07.7, 23.6 | 52.3, 62.4, 66.2 |
| No medical, legal or financial advice beyond education; testosterone and supplements → see a doctor | 20.3, 23.7 | 52.1, 52.6, 62.3 |
| Usage limits per tier | 23.5 | 51.3 |
| Members can see and delete what the AI remembers | 35.4 | 52.5 |

### Core features: the dashboard

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Man Score 0 to 100 from six pillar scores, hexagon chart | 06.1, 17.2 | 46.3, 53.4 |
| Today: missions, habits to tick, one lesson, AI briefing | 17.3, 17.4 | 46.3, 53.3 |
| Streaks: current and best for check-ins, workouts, reading, prayer or meditation | 06.4, 17.5 | 47.1, 47.2 |
| Continue learning: next lesson in each active track | 17.5 | 48.1 |
| Custom layout: pin, hide, reorder (hide Faith, pin Business) | 18.1, 18.2, 18.3 | 46.3 |
| Evening check-in (daily loop) | 18.4, 18.5 | 46.3 |

### Trackers and tracksheets

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Habit tracker (daily or weekly, streaks) | 26.3 | 47.1 |
| Workout log (exercises, sets, reps, weight, PRs) | 27.1, 27.2 | 47.2 |
| Body and health (weight, sleep, steps, water, mood, energy) | 27.3 | 47.2, 69.2 |
| Discipline log (urges resisted, no-phone hours, cold showers, early wakes) | 27.4 | 47.2 |
| Goal tracker (milestones, percent complete) | 28.1 | 47.3 |
| Money tracker (income, savings, side-hustle revenue) | 28.2 | 47.2 |
| Reading log (books, pages, takeaways) | 28.3 | 47.2 |
| Social reps (conversations, approaches, networking) | 28.4 | 47.2 |
| Faith log (prayer, scripture, service, place of worship attendance) | 28.5 | 47.2 |
| One flexible tracker_entries table; charts for the last 30 days | 08.4, 26.1, 26.4, 06.5 | 42.2, 47.2 |

### Tools

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Journal with guided prompts (morning, evening, gratitude, confession and redemption) | 29.2 | 49.1 |
| Vision Board builder (images and statements) | 30.1 | 49.2 |
| Life Plan builder (1, 5, 10 years by pillar) | 30.2 | 49.3 |
| Values Finder (pick, rank, write a personal code) | 30.3 | 49.3 |
| Role Model Board (men he studies, traits, lessons) | 30.4 | 49.3 |
| Routine Builder (morning and night, timers) | 29.4 | 49.3 |
| Calculators: calories and macros | 31.1, 31.2 | — (pure functions in core) |
| Calculators: savings and compound growth | 31.1, 31.2 | — (pure functions in core) |
| Calculators: hourly worth | 31.1, 31.2 | — (pure functions in core) |
| Focus timer with lock-in mode | 29.3 | 49.3 |

### Templates (downloadable and fillable in-app)

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Weekly planner | 31.3, 31.4 | 49.3 |
| Morning routine | 31.3, 31.4 | 49.3 |
| Goal-setting sheet | 31.3, 31.4 | 49.3 |
| Workout program | 31.3, 31.4 | 49.3 |
| Meal plan | 31.3, 31.4 | 49.3 |
| Budget | 31.3, 31.4 | 49.3 |
| CV and LinkedIn profile | 31.3, 31.4 | 49.3 |
| Sales script | 31.3, 31.4 | 49.3 |
| First-date planning checklist | 31.3, 31.4 | 49.3 |
| Conflict conversation script | 31.3, 31.4 | 49.3 |
| Personal code of honor | 31.3, 31.4, 30.3 | 49.3 |
| 90-day transformation tracker | 31.3, 31.4 | 49.3 |
| Download as print-ready PDF (print CSS, Q34); free templates as lead magnets | 31.4, 13.4 | 56.3 |

### Engagement and gamification

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Ranks: Recruit, Initiate, Warrior, Builder, Leader, Patriarch, earned by XP | 06.3, 08.3, 32.2 | 48.2 |
| Badges: 30-Day Discipline, First Approach, 1,000 Pushups, Debt Free and more | 06.4, 32.1, 32.3 | 48.2 |
| Rank-up and badge celebrations (micro-interactions) | 32.4 | 48.2 |
| Challenges: monthly, with a leaderboard | 34.1 | 72.1 |
| Brotherhood community feed | 33.1, 33.2, 33.3 | 71.1, 71.2 |
| Accountability partners matched by goals | 34.3 | 72.3 |
| Squads of 5 to 8 men | 34.2 | 72.2 |
| Notifications: mission reminders, streak warnings, weekly review ready | 39.1, 35.3 | 48.3, 56.4, 67.1 |

### Business model

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Tier prices: Core $19/$190, Pro $49/$490, Forge $3k–$5k (Q03) | 12.1, 12.2 | 50.1 |
| Lessons: Free = Foundation of 6 starter tracks; Core = all; Pro = plus Master bonus | 19.5, 36.4 | 51.2 |
| Programs: Free = 7-Day Reset only; Core = all; Pro = plus early access; Forge = custom | 21.1, 36.4 | 51.2, 73.6 |
| AI Coach: Free 10/week, Core 300/month, Pro higher plus Simulator and Insights; Forge unlimited plus human review | 23.5, 24.2, 25.4 | 51.3, 73.5 |
| Trackers and tools: Free = habits and journal; Core = all; Pro = plus data export | 26.5, 27.5, 30.5, 26.4 | 51.2 |
| Community: Free read-only; Core feed and challenges; Pro squads, partner, monthly live Q&A; Forge private group and weekly calls | 33.2, 34.5, 34.4 | 71.5, 72.5, 73.5 |
| 1-to-1: Forge bi-weekly calls and direct messaging | 38.4 | 73.5 |
| Free trial of Core (7 days, Q03) | 36.5, 12.2 | 50.2 |
| Stripe subscriptions, trials, coupons, customer billing portal | 36.1, 36.2, 37.3 | 50.1, 50.2, 50.3, 50.4, 58.3 |
| App store in-app purchases (Apple and Google rules) | — | 67.2, 67.3, 67.4 |
| High ticket Forge: application form, sales call, custom plan, weekly group calls, 1-to-1 check-ins | 12.3, 12.4, 38.4 | 73.1, 73.2, 73.4, 73.5, 73.6 |
| Forge sold through an application page, not a checkout button | 12.3, 12.4 | 73.4 |

### Site map: public site

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Home: manifesto hero, six pillars, how it works, testimonials, pricing teaser, join free | 10.1, 10.2 | 74.4 (real testimonials) |
| The Academy: pillar pages and a preview of every track | 11.1, 11.2, 11.3 | 45.2, 59.3 |
| Programs: landing page per program | 11.4 | 45.2 |
| Pricing: tier comparison, FAQ, guarantee | 12.2 | 50.1 |
| Forge: long-form sales page and application form | 12.3, 12.4, 12.5 | 73.1 |
| Blog and Free Resources: articles, templates for email (lead magnets) | 13.3, 13.4 | 56.3 |
| About / The Movement: Gibson's story, the code, social links | 13.2 | — |
| Legal: terms, privacy, refunds, community rules, disclaimer | 13.5 | 62.1 |
| Man Score quiz landing page and waitlist | 14.2, 14.3, 14.4, 14.5 | 56.3 |
| SEO metadata and Open Graph images | 10.3, 11.6 | 59.4 |

### Site map: logged-in academy

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Dashboard (home) | 17.1–17.6, 18.1–18.5 | 46.3 |
| Learn: pillars, tracks, lessons, programs, my progress | 19.2, 19.3, 19.4, 20.3, 21.1, 21.5 | 45.5, 48.1 |
| Library: summaries, frameworks, role models, quotes, search | 22.1, 22.2, 22.4 | 45.2, 54.2 |
| Coach: AI chat, scenario simulator, manipulation detector, weekly review | 23.1, 24.2, 24.4, 25.3 | 52.4, 54.3, 54.4, 53.4 |
| Track: habits, workouts, body, discipline, goals, money, reading, social, faith | 26.2, 26.3, 27.2, 27.3, 27.4, 28.1–28.5 | 47.1, 47.2, 47.3 |
| Tools: journal, vision board, life plan, values, routines, calculators, templates | 29.1–29.4, 30.1–30.6, 31.2, 31.4 | 49.1, 49.2, 49.3 |
| Brotherhood: feed, challenges, squads, partner, events | 33.1, 34.1, 34.2, 34.3, 34.4 | 71.1, 72.1–72.4 |
| Profile: Man Profile inputs, rank, badges, stats | 35.1, 35.2, 32.2, 32.3 | 46.3, 48.2 |
| Settings: account, billing, notifications, privacy and AI memory | 35.3, 35.4, 36.2 | 44.1, 50.3, 52.5, 61.4 |
| Admin: content manager | 38.1, 38.2 | 58.4, 55.1 |
| Admin: members | 37.2 | 58.2 |
| Admin: analytics | 37.1 | 57.5, 58.1 |
| Admin: coupons | 37.3 | 58.3 |
| Admin: moderation | 38.3 | 58.4, 71.4 |

### Key flows

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| 1. Sign-up: landing → join free (email, Google, Apple) → onboarding → plan revealed → dashboard | 15.2, 16.2, 16.5, 39.2 | 44.1, 44.3, 46.5 |
| 2. Daily loop: notification or widget → Today → missions, habits, lesson → evening check-in → streak saved | 17.3, 18.4, 39.2 | 47.1, 67.1, 68.2 |
| 3. Upgrade: locked lesson or AI limit → what he gains → Stripe checkout → instantly unlocked | 07.5, 19.5, 23.5, 36.1, 39.2 | 50.2, 51.4 |
| 4. Weekly loop: Sunday review → pillar scores → accept next week's focus | 25.3, 39.2 | 53.4 |
| 5. High ticket: engaged Pro gets an invite → applies → books a call → joins Forge | 39.2, 12.4, 38.4 | 73.3, 73.1, 73.2, 73.4 |
| 6. Win-back: cancel offers pause or a cheaper plan; lapsed members get a check-in email series | 36.3, 39.2 | 51.5, 56.4 |

### Brand and design direction

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Colour palette (charcoal, graphite, bone, bronze, steel blue, status colours), contrast-checked | 03.1, 03.2 | 64.2 |
| Type: condensed display (Oswald) and clean sans (Inter) | 03.3 | 64.2 |
| Logo: BAM monogram or emblem that works at favicon size | 03.6 | 70.1 |
| Dark mode first, light mode supported | 03.4 | 64.2 |
| Mobile first | 09.3 (and 375 px in every Check 3) | 59.1 |
| One primary action per screen | 05.1, 17.6 (checked in every Check 3) | — |
| Real photography, no stock smiles (Q27) | 10.2 | — |
| Progress always visible: bars, rings, ranks, hexagon | 06.1, 06.2, 06.3 | — |
| Micro-interactions: habit tick, rank-up animation, reduced motion respected | 06.4, 07.2, 32.4 | — |
| Accessible: AA contrast, keyboard navigation, captions on every video | 03.1, 04.2, 07.6 (axe in every Check 1) | 55.3, 60.1–60.7 |
| Design system: Button, Card, ProgressRing, StatTile, LessonCard, TrackerRow, ChatBubble, RankBadge; /styleguide | 04.2, 05.1, 06.2, 06.3, 07.1, 07.3, 07.4, 03.7 | 64.3 |
| Web and mobile feel the same | 03.1 | 64.2, 64.3 |

### Tech stack and architecture

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Turborepo: apps/web, apps/mobile, packages/ui, core, db | 01.1, 01.3 | 64.1 |
| Next.js 16 App Router, React, TypeScript | 01.4 | — |
| Tailwind CSS and shadcn/ui | 03.2, 04.1 | — |
| Expo with Expo Router; widgets via expo-widgets and an Android module | — | 64.1, 68.2, 68.3 |
| Supabase: Postgres, Auth (email, Google, Apple), Storage, RLS, Edge Functions | 08.4 (mock repositories) | 40.1–40.8, 44.3, 42.6, 43.6, 54.1 |
| Anthropic API for coach, plans, reviews; pgvector for library search | 08.4 (fakes) | 52.4, 53.1, 54.1 |
| Stripe Billing and Customer Portal | 36.2 | 50.1–50.6 |
| RevenueCat over Apple and Google IAP, one entitlement | — | 67.2, 67.3 |
| Video: Mux (Q35) with protected playback and captions | 07.6 | 55.1–55.4 |
| Content: lessons as MDX in the repo | 13.1, 20.1 | 45.1, 45.2 |
| Email: Resend (transactional) and Kit (newsletter, Q35) | 15.5 | 56.1–56.6 |
| Push: Expo Notifications | — | 67.1 |
| Analytics, feature flags and A/B tests: PostHog | 10.5, 09.7 | 57.1–57.5 |
| Errors: Sentry (web and app) | — | 57.4, 70.4 |
| Hosting: Vercel (web), EAS Build and Submit (apps) | 02.7 | 63.3, 70.1 |
| Secrets only server-side; both webhooks update one subscriptions table; every feature checks tier | 08.7, 36.4 | 40.4, 50.4, 51.1, 51.2, 67.2 |
| Cost control: tier limits, caching, smaller model for simple tasks | 23.5 | 51.3, 52.2, 53.7 |

### Data model

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Members: profiles, man_profile, pillar_scores | 08.2 | 41.1, 41.2 |
| Billing: subscriptions, ai_usage | 08.2 | 41.3 |
| Curriculum: pillars, tracks, levels, lessons, programs, program_days | 08.2 | 42.1 |
| Progress: lesson_progress, program_enrollments, missions | 08.2 | 42.2 |
| Tracking: habits, habit_logs, tracker_entries | 08.2 | 42.2 |
| Goals and tools: goals, journal_entries, vision_items, values, role_models | 08.2 | 42.3 |
| Library: library_items, library_embeddings | 08.2 | 42.4, 54.1 |
| AI: coach_threads, coach_messages, ai_memory | 08.2 | 41.4 |
| Gamification: badges, user_badges, xp_events, challenges, challenge_entries | 08.2 | 42.5 |
| Community: posts, comments, squads, squad_members, reports | 08.2 | 43.1 |
| user_id plus RLS on every member-owned table | 08.8 (contract suite) | 41.6, 42.7, 43.5, 43.6, 61.2 |

### Mobile app and widgets

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| First release: Today screen | — | 65.2 |
| First release: habit and tracker logging | — | 65.3 |
| First release: lessons with video | — | 66.1 |
| First release: AI coach chat | — | 66.2 |
| First release: journal | — | 66.3 |
| First release: streaks and ranks | — | 66.4 |
| First release: push reminders | — | 67.1 |
| First release: offline logging that syncs later | — | 65.3 |
| Later: Apple Health and Google Health Connect sync (steps, sleep, workouts) | — | 69.1, 69.2, 69.3 |
| Widget: Today's Missions (medium, tap to complete) | — | 68.1, 68.2, 68.3 |
| Widget: Streak (small, flame, days to next badge) | — | 68.1, 68.2, 68.3 |
| Widget: Man Score (small, weakest pillar) | — | 68.1, 68.2, 68.3 |
| Widget: Daily Code (small or lock screen) | 30.3 | 68.1, 68.2, 68.3 |
| Widget: Habit Grid (large) | — | 68.1, 68.2, 68.3 |
| App store rules: IAP inside the app, web subscribers keep access, RevenueCat sync, check rules before launch | — | 67.2, 67.3, 67.4, 70.2 |
| Release path: EAS and TestFlight, closed beta of 20 to 50, then stores | — | 70.1, 70.4, 70.5 |

### Content production and the movement

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| One idea, many pieces: repurposing admin tool (YouTube outline, 5–7 clips, 2 carousels, newsletter, lesson, library entry) | — | 75.1, 75.2, 75.3, 75.4 |
| Weekly newsletter: one lesson, one mission, one win | 13.4 | 56.3, 75.1 |
| Captions on every video; scripts follow the five-part template | 20.1 | 55.3, 45.4, 60.6 |

### Growth loops

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Man Score quiz lead magnet | 14.2, 14.3, 14.4 | 56.3, 57.5 |
| Free 7-Day Reset | 11.4, 21.2 | 48.1 |
| Free templates for an email | 13.4 | 56.3 |
| Member wins shared with permission | — | 74.4 |
| Shareable badges and rank-ups for Instagram stories | 32.5 | 74.3 |
| Referral program: give a month, get a month | — | 74.1, 74.2 |
| Build in public: Gibson as member zero sharing Man Score and streaks | 32.5 | 63.7, 74.3 |

### Phased roadmap

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Phase 0: coach charter, code of conduct, legal pages; GitHub, Vercel, Supabase set up | 02.7, 13.5, 33.4 | 40.1, 52.1, 62.1, 63.2, 63.3 |
| Phase 0 gate: 200 waitlist emails (waitlist mode, Q45) | 14.5 | 56.3, 57.5 |
| Phase 1 web MVP: login, onboarding, Man Score, dashboard, habits, journal, 3 tracks plus 7-Day Reset, marketing site, quiz, Stripe Core; fast path via feature flags (Q18) | 09.7, 10–31 | 44–51, 63.7 |
| Phase 1 gate: 50 beta members, 40% active after 30 days (measured) | — | 57.5, 58.1 |
| Phase 2: AI coach, plans, briefing, review, Ask the Library; all trackers, tools, templates; Pro tier, ranks, badges; video | 22–32 | 52–55 |
| Phase 3: Expo app, RevenueCat, push, widgets; community; simulator; health sync; gate: approved on both stores | 33, 34, 24 | 64–72 |
| Phase 4: Forge program with application and sales calls | 12.3, 38.4 | 73.1–73.6 |

### Claude Code build prompts

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Starter CLAUDE.md | Planning session (CLAUDE.md) | — |
| Prompt 1 Scaffold (ESLint, Prettier, GitHub Actions) | 01.1–01.5, 02.7 | — |
| Prompt 2 Design system and /styleguide | 03.1–07.8 | — |
| Prompt 3 Auth and profiles (email, Google, Apple; profiles RLS; protected /app) | 15.2, 15.6 | 41.1, 44.1–44.6 |
| Prompt 4 Onboarding (save man_profile, starting pillar_scores) | 16.1–16.5 | 46.3 |
| Prompt 5 Curriculum (tables, MDX in /content, Learn pages, Mark complete) | 19.2–20.5 | 42.1, 45.1–45.5, 48.1 |
| Prompt 6 Dashboard (hexagon, Today, habits, streaks, continue learning, saved layout) | 17.1–18.3 | 46.3 |
| Prompt 7 Trackers (habits, habit_logs, tracker_entries, 30-day charts) | 26.1–28.5 | 47.1–47.4 |
| Prompt 8 Payments (Core and Pro, checkout, portal, webhook, gating, upgrade screen) | 36.1–36.5 | 50.1–51.4 |
| Prompt 9 AI coach (server route, streaming, charter, context, limits, crisis) | 23.1–23.7 | 52.1–52.6 |
| Prompt 10 Plan generator and weekly review | 25.3, 25.5 | 53.1, 53.4 |
| Prompt 11 Marketing site (Home, Academy, Pricing, About, quiz; SEO, OG) | 10.1–14.4 | 59.4 |
| Prompt 12 Mobile app (Today, Learn, Coach, Track, Profile, push, RevenueCat) | — | 64.1–67.4 |
| Prompt 13 Widgets (Today's Missions, Streak) | — | 68.1–68.5 |

### Safety, legal and risks

| PLAN.md item | First (mock / UI) | Live (backend) |
| --- | --- | --- |
| Brand drift: published code of conduct, respect for women, relationship content framed around being a good partner | 10.1, 33.4 | 71.3, 75.4 |
| Manipulation content: recognition and defense only, "Spotting manipulation", AI refuses to coach manipulation | 24.4, 24.5 | 52.1, 54.4, 54.5 |
| Health and testosterone: education only, see-a-doctor notices, no dosing | 20.3, 31.2 | 52.1, 62.3 |
| Mental health crises: crisis detection, helplines in the app, written response policy | 23.6 | 52.3, 62.4 |
| Fighting content: safety disclaimers, train with qualified coaches | 20.3, 30.6 | 62.3 |
| Minors: 18+ for paid tiers (18+ overall, Q11) | 15.2, 12.4 | 44.1, 62.1, 70.2 |
| Data privacy: RLS, encryption, GDPR/CCPA rights, export and delete account | 35.4 | 43.6, 61.1, 61.2, 61.4 |
| AI cost overrun: per-tier limits, caching, smaller model for simple tasks | 23.5 | 51.3, 52.2, 53.7, 58.1 |
| Burnout and scope creep: phased build, feature flags, Deferred list | 09.7 | 57.3 |
| Faith topics: opt-in, personalized by the member's own faith | 16.3, 22.3, 28.5, 35.4 | 52.2 |
| Legal pages before money: terms, privacy, refunds, community guidelines, medical and fitness disclaimer, AI disclaimer | 13.5, 23.7 | 62.1, 62.3, 62.6 |
| Lawyer review before high-ticket launch (live payments blocked until reviewed, Q44) | 13.5 | 62.6, 63.4 |

### Not software: Gibson's own work (supported by the build)

| PLAN.md item | Owner | Supported by |
| --- | --- | --- |
| Open decisions for Gibson (12 items) | Gibson | Defaults assumed in docs/QUESTIONS.md Q01–Q12; each part reads the relevant Q |
| Name, domain, social handles (Phase 0) | Gibson | Q07; domain connected in 63.5 |
| Daily posting on TikTok, Instagram, YouTube, Facebook, X (platform roles table) | Gibson | Share images 32.5 and 74.3; repurposing tool 75.1–75.3; UTM-aware analytics 57.1 |
| Script and record lessons (phone, mic, lighting; batches by track) | Gibson | Authoring kit 45.4; sample lessons 20.2; Mux upload 55.1; captions 55.3 |
| Script the first 3 tracks (Discipline, Mindset, Fitness) at Foundation level | Gibson | MDX format 20.1, content check 45.1, sync 45.2 |
| Collaborations with fitness, faith and business creators | Gibson | Referral and coupon tools 74.1, 37.3 |
| Who appears in videos (only Gibson or guests) | Gibson | Q06; lesson frontmatter supports a presenter field (20.1) |
| Being member zero and building in public | Gibson | 63.7 creates his account; 32.5 share images |
| Lawyer review of legal pages; business entity; Stripe verification; Apple and Google developer accounts | Gibson | 62.6 launch checklist; 63.4; 70.1 |

## Deferred

These PLAN.md items are deliberately not in Parts 01–75. Each has a reason and the point to revisit it. None of them is hidden in code.

| Item | PLAN.md reference | Why deferred | Revisit |
| --- | --- | --- | --- |
| Headless CMS (Sanity or Payload) | Tech stack (Content); Phase 4 | PLAN.md says MDX first, CMS when a team writes content; there is no team yet (Q17) | When a second writer joins; the content loader (45.1) is the swap point |
| Browser editing of lesson bodies | Admin content manager | Bodies stay in MDX in git until the CMS; admin edits metadata only (Q17, 38.2) | With the headless CMS |
| Merch | Other revenue; Phase 4 | Not software in this product; needs a store partner | Phase 4, once the following is large |
| Digital products (e-books, template packs) and paid live events | Other revenue | Separate commerce flows; not needed for the core subscription | Phase 4 |
| Affiliate links for books and gear; brand partnerships | Other revenue | Disclosure rules and partner contracts first; no product dependency | Phase 4 |
| Apple Watch and Wear OS quick log | Mobile app (Later); Phase 4 | Native watch targets after both stores approve the phone app | After Part 70 |
| Live workout timer as a Live Activity | Mobile app (Later) | Native iOS extension; low value before the workout log is proven | After Part 70 |
| Voice journaling | Mobile app (Later) | Needs speech-to-text provider and extra privacy review for sensitive audio | After Part 70 |
| More languages | Phase 4 | Content and coach charter must be translated and reviewed; English first | Phase 4 |
| In-person Forge weekend event | High-ticket offer | PLAN.md: "once the community is large enough"; logistics, not software | After the first Forge cohorts (Part 73) |
| Teen path with parental consent | Safety (Minors); Open decision | 18+ only at launch (Q11); a teen path needs COPPA-grade consent flows | Only if Gibson decides to (Q11) |
| Server-generated PDFs for templates | Templates | Print CSS gives a PDF from the browser (Q34); server rendering adds cost and complexity | If members ask for emailed PDFs |
| Mentor review of Master-level work | Curriculum (Master level) | Needs mentors to exist; Master level shows it as coming with live calls (19.4); Forge human review covers the top tier (73.5) | When Gibson recruits mentors |
| Web push notifications | Notifications | Mobile push plus email cover reminders (Q33); web push has poor iOS support | If analytics show web-only members missing reminders |
| Posting directly to social platforms from the repurposing tool | One idea, many pieces | Platform APIs and policies change often; the tool drafts and Gibson posts (75) | After the tool is in weekly use |
