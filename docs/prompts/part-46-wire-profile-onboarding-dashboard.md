# Part 46: Wire profile, onboarding, dashboard and missions

> **Stage:** D Backend and wiring · **Depends on:** 44, 45 · **Checklist:** Part 46 in `docs/CHECKLIST.md`
> **PLAN.md:** Personalization (Man Profile engine); Core features (dashboard); Key flows (sign-up to dashboard)
> **BUILD_PLAN.md:** §8 point 10 (swap), §9 (actions), §7 profiles, man_profile, pillar_scores, dashboard_layouts, missions

## Goal
Swap the first set of screens to real data:
- the profile, Man Profile and onboarding save
- pillar scores
- the dashboard layout
- missions (Today), the check-in and the account settings

Supabase repositories implement the same interfaces, the contract suites pass against both sources, and the flag registry marks these features `wired`.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 46": the boxes you will tick
4. docs/BUILD_PLAN.md §8 point 10, §9, §7 (the tables above)
5. docs/reports/part-16-report.md, part-17-report.md, part-18-report.md, part-35-report.md, part-44-report.md
6. Skill: `.claude/skills/react-best-practices` (server data loading)

## Scope
In scope:
- the Supabase repositories for profiles, manProfile, scores, dashboard, missions, journal (check-in only) and notificationPreferences
- `getDataSource()` returning the Supabase source with a per-request client
- `wired: true` flags for onboarding, dashboard, check-in and profile
- the e2e journeys in Supabase mode

Out of scope: trackers (Part 47) and learning (Part 48).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 46.1 Supabase repositories
Implement them in `packages/db/src/supabase/repositories/`. Each method uses the request-scoped client so RLS applies. Use the service role only where BUILD_PLAN marks SERVER-WRITE (pillar scores), through a narrow server function in `apps/web/lib/server-writes.ts` that validates the user ID from the session first.

### 46.2 Wire the data source
`getDataSource()` in Supabase mode builds a `SupabaseDataSource` whose not-yet-wired repositories throw `DataError('unavailable')` with a clear message. Unwired features are hidden by flags, so users never see that error.

### 46.3 Onboarding and dashboard on real data
- `completeOnboarding` writes man_profile, pillar_scores, starter habits (this uses the habit repository: implement HabitRepository's create only here, the rest in Part 47), missions and the layout in a sensible order. If a step fails, the action returns an error and the flow is safe to retry (it is idempotent by checking for existing rows).
- Dashboard queries become parallel Supabase calls. Check for N+1 queries and avoid them by using joins or `in` filters.

### 46.4 Flags and contract
Set `wired: true` for onboarding, dashboard, check-in, profile and settings-account. Register the contract suites for these repositories in `test:contract:supabase`.

### 46.5 Journeys on Supabase
Run the sign-up and daily-loop journeys in Supabase mode. The daily loop runs as far as missions and check-in. Habits are covered in Part 47, so for now the journey uses missions only; note the subset.

## Acceptance criteria
1. The contract suites for every repository wired here pass against both mock and Supabase.
2. In Supabase mode a new user can sign up, onboard, see the dashboard with their real starter missions, complete a mission, check in, edit their Man Profile and change their time zone (e2e).
3. RLS holds: a second user cannot see the first user's missions or profile (e2e with two accounts plus the existing pgTAP).
4. Onboarding retry after a simulated mid-way failure does not duplicate rows (integration test).
5. No N+1 queries on the dashboard. A query count logged in a test stays at or below a set budget (for example 8). Record it.
6. In production mode with `DATA_SOURCE=supabase`, unwired sections are hidden from navigation and their routes return 404 (e2e on a production build).
7. Mock-mode suites still pass.

## Tests to write
- Contract: profiles, manProfile, scores, dashboard, missions and the check-in journal on Supabase.
- Integration: onboarding idempotency.
- E2E (`@part46`, both modes): sign-up journey; mission and check-in; two-user isolation; unwired routes return 404 in production.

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
Write a table in the report with one line for every task (46.1–46.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /onboarding/1, /onboarding/plan, /app, /app/check-in, /app/profile, /app/profile/man-profile, /app/settings

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 46` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: run the app in Supabase mode as a fresh user and screenshot onboarding, the plan reveal and the dashboard with real data.

### Report
Write `docs/reports/part-46-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-46/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 46.1–46.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (46.C1, 46.C2 and 46.C3 ticked).
- [ ] `docs/reports/part-46-report.md` is written (46.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 46: Wire profile, onboarding, dashboard and missions`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 47: Wire habits, trackers and goals** (`docs/prompts/part-47-wire-trackers-habits-goals.md`). It depends on: 46. Do not start it until Gibson says "Continue", "Next part" or "Start Part 47".
