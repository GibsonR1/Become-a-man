# Part 08b report: Repositories and mock data layer

Date: 2026-12-21 · Stage C Front end on mock data · Result: **done, all three checks pass**

This is the second half of Part 08 (tasks 08.4–08.8). Part 08a built the core domain (`docs/reports/part-08a-report.md`).

## Summary

| Task | What was built |
| --- | --- |
| 08.4 Repository interfaces | `packages/db/src/repositories`: 25 interfaces, one per area in BUILD_PLAN §8 point 2, and the `DataSource` aggregate. Every method is async, takes `userId` explicitly and returns core domain types. `DataError` has the codes `not_found`, `forbidden`, `conflict`, `invalid` and `unavailable`. `Page<T>` and cursors cover the feed, library, journal, XP history and admin lists. `CoachRepository.streamReply` returns `AsyncIterable<CoachStreamEvent>` (`token`, `next_action`, `crisis`, `limit`, `done`). |
| 08.5 Mock store and seeds | `mock/store.ts` is a typed table-per-array store. Seeds are deterministic: a mulberry32 PRNG, stable UUID v5 ids from names, and dates relative to an injectable "today". Content: 6 pillars, 34 tracks with 3 levels each, 15 MVP Foundation lessons with every part filled in (mission, tracker template, reflect prompt) in the brand voice, 9 metadata-only lessons for the other free tracks, 7 programs with the 7-Day Reset day outline, 41 library items across all six types (including a passage for each faith tradition, from public-domain translations, with sources), 21 badges, 3 challenges, 4 squads, 30 community posts (all `sample: true`), events, and Forge applications and reports for the admin views. |
| 08.6 Personas and scenarios | Personas `new`, `free`, `core`, `pro`, `forge` and `admin` (BUILD_PLAN §8 point 4). Each has a full Man Profile, subscription, habits with logs, up to 120 days of trending tracker data, journal, goals with milestones, missions, lesson progress, programs, weekly pillar scores and reviews, XP events, earned badges, a coach thread, AI memory, a briefing and notifications. The streak, Man Score, XP and rank are built from that data, not typed in. Scenarios: `default`, `empty` (no member data; content stays), `error` (every call rejects with `unavailable`, including the coach stream), `slow` (1,500 ms) and `limit` (AI usage at the tier limit). `createMockDataSource({ persona, scenario, store, today })` implements every method: it validates input with the core schemas, enforces ownership (`forbidden`) and tier rules (Free habit limit, posting, challenges), and streams canned coach replies about 30 ms per token. The coach has a crisis path (core `screenForCrisis` → helplines, no coaching) and a limit path. |
| 08.7 Web wiring | `lib/data-source-config.ts` (pure): `resolveDataSourceKind` refuses `DATA_SOURCE=mock` when `VERCEL_ENV=production`, and `instrumentation.ts` runs it at server start. `lib/data-source.ts` (`server-only`): `getDataSource()` reads `bam_mock_persona`, `bam_mock_scenario` and `bam_mock_session`. `lib/session.ts`: `getSession`, `requireUser` (→ `/login`), `requireOnboarded` (→ `/onboarding/1`), `requireTier(min)` (a decision, never a throw), and `requireAdmin` (404 for non-admins). `/api/dev/reset` and `/api/dev/persona` return 404 unless the data is mock and the build isn't production. The e2e fixture `e2e/fixtures/persona.ts` provides `test.use({ persona, scenario })`. The a11y sweep now runs member and admin routes as personas, ready for Part 09. |
| 08.8 Contract suites | `packages/db/src/contract/*.contract.ts`: reusable suites for every repository area. Each covers create, read, update and delete; ownership (member A can't read or change member B's data); validation; and ordering. Run with `pnpm test:contract`, a new Vitest project that is also part of `pnpm test`. Stage D runs the same suites against Supabase. |

`pnpm --filter @bam/db personas [YYYY-MM-DD]` prints the persona summary below.

### Decisions

1. **One store per mock session.** BUILD_PLAN §8 describes a single module-level store reset by `/api/dev/reset`. But the e2e suite runs against a production build, where the dev routes must 404 (acceptance criterion 9), so tests couldn't reset the store. Each browser or test now carries a `bam_mock_session` cookie with its own lazily seeded store (at most 50, kept on `globalThis` so they survive hot reloads). The e2e fixture gives every test a fresh session, which resets the store without the dev route. The `empty` and `limit` scenarios get their own copy, so switching scenario never destroys data.
2. **Every repository method is truly async.** All methods go through one proxy, so a validation or ownership error is always a rejected promise. The contract suite caught synchronous throws, which would break `.then` callers. The same proxy applies the `error` and `slow` scenarios.
3. **Repositories validate their own input** with the core schemas (`invalid` with field messages), on top of the server actions' own checks. The Supabase implementations will do the same.
4. **Admin reads never include private content.** `AdminRepository.members` returns profile and subscription summaries only, never journal, coach or AI memory content. A contract test checks the shape.
5. **The Supabase data source is not built yet.** `getDataSource()` throws a clear error naming Stage D if `DATA_SOURCE=supabase`. This is not a silent stub: Part 40 builds the real source.
6. **The e2e persona check is at the fixture level for now.** No member page exists yet, so the e2e tests prove the fixture sets the persona, scenario and a fresh session. The server-side switch is proven by `lib/session.test.ts`, which reads the cookies and gets each persona's session. Part 09 adds a visible e2e check in the app shell (noted on 09.x).
7. **Shared ESLint config:** `no-unused-vars` now ignores rest siblings (`const { body, ...summary } = item`), the standard way to drop a key.

