# Part 42: Schema: content, progress, tracking, tools, library and gamification

> **Stage:** D Backend and wiring · **Depends on:** 41 · **Checklist:** Part 42 in `docs/CHECKLIST.md`
> **PLAN.md:** Data model (Curriculum, Progress, Tracking, Goals and tools, Library, Gamification rows; tracker design tip)
> **BUILD_PLAN.md:** §7.4 rows pillars … xp_events, challenges, challenge_entries; §7.2 award_xp, match_library; Storage buckets

## Goal
Create the curriculum, progress, tracking, goals and tools, library (with pgvector and full-text search), and gamification tables, plus the Storage buckets. Include the `award_xp` and `match_library` functions. Every policy is tested.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 42": the boxes you will tick
4. docs/BUILD_PLAN.md §7.2 (award_xp, match_library), §7.4 (the rows listed above), Storage buckets paragraph
5. docs/PLAN.md → "Data model", tracker design tip
6. docs/QUESTIONS.md Q20 (personal_values), Q22 (embeddings, 384 dimensions)
7. Skills: Supabase and Postgres best practices
8. docs/reports/part-41-report.md

## Scope
In scope, as migrations with RLS and tests:
- `pillars`, `tracks`, `levels`, `lessons`, `programs`, `program_days`
- `lesson_progress`, `program_enrollments`, `missions`
- `habits`, `habit_logs`, `tracker_entries`
- `goals`, `goal_milestones`, `journal_entries`, `vision_items`, `personal_values`, `personal_code`, `role_models`, `life_plans`, `routines`, `template_entries`, `focus_sessions`
- `library_items`, `library_embeddings`
- `badges`, `user_badges`, `xp_events`, `challenges`, `challenge_entries`
- the Storage buckets `avatars`, `vision` and `content` with their policies (`post-media` comes in Part 43)
- `award_xp()` and `match_library()`
- `supabase/seed.sql` for the public reference data: pillars, badges and challenges

Out of scope: community and growth tables (Part 43), and syncing content data (Part 45).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 42.1 Curriculum migration
PUBLIC-READ on published rows, with admin writes. `programs` has two visibility rules: the published catalogue, and OWN on `owner_user_id` for generated plans. `program_days` visibility follows its program through an `exists` subquery with an index.

### 42.2 Progress and tracking migration
- OWN everywhere.
- `habit_logs` has a `with check` that the habit belongs to the user: `exists (select 1 from habits h where h.id = habit_id and h.user_id = (select auth.uid()))`.
- `missions` indexed by `(user_id, date)`. `tracker_entries` indexed by `(user_id, type, date)`.

### 42.3 Tools migration
- OWN for all the tools tables.
- `role_models` presets (`user_id` null) are readable by authenticated users and writable by admins.
- Unique constraints per BUILD_PLAN.

### 42.4 Library migration
- `library_items`: PUBLIC-READ metadata. The `body` column is revoked from anon and authenticated, so the body is served through the server after a tier check, or through `match_library`.
- `library_embeddings`: `vector(384)` with an HNSW index (cosine) and a generated `fts tsvector` with a GIN index. SERVER-ONLY.
- `match_library()` does a hybrid search: reciprocal rank fusion of vector and full-text results, filtered by `has_tier(item.tier_required)` for the caller, and returns ids, titles, chunks and scores.

### 42.5 Gamification migration
- `badges`: PUBLIC-READ.
- `user_badges` and `xp_events`: OWN-READ, SERVER-WRITE.
- `award_xp()` is security definer and service_role only. It inserts an `xp_events` row, updates `profiles.xp` and `rank_key` using the rank thresholds (passed in from a `ranks` reference table seeded from the Q04 values), and returns `{xp, rank_key, rank_up boolean}`.
- `challenges`: PUBLIC-READ.
- `challenge_entries`: insert and update OWN with `has_tier(challenge.tier_required)`; select for participants of the same challenge.

### 42.6 Storage
- `avatars`: public read, write to own folder only (`(storage.foldername(name))[1] = (select auth.uid())::text`).
- `vision`: private, own folder only.
- `content`: public read, admin write.

Test every bucket policy.

### 42.7 Seed and pgTAP tests
- `seed.sql` inserts the six pillars, the ranks reference table, the badges from `content/badges.json` (generated through a small script so there is one source) and 3 challenges.
- `supabase/tests/20_curriculum.test.sql` through `25_storage.test.sql` follow the Part 41 pattern for every table and bucket, plus `award_xp` (rank-up crossing a threshold, denied to authenticated) and `match_library` (tier filtering: a free caller never gets core items).

### 42.8 Types and mappers
Regenerate the types and add the mappers with tests.

## Acceptance criteria
1. Every table listed exists with the BUILD_PLAN columns. The `99_rls_enabled` test passes.
2. pgTAP proves own, other, anon and admin for every table, the `habit_logs` ownership check, preset role models being read-only, and the library body being unreadable by anon and authenticated.
3. `award_xp` crosses a rank threshold and returns `rank_up = true`. Authenticated users cannot call it.
4. `match_library` returns only items the caller's tier allows (a test with free and core users).
5. The Storage policies prevent writing into another user's folder (a pgTAP test on `storage.objects`).
6. `seed.sql` loads cleanly with `db:reset`. Pillar keys match `@bam/core` constants (a unit test compares them).
7. The advisors are clean. The types are fresh. The mappers are tested.

## Tests to write
- pgTAP: `20_curriculum`, `21_progress`, `22_tracking`, `23_tools`, `24_library_gamification` and `25_storage`.
- Unit: the mappers, and the seed constants matching core.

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
Write a table in the report with one line for every task (42.1–42.8) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 2: the policy-to-test table, as in Part 41.

### Report
Write `docs/reports/part-42-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-42/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 42.1–42.8 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (42.C1, 42.C2 and 42.C3 ticked).
- [ ] `docs/reports/part-42-report.md` is written (42.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 42: Schema: content, progress, tracking, tools, library and gamification`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 43: Schema: community, growth and operations** (`docs/prompts/part-43-schema-community-growth-ops.md`). It depends on: 42. Do not start it until Gibson says "Continue", "Next part" or "Start Part 43".
