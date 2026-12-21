# Part 08a report: Core domain types and business logic

Date: 2026-12-20 · Stage C Front end on mock data · Result: **done, all three checks pass**

Part 08 was split into 08a (tasks 08.1–08.3, this report) and 08b (tasks 08.4–08.8: repositories, mock data source, personas, contract tests and web wiring), as CLAUDE.md allows for a part too big for one session. The split is recorded in `docs/CHECKLIST.md`.

## Summary

All of it is in `packages/core`, pure TypeScript with no framework imports, and exported from `@bam/core`.

| Task | What was built |
| --- | --- |
| 08.1 Constants | `PILLARS` (the six pillars with descriptions and topics); `TRACKS` (34, one per topic, with the six Q02 free previews and the three MVP tracks); tiers with Q14 labels, Q03 prices, the Forge price range, and `hasTier`/`tierRank`; ranks with Q04 thresholds; the nine PLAN.md trackers with metrics and units; the 12 templates; the 7 programs (Q13); `siteConfig(env)` (Q07: social links and support email from public env, left out when unset or invalid); and 21 badges including the plan's four named ones, each with a typed earning rule. |
| 08.2 Schemas | Zod 4.6.7 schemas and inferred types for every BUILD_PLAN §7 entity (50 entity schemas, plus 3 shared parts: habit schedule, workout set and lesson tracker template), plus strict input schemas for every member mutation (36 inputs). The §11 length caps are in `TEXT_LIMITS` (post 2,000, comment 1,000, journal 10,000, coach message 4,000). Schemas use domain camelCase and discriminated unions where shapes differ (habit schedules, tracker entries with workout sets, vision items, lesson tracker templates). |
| 08.3 Business logic | `actions.ts` (`ActionResult`, `ok`, `fail`, `fieldErrorsFrom`); entitlements (the feature × tier matrix, Q24/Q47/Q49 limits, `can`, `limitFor`, `requiredTierFor`, `tiersWith`, `canOpenLesson`); scoring (Q31: `startingPillarScores`, `weeklyPillarScore`, `manScore`, `weakestPillar`, `activityScore` with the Spirit/faith rule); XP (Q04: `XP_RULES`, `xpFor` with daily caps, `rankForXp`, `progressToNextRank`); dates and streaks (Q30: `localDay`, `weekStart` on Monday, `addDays`, `daysBetween`, `dayRange`, `currentStreak`, `bestStreak`, `streakSummary` with at-risk); the flag registry (33 features with phase and `wired`, and `isEnabled`); `ai/crisis-rules.ts` (a deterministic, conservative screen); and `ai/crisis-resources.ts` (Q25 helplines, member's country first). |

The styleguide's crisis panel now reads its helplines from `@bam/core` instead of a local sample, as Part 07 planned.

### Decisions

1. **34 tracks, not 41 (Q56, decided).** The PLAN.md pillar table has 34 topics. The planning docs miscounted, so the Part 08 and Part 11 prompts and the coverage table were corrected.
2. **AI features the pricing table doesn't place (Q57, open).** Free: plan generator, daily briefing, Ask the Library (each counts against the message limit). Core: weekly review and Manipulation Detector. Pro: Simulator and Journal Insights (from the table).
3. **Crisis screen errs on the side of showing help.** Negation ("I'm not suicidal") still shows helplines: a false alarm costs little, and a miss is far worse. Part 52 adds the model-based check on top. Matches record rule ids only, never the text.
4. **Days are ISO strings** in the member's time zone, so DST never changes how many days there are. A streak that reached yesterday is "at risk" until he logs today (Q30, no freezes).
5. **Weekly score with nothing planned** uses last week's score for the activity part, so a quiet pillar holds steady instead of dropping to the rating alone.
6. **Logic lives in named files** (`man-score.ts`, `xp.ts`, `days.ts`, `streaks.ts`, `can.ts`), with `index.ts` files as pure re-exports. The coverage config ignores `index.ts` as barrels, so logic in them would not have been measured; this keeps the 90% gate honest.
7. **New public env names** for site links, in `.env.example` with no values: `NEXT_PUBLIC_SUPPORT_EMAIL` and `NEXT_PUBLIC_SOCIAL_*`.

### Bugs found and fixed during the checks

- **Unmeasured logic:** logic first sat in `index.ts` files, which coverage excludes. Moved into named files (see decision 6).
- **`URL` isn't available in core:** core has no DOM or Node types, by design. Site links are checked with a plain web-address pattern instead.
- **Over-narrow flag literals:** `wired: false` literals made `isEnabled` look like dead code to the type checker. The registry is now typed with `wired: boolean`.

## Check 1: Automated (final run)

`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify`: typecheck, lint, format, test, build, e2e (including a11y) and audit:code all PASS.

- **Tests:** 758/758. Core went from 26 to 431 tests; ui 301, web 17, db 1, scripts 8.
- **Core coverage:** 100% lines (gate: 90%). Only a few defensive branches are uncovered: unknown flag keys, the date formatter cache, and the crisis rules' empty-match path.
- **e2e:** 41/41 and a11y 8/8 (no UI change apart from the styleguide's helpline source).
- **Audit:** 0 problems; knip clean.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 08.1 Core constants | PASS | `constants/*.ts`; `constants/constants.test.ts` (34 tracks, Q02 flags, 7 programs, 12 templates, 9 trackers, badges, Q03/Q04 values, site config, crisis order) |
| 08.2 Domain schemas | PASS | `schemas/*.ts`; `schemas.test.ts`: 86 cases × (valid, invalid, strict) |
| 08.3 Business logic | PASS | `entitlements`, `scoring`, `xp`, `dates`, `streaks`, `flags`, `actions`, `ai` with a test file each |
| AC1 every §7 entity has a schema and type; every mutation a strict input with §11 caps | PASS | `schemas/index.ts`; strict test on every case; `TEXT_LIMITS` test |
| AC2 core coverage ≥ 90%; Q04, Q30, Q31 examples incl. DST and a non-UTC zone | PASS | 100% lines; `streaks.test.ts` (New York spring forward, London fall back, Auckland, Los Angeles); `scoring.test.ts`; `xp.test.ts` |
| AC3 `can()` matches the Business model table; table-driven test lists every row | PASS | `entitlements.test.ts`: 32 rows × 4 tiers, plus a test that every feature is listed exactly once |
| AC7 crisis rules: ≥ 25 positives all flagged, ≥ 25 negatives none | PASS | `crisis-rules.test.ts`: 30 positive, 28 negative |
| AC10 no `any`; explicit return types on exported functions | PASS | lint (no-explicit-any); every exported function in core declares its return type |
| AC4, AC5, AC6, AC8, AC9 | 08b | repositories, seeds, personas, data-source guard and dev routes are Part 08b |

**Search of changed files:** no `TODO`, `FIXME`, `XXX`, lorem, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` or `.skip`. knip: clean.

## Check 3: Experience audit

There are no screens in 08a. The full regression suite passes (41 e2e, axe on every route in both themes), and the styleguide's crisis panel shows the same four helplines, now from `@bam/core`.

## Known limits and follow-ups

- **Q57** is open for Gibson: the tiers for the AI features the pricing table doesn't place.
- **Part 08b:** repositories, the mock data source and contract tests (tasks 08.4–08.8).
- **Part 62.4:** verify every helpline number, then set `CRISIS_RESOURCES_VERIFIED_ON` (already a task).