### Bugs found and fixed during the checks

- **Synchronous throws** from repository methods (found by the contract suite). Fixed with decision 2.
- **Future timestamps in seeds:** "today" entries were stamped at 21:00, which is later than the store's "now", so new journal entries sorted below them (found by the journal contract). Seed timestamps are now capped at the store's clock.
- **A test that miscounted the table's divider row as a persona:** fixed in the test, not the code.

## Persona summary (for Gibson to sanity-check)

`pnpm --filter @bam/db personas 2026-12-20`:

| Persona | Name | Tier | Role | Day | Streak | Logged today | Man Score | XP | Rank | Habits | Tracker entries | Journal | Lessons done | Badges |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| new | Sam | free | member | 1 | 0 | no | – | 0 | recruit | 0 | 0 | 0 | 0 | 0 |
| free | Marcus | free | member | 3 | 2 | no | 45 | 75 | recruit | 2 | 15 | 1 | 1 | 1 |
| core | James | core | member | 40 | 12 | yes | 62 | 1600 | warrior | 4 | 187 | 12 | 8 | 3 |
| pro | Daniel | pro | member | 120 | 45 | yes | 75 | 4690 | builder | 5 | 581 | 38 | 15 | 4 |
| forge | Thomas | forge | member | 90 | 21 | no | 70 | 2620 | warrior | 3 | 435 | 23 | 12 | 3 |
| admin | Gibson | pro | admin | 120 | 60 | yes | 80 | 3830 | warrior | 3 | 559 | 37 | 15 | 4 |

Free (Marcus) and Forge (Thomas) haven't logged today, so their streaks show as at risk. Sample community authors (six "Sample" members) are not personas.

## Check 1: Automated (final run)

`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify`: typecheck, lint, format, test, build, e2e (including a11y) and audit:code all PASS.

- **Tests:** 916/916 in 112 files: db 98 (seed, scenarios, registry, summary), contract 47 (`pnpm test:contract`), web 31 (including the data-source guard and session helpers), core 431, ui 301, scripts 8.
- **e2e:** 45/45, including 4 new `@part08` tests: dev routes 404 in a production build, two fixture tests (persona, scenario and fresh session), and signed out by default. The a11y sweep now runs through the persona fixture.
- **Audit:** 376 files scanned with 0 problems; knip clean (after making two seed helpers module-private and dropping an unused type re-export).

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 08.4 Repository interfaces | PASS | `packages/db/src/repositories/*.ts`, `DataSource` in `repositories/index.ts`, `errors.ts`, `types.ts` |
| 08.5 Mock store and seeds | PASS | `mock/store.ts`, `mock/ids.ts`, `mock/seed/*`; `seed.test.ts` (every row matches its schema; content counts) |
| 08.6 Personas and scenarios | PASS | `mock/seed/personas.ts`, `mock/data-source.ts`; `seed.test.ts` (per-persona consistency), `data-source.test.ts` (all five scenarios, stream timing, limits) |
| 08.7 Web wiring | PASS | `apps/web/lib/{data-source,data-source-config,session,mock-cookies}.ts`, `instrumentation.ts`, `app/api/dev/*`, `e2e/fixtures/persona.ts`, sweep with personas; `session.test.ts`, `data-source-config.test.ts` |
| 08.8 Contract suites | PASS | `packages/db/src/contract/*`; `pnpm test:contract` 47/47 |
| AC4 every DataSource method implemented (compiler) and all contracts pass | PASS | `createMockDataSource` returns `DataSource` with no casts on the repositories; contracts 47/47 |
| AC5 deterministic seeds | PASS | `seed.test.ts` "is deterministic: the same today gives deep-equal stores" (and a different today differs) |
| AC6 persona consistency (streak from logs, Man Score = manScore) | PASS | `seed.test.ts`: the streak test computes `streakSummary` from logs and missions; Man Score, XP and rank tests for all six personas |
| AC8 mock + VERCEL_ENV=production throws | PASS | `data-source-config.test.ts`, `session.test.ts` "refuses mock data in production"; `instrumentation.ts` at startup |
| AC9 dev routes 404 in a production build | PASS | e2e "dev routes return 404 in a production build" (`next start`) |
| AC10 (08b files) no `any`, explicit return types on exported functions | PASS | lint; repository factories and web helpers declare return types |

**Search of changed files:** no `TODO`, `FIXME`, `XXX`, lorem, `any`, `@ts-ignore`, `console.log`, `.only` or `.skip`. Two deliberate casts are documented in place: `unchecked()` for invalid-input tests, and the proxy wrapper. knip: clean.

## Check 3: Experience audit

There are no screens in 08b. The persona summary above is the review output asked for, and the full regression suite passes (every e2e test and the a11y sweep in both themes).

## Known limits and follow-ups (in docs/CHECKLIST.md)

- **Part 09:** a visible e2e check that switching persona changes the signed-in member (noted on 09.x). The DevToolbar uses `/api/dev/persona` and `/api/dev/reset`.
- **Part 40 and later:** the Supabase data source implements the same interfaces and must pass the same contract suites.
- **Q57** (AI feature tiers) is still open for Gibson.
