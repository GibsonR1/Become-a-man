# Part 08: Domain types and mock data layer

> **Stage:** C Front end on mock data · **Depends on:** 02 · **Checklist:** Part 08 in `docs/CHECKLIST.md`
> **PLAN.md:** Data model; Personalization and AI (Man Profile); Business model (tiers); Engagement (ranks, XP); Curriculum (structure)
> **BUILD_PLAN.md:** §8 Mock data layer (all), §7 Data model (entities), §9 State and validation, §3 packages/core and packages/db

## Goal
Build the typed backbone of the front end:
- Zod schemas and types for every domain object in `packages/core`
- the core business logic: entitlements, Man Score scoring, XP and ranks, streaks and days, feature flags
- repository interfaces for every area in `packages/db`
- a deterministic in-memory mock data source with personas and scenarios, plus a contract test suite

Every Stage C screen reads data through this layer. Stage D swaps in Supabase behind the same interfaces.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 08": the boxes you will tick
4. docs/BUILD_PLAN.md §8 (every numbered point), §7 (tables and enums: the domain types mirror them), §9 (ActionResult, entitlements, flags, dates)
5. docs/PLAN.md → "Data model", "The Man Profile (member inputs)", "Business model" table, "Engagement and gamification", "Curriculum architecture"
6. docs/QUESTIONS.md Q02, Q03, Q04, Q13, Q14, Q16, Q18, Q24, Q30, Q31
7. docs/reports/part-02-report.md and part-07-report.md

## Scope
In scope:
- `packages/core`: constants, schemas, entitlements, scoring, XP, streaks and dates, flags, ActionResult types
- `packages/db`: repository interfaces, DataError, mock store, seeds, personas, scenarios, mock data source, contract tests
- `apps/web/lib/data-source.ts` and `lib/session.ts` (mock mode only)
- the `/api/dev/reset` and `/api/dev/persona` route handlers (dev and mock only)

Out of scope:
- UI (the DevToolbar UI is Part 09)
- Supabase implementations (Stage D)
- AI calls; mock streaming replies only

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 08.1 Core constants
In `packages/core/src/constants`:
- **pillars.ts**: the six pillars with key, title, one-line description and topics, exactly as in the PLAN.md curriculum table.
- **tracks.ts**: all 34 track definitions from the pillar table (one per topic; the plan said 41, see Q56) (slug, title, pillar, `freePreview` true for the 6 in Q02, `mvp` true for the 3 in Q02).
- **tiers.ts**: free, core, pro and forge, with labels from Q14 and prices from Q03.
- **ranks.ts**: the six ranks with XP thresholds from Q04.
- **trackers.ts**: the nine trackers from PLAN.md and their metrics and units.
- **templates.ts**: the 12 templates from PLAN.md, each with slug, title and pillar.
- **programs.ts**: the 7 programs from Q13 and PLAN.md, each with slug, title, days and tier.
- **site.ts**: name, social link placeholders read from env-backed config, and support email.
- **badges.ts**: about 20 badges including the plan's named ones: 30-Day Discipline, First Approach, 1,000 Pushups, Debt Free.

### 08.2 Domain schemas
In `packages/core/src/schemas`, write Zod 4 schemas plus inferred types for every entity in BUILD_PLAN §7. Use domain naming (camelCase): Profile, ManProfile, PillarScores, DashboardLayout, Mission, Habit, HabitLog, TrackerEntry (discriminated by type, with workout sets in `data`), Goal, Milestone, JournalEntry, VisionItem, PersonalValue, PersonalCode, RoleModel, LifePlan, Routine, TemplateEntry, FocusSession, Pillar, Track, Level, Lesson, Program, ProgramDay, LessonProgress, Enrollment, LibraryItem, CoachThread, CoachMessage, AiMemoryFact, WeeklyReview, DailyBriefing, Badge, UserBadge, XpEvent, Challenge, ChallengeEntry, Post, Comment, Squad, Partnership, Report, Event, Subscription, AiUsage, Notification, NotificationPreferences, Lead, ForgeApplication.

