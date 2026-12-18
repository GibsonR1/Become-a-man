# Part 41: Schema: members, billing and AI

> **Stage:** D Backend and wiring · **Depends on:** 40 · **Checklist:** Part 41 in `docs/CHECKLIST.md`
> **PLAN.md:** Data model (Members, Billing, AI rows; RLS on every member-owned table); Guardrails (members see and delete AI memory)
> **BUILD_PLAN.md:** §7.4 rows profiles … ai_usage, coach_threads, coach_messages, ai_memory, weekly_reviews, daily_briefings, crisis_events, notifications, notification_preferences, dashboard_layouts; §7.2 current_tier, award_xp (stub table dependency), increment_ai_usage

## Goal
Create the member, billing and AI tables with exact columns, constraints, indexes and RLS from BUILD_PLAN §7. Include the sign-up trigger that creates a profile and its defaults. Every policy is proven by pgTAP tests for own vs other vs anon vs admin.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 41": the boxes you will tick
4. docs/BUILD_PLAN.md §7.1–7.4 (the rows listed above), §11 items 2–3, 9
5. docs/PLAN.md → "Data model" (Members, Billing and AI rows)
6. Skills: `.claude/skills/supabase` (security checklist), `.claude/skills/supabase-postgres-best-practices`
7. docs/reports/part-40-report.md

## Scope
In scope, as migrations with RLS and tests:
- `profiles` and the `public_profiles` view
- `man_profile`, `pillar_scores`, `dashboard_layouts`, `notification_preferences`, `notifications`
- `subscriptions`, `stripe_events`, `ai_usage`
- `coach_threads`, `coach_messages`, `ai_memory`, `weekly_reviews`, `daily_briefings`, `crisis_events`
- the `current_tier()` and `increment_ai_usage()` functions
- the `on_auth_user_created` trigger

Out of scope: the other tables (Parts 42 and 43) and app wiring (Part 46 onward).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 41.1 Members migration
- Create `profiles` with the column privileges: revoke update on `xp`, `rank_key` and `referral_code` from authenticated.
- `public_profiles` view with `security_invoker = true`.
- `man_profile` with check constraints (the self_assessment JSON shape validated by a CHECK using `jsonb_typeof` and value ranges, and `minutes_per_day` in (10, 20, 45, 60)).
- `pillar_scores` with its unique key, `dashboard_layouts` and `notification_preferences`.
- `notifications` with an index on `(user_id, read_at)`.
- `set_updated_at` triggers.

### 41.2 Sign-up trigger
`handle_new_user()` is `security definer` with `search_path=''`. It inserts the profile (using the display name from metadata **only as display data**, never for authorisation), default notification preferences, a default dashboard layout and a free subscription row with source `manual` and status `active`. The referral code is a random 8-character string, unique with retry.

### 41.3 Billing migration
- `subscriptions`: unique `user_id`, unique `provider_subscription_id`, and the OWN-READ, SERVER-WRITE policy.
- `stripe_events`: SERVER-ONLY.
- `ai_usage`: OWN-READ, SERVER-WRITE.
- `current_tier()` (security definer, stable) and `increment_ai_usage()`, executable by `service_role` only.

### 41.4 AI migration
- `coach_threads`: OWN.
- `coach_messages`: OWN select and delete, insert server-only, cascade from the thread.
- `ai_memory`: OWN select and delete.
- `weekly_reviews`: OWN select, and update only for `accepted_at`, enforced with a column-level grant plus a policy.
- `daily_briefings`: OWN-READ.
- `crisis_events`: SERVER-ONLY.

### 41.5 Indexes and advisors
Add an index on every foreign key and `user_id`. Run the advisors and fix every warning.

### 41.6 pgTAP tests
`supabase/tests/10_members.test.sql`, `11_billing.test.sql` and `12_ai.test.sql`. For **every** table, test:
- user A can do what the policy allows on their own rows
- user A cannot select, update or delete user B's rows (0 rows or an error)
- anon gets nothing
- column restrictions hold (A cannot update their own `xp`)
- the trigger creates the default rows
- server-only functions are denied to authenticated users

Also test the `UPDATE` with-check: A cannot move a row to B.

### 41.7 Types
Run `pnpm db:types` and commit the result. Add mappers in `packages/db/src/supabase/mappers.ts` for these tables to the core domain types, with unit tests: a row parses into a domain object, and invalid rows throw.

## Acceptance criteria
1. Every table listed has RLS enabled. A pgTAP test queries `pg_class.relrowsecurity` for every public table and fails if any table lacks it (this test is kept for all later parts).
2. The pgTAP tests cover own, other, anon and admin for every table, and all pass.
3. A new auth user automatically gets a profile, notification preferences, a dashboard layout and a free subscription (pgTAP).
4. Authenticated users cannot update `profiles.xp` or `rank_key`, or insert into `subscriptions`, `coach_messages`, `ai_memory` or `xp_events`.
5. `current_tier()` returns `free` with no active subscription, and the right tier for trialing, active and past-due rows.
6. Supabase advisors show zero security and performance warnings.
7. The generated types are committed and fresh. The mappers have tests.

## Tests to write
- pgTAP: `10_members`, `11_billing` and `12_ai`, plus `99_rls_enabled` (the every-table check).
- Unit: the mappers.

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
Write a table in the report with one line for every task (41.1–41.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 1 includes `pnpm db:test` and the types check.
- Check 2: a table in the report listing each table, each policy, and the test name that proves it.

### Report
Write `docs/reports/part-41-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-41/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 41.1–41.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (41.C1, 41.C2 and 41.C3 ticked).
- [ ] `docs/reports/part-41-report.md` is written (41.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 41: Schema: members, billing and AI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 42: Schema: content, progress, tracking, tools, library and gamification** (`docs/prompts/part-42-schema-content-progress-tracking-tools.md`). It depends on: 41. Do not start it until Gibson says "Continue", "Next part" or "Start Part 42".
