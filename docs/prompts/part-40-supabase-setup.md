# Part 40: Supabase setup

> **Stage:** D Backend and wiring · **Depends on:** 39 · **Checklist:** Part 40 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack and architecture (Supabase: Postgres, Auth, Storage, RLS, Edge Functions; how the parts talk)
> **BUILD_PLAN.md:** §2 (Supabase versions), §3 supabase/ folder, §7.2–7.3 (helpers, RLS patterns), §8 point 10, §10 (db tests, contract), §11 items 1–2

## Goal
Stand up the Supabase foundation with no product tables yet:
- the Supabase CLI and local stack, or a development branch through the Supabase MCP connector if Docker is not available
- typed env handling
- per-request Supabase clients for server components, actions, route handlers and `proxy.ts`
- the migration and type-generation workflow
- the shared SQL helper functions
- the pgTAP test harness
- the contract-test runner pointed at Supabase

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 40": the boxes you will tick
4. docs/BUILD_PLAN.md §2, §3 (supabase/), §7.2, §7.3, §8 point 10, §10, §11 items 1–2
5. docs/PLAN.md → "Tech stack and architecture" ("How the parts talk")
6. docs/QUESTIONS.md Q28 (region), Q32 (roles)
7. Skills: `.claude/skills/supabase` (follow its core principles, including fetching the Supabase changelog first) and `.claude/skills/supabase-postgres-best-practices`
8. docs/reports/stage-c-signoff.md

## Scope
In scope:
- `supabase/config.toml`, the first migration (extensions, enums, helper functions, `set_updated_at`)
- `packages/db/src/supabase/clients.ts`, `apps/web/lib/env.ts` and `apps/web/lib/supabase/*`
- the scripts `db:start`, `db:stop`, `db:reset`, `db:test`, `db:types`, `db:diff` and `test:contract:supabase`
- the CI job for database tests

Out of scope: product tables (Parts 41 to 43), auth flows (Part 44) and swapping any screen to Supabase.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 40.1 Choose the environment
- Check `docker info`. If Docker works, install the Supabase CLI 3.7.x as a dev dependency and run `supabase init`.
- If it does not, use the Supabase MCP connector to create a **development branch** or a dedicated dev project (ask Gibson before creating anything billable), and point the scripts at it with `SUPABASE_DB_URL`.
- Record the choice in docs/PROGRESS.md and the report.

### 40.2 Configuration
`supabase/config.toml`:
- auth site URL and redirect URLs (localhost:3000 and 3100)
- email confirmations on
- a minimum password length of 10
- Google provider placeholders read from env
- `[db]` major version 17
- pgvector and citext extensions enabled in the first migration

### 40.3 First migration
`supabase/migrations/<ts>_foundation.sql` creates:
- the extensions `pgcrypto`, `citext` and `vector`
- every enum from BUILD_PLAN §7.1
- `set_updated_at()`, `is_admin()`, `is_moderator()`, `has_tier(tier)` and `check_rate_limit()` (this needs the `rate_limits` table, so create it here)

All functions follow the Supabase skill security rules: `security definer` only where needed, `set search_path = ''`, `revoke execute ... from public, anon, authenticated` where they are server-only, and roles read from `app_metadata` only. `current_tier()` comes in Part 41 with the subscriptions table.

### 40.4 Typed env
`apps/web/lib/env.ts` uses Zod and has two exports: `serverEnv`, which imports `server-only`, and `publicEnv` (`NEXT_PUBLIC_*` only). The variables are:
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (the service role key)
- `DATA_SOURCE` and `LAUNCH_MODE`

Startup fails with a readable message if any required variable is missing for the chosen `DATA_SOURCE`. Update `.env.example`.

### 40.5 Supabase clients
`packages/db/src/supabase/clients.ts` has factory functions that take cookie adapters. `apps/web/lib/supabase/server.ts` exposes `createServerClient()` (using the RSC and actions cookies API through `@supabase/ssr`), `createRouteClient()` and `createAdminClient()`, which is server-only, uses the secret key, and carries a lint rule note: "only in webhooks, cron and admin".

Create `apps/web/proxy.ts` (check the Next.js 16.5 docs for the `proxy.ts` convention). It refreshes the session cookie on every request. Use `supabase.auth.getClaims()` (or the current recommended call from the Supabase docs) for verification, never `getSession()` on the server.

### 40.6 Scripts
- `db:types` generates `packages/db/src/types/database.types.ts`. Run it after every migration; CI checks that the committed types are not stale.
- `db:test` runs `supabase test db`.
- `db:diff` runs the migra diff to catch drift.

### 40.7 pgTAP harness
`supabase/tests/00_helpers.test.sql` tests the helper functions. Add a reusable test helper that creates test users and sets `request.jwt.claims`, so each RLS test can act as user A, user B, anon, admin or moderator. Document it in a README in `supabase/tests`.

### 40.8 Contract runner and CI
- `test:contract:supabase` runs the Part 08 contract suites against a Supabase data source factory. No repositories are implemented yet, so only the harness exists. The runner skips nothing: it runs zero suites until Part 46 registers the first ones, and it prints that count.
- The CI job uses the Supabase CLI `start` → `db reset` → `db test` → type freshness check.

## Acceptance criteria
1. `pnpm db:reset` applies the foundation migration cleanly on an empty database.
2. `pnpm db:test` passes the helper-function tests: `is_admin()` is true only with the `app_metadata` role (not `user_metadata`), and `has_tier()` enum ordering is correct.
3. Server-only functions cannot be executed by `anon` or `authenticated` (pgTAP `throws_ok`).
4. `pnpm db:types` output is committed, and CI fails if it is stale.
5. With `DATA_SOURCE=supabase` and a missing key, the app fails to start with a message naming the variable.
6. `proxy.ts` refreshes sessions and uses claims verification. A lint rule or code search shows no `getSession()` calls on the server.
7. Supabase advisors (`get_advisors` for security and performance, through MCP or the CLI) show no warnings for the foundation migration.
8. The whole existing test suite still passes in mock mode.

## Tests to write
- pgTAP: `00_helpers.test.sql`.
- Unit: the env schema (each required variable missing, per data source).
- CI: the database job.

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
Write a table in the report with one line for every task (40.1–40.8) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 1 adds `pnpm db:test` and the type freshness check.
- Check 3: there are no screens. Run the mock-mode journey suite to prove nothing regressed. Paste the advisors output into the report.

### Report
Write `docs/reports/part-40-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-40/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 40.1–40.8 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (40.C1, 40.C2 and 40.C3 ticked).
- [ ] `docs/reports/part-40-report.md` is written (40.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 40: Supabase setup`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 41: Schema: members, billing and AI** (`docs/prompts/part-41-schema-members-billing-ai.md`). It depends on: 40. Do not start it until Gibson says "Continue", "Next part" or "Start Part 41".