Add input schemas for each mutation, for example `CreateHabitInput` and `UpdateHabitInput`. Use `.strict()` and the length caps from BUILD_PLAN §11 item 4.

### 08.3 Business logic in core
Each module below gets a unit test file and must reach at least 90% coverage.
- `entitlements/features.ts` is the feature × tier matrix from the PLAN.md Business model table (lessons by level, programs, coach limits, trackers, tools, templates, community actions, export, squads, simulator, insights). `entitlements/limits.ts` follows Q24. `can(tier, feature)`, `limitFor(tier, limit)` and `requiredTierFor(feature)` work on top of them.
- `scoring/`:
  - `startingPillarScores(selfAssessment)`
  - `weeklyPillarScore({ previous, rating, activity })`
  - `manScore(scores)`
  - `weakestPillar(scores)`
  All follow the Q31 formula.
- `xp/`: `XP_RULES` per Q04, `xpFor(action, context)` with daily caps, `rankForXp(xp)` and `progressToNextRank(xp)`.
- `dates/` and `streaks/`: `localDay(date, tz)`, `weekStart(date, tz)` (Monday), `currentStreak(activityDays, today, tz)` and `bestStreak(...)`. They follow Q30 and handle DST and time-zone edge cases.
- `flags/registry.ts` lists every feature with `{ key, phase, wired: false }`, and `isEnabled(key, { dataSource, overrides })` follows BUILD_PLAN §9.
- `actions.ts` defines `ActionResult<T>`, `ok()` and `fail(code, message, fieldErrors?)`.
- `ai/crisis-rules.ts` is the **deterministic** keyword and phrase screen, conservative and well tested with positive and negative examples. `ai/crisis-resources.ts` holds the helplines from Q25.

### 08.4 Repository interfaces
In `packages/db/src/repositories`, write one interface per area, as listed in BUILD_PLAN §8 point 2, plus the `DataSource` aggregate and `DataError` with codes `not_found`, `forbidden`, `conflict`, `invalid` and `unavailable`.
- Methods take `userId` explicitly and return domain types.
- Include pagination types (`Page<T>`, `cursor`) for the feed, library and admin lists.
- `CoachRepository.streamReply(userId, threadId, text)` returns `AsyncIterable<CoachStreamEvent>`, where `CoachStreamEvent` is `token`, `next_action`, `crisis`, `limit` or `done`.

### 08.5 Mock store and seeds
- `packages/db/src/mock/store.ts` is a typed in-memory store with `reset()`.
- `mock/seed/*` holds deterministic seeds: a seeded PRNG (mulberry32 with a fixed seed), fixed UUIDs (v5 from names), and dates relative to an injectable "today".
- Seed content:
  - pillars, the 34 tracks and their levels
  - **Foundation lessons for the 3 MVP tracks**: 5 lessons each, real titles and summaries in the brand voice, with the mission, tracker template and reflect prompt filled in. Bodies are Part 20 and Part 45 content.
  - metadata-only lessons for the other free tracks
  - the 7 programs with day outlines for the 7-Day Reset
  - about 40 library items across all six types, including role models and passages for each faith tradition, tagged
  - the badges, 3 challenges, 4 squads, about 30 community posts each labelled `sample: true`, and events

### 08.6 Personas and scenarios
- Personas follow BUILD_PLAN §8 point 4: `new`, `free`, `core`, `pro`, `forge` and `admin`. Each has a full Man Profile, a subscription, habits with logs, tracker entries over 120 days with realistic trends, journal entries, goals, XP, badges, coach threads, a weekly review and notifications. All of it must be consistent; for example, the streak matches the logs.
- Scenarios follow §8 point 5: `default`, `empty`, `error`, `slow` and `limit`.
- `createMockDataSource({ persona, scenario, today })` implements every interface:
  - Mutations update the store.
  - It enforces ownership and throws `forbidden`.
  - The scenario wrappers apply the error, delay or empty behaviour.
  - Mock `streamReply` yields canned replies token by token at about 30 ms intervals, picked by keyword. It includes a crisis path that uses `crisis-rules`, and a limit path.

### 08.7 Wire the data source and session into apps/web
- `lib/data-source.ts` (server-only) has `getDataSource()`, which reads the persona and scenario cookies (`bam_mock_persona`, `bam_mock_scenario`) when `DATA_SOURCE=mock`. It has a production guard: it throws at startup if the source is mock and `VERCEL_ENV=production`.
- `lib/session.ts` has `getSession()`, `requireUser()` (redirects to `/login`), `requireOnboarded()` (redirects to `/onboarding/1`), `requireTier(min)` (returns the tier, or a gating decision) and `requireAdmin()`.
- `app/api/dev/reset/route.ts` and `app/api/dev/persona/route.ts` return 404 unless `DATA_SOURCE=mock` and `NODE_ENV !== "production"`. Add an e2e fixture in `e2e/fixtures/persona.ts` with `test.use({ persona, scenario })`, which sets the cookies and resets the store before each test.

### 08.8 Contract test suite
`packages/db/src/contract/*.contract.ts` is a set of reusable test suites: `runHabitContract(makeDataSource)` and similar, one per repository. Each checks create, read, update and delete, ownership (user A cannot read user B), validation errors and ordering. Run them against the mock source now with `pnpm test:contract`. Stage D runs the same suites against Supabase.

## Acceptance criteria
1. Every entity in BUILD_PLAN §7 has a Zod schema and type in `packages/core`. Every mutation has a strict input schema with the §11 length caps.
2. `packages/core` coverage is at least 90%, and the scoring, XP and streak tests cover the Q04, Q30 and Q31 examples, including DST changes and a non-UTC time zone.
3. `can()` returns exactly what the PLAN.md Business model table says. A table-driven test lists every row.
4. `createMockDataSource` implements every `DataSource` method; the TypeScript compiler proves it. The contract suites pass for all repositories.
5. Seeds are deterministic: two runs with the same "today" give deep-equal stores (test).
6. Persona data is internally consistent: the streak in the profile equals the streak computed from logs, and the Man Score equals `manScore(scores)` (tests).
7. `crisis-rules` flags every positive example and none of the negative examples in its fixture lists, with at least 25 of each.
8. With `DATA_SOURCE=mock` and `VERCEL_ENV=production`, `getDataSource()` throws (test).
9. The `/api/dev/*` routes return 404 in a production build (e2e against `pnpm build && pnpm start`).
10. No `any`. Every exported function has explicit return types.

## Tests to write
- Unit:
  - `entitlements.test.ts` (table-driven from the plan)
  - `scoring.test.ts`
  - `xp.test.ts` (caps and thresholds)
  - `streaks.test.ts` (time zones, DST)
  - `flags.test.ts`
  - `crisis-rules.test.ts`
  - `schemas.test.ts` (valid and invalid samples per schema)
  - `seed.test.ts` (determinism and consistency)
- Contract: every repository against the mock source.
- E2E (`@part08`): the persona fixture switches users; `/api/dev/*` returns 404 in production mode.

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
Write a table in the report with one line for every task (08.1–08.8) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- This part has no screens. Check 3 is: the full suite still passes, and a short script prints a summary of each persona (tier, streak, Man Score, counts), pasted into the report for Gibson to sanity-check.

### Report
Write `docs/reports/part-08-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-08/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 08.1–08.8 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (08.C1, 08.C2 and 08.C3 ticked).
- [ ] `docs/reports/part-08-report.md` is written (08.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 08: Domain types and mock data layer`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 09: App shells and navigation** (`docs/prompts/part-09-app-shells-navigation.md`). It depends on: 07, 08. Do not start it until Gibson says "Continue", "Next part" or "Start Part 9".
