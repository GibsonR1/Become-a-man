# Part 47: Wire habits, trackers and goals

> **Stage:** D Backend and wiring · **Depends on:** 46 · **Checklist:** Part 47 in `docs/CHECKLIST.md`
> **PLAN.md:** Trackers and tracksheets (all); Streaks
> **BUILD_PLAN.md:** §7 habits, habit_logs, tracker_entries, goals, goal_milestones

## Goal
Swap every tracker to Supabase: habits and logs (with streaks computed in the member's time zone), the flexible tracker entries for all nine trackers (workouts in `data` jsonb), and goals and milestones. Contract suites pass on both sources.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 47": the boxes you will tick
4. docs/BUILD_PLAN.md §7 (tracking and goals tables), §9 (dates)
5. docs/reports/part-26-report.md, part-27-report.md, part-28-report.md, part-46-report.md

## Scope
In scope: the Supabase HabitRepository, TrackerRepository and GoalRepository; streak queries; workout PR history queries; chart range queries; flags set to wired; e2e in Supabase mode.
Out of scope: health sync (Part 69).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 47.1 HabitRepository
Implement it fully, including the `setLog` upsert on `(habit_id, date)`. Streak computation stays in core (`currentStreak`) fed by a 400-day log query. Or add a SQL function, if performance needs it; measure first and record the result.

### 47.2 TrackerRepository
- Range queries by type and date, using the index.
- The workout `data` is validated with the core `WorkoutSchema` on read and write.
- PR history: a query over the last 365 days of workout entries for the given exercises.

### 47.3 GoalRepository
Goals with milestones in one query (nested select). The percent is updated in a transaction when milestones change. Use an RPC if needed, or recompute on read.

### 47.4 Flags, contracts and performance
- Set the flags to wired for the habits, all nine trackers and goals. Faith stays gated by `faith_visible`.
- Register the contract suites.
- Check that the chart queries for 30 days and the PR history query each take under 50 ms on seeded data with 2 years of entries per user. Seed with a script and record the timings.

## Acceptance criteria
1. The contract suites for habits, trackers and goals pass on both sources.
2. In Supabase mode, every tracker page works: create, edit and delete entries, charts, PRs, goals with milestones (e2e covering all nine trackers).
3. Habit tick rules (today and yesterday only) are enforced on the server as well as in the UI (an e2e that posts directly to the action with an old date is rejected).
4. Streaks are correct across a time-zone change and DST (integration test with fixed dates).
5. The query timings are recorded and under the targets.
6. RLS isolation is verified for every table with two users (e2e).

## Tests to write
- Contract: habits, trackers and goals on Supabase.
- Integration: streaks across time zones; workout schema validation on read.
- E2E (`@part47`, Supabase mode): every tracker; server-side date rule; isolation.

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
Write a table in the report with one line for every task (47.1–47.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/track, /app/track/habits, /app/track/workouts, /app/track/body, /app/track/discipline, /app/track/goals, /app/track/money, /app/track/reading, /app/track/social, /app/track/faith

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 47` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- The daily-loop journey now runs in full in Supabase mode, habits included.

### Report
Write `docs/reports/part-47-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-47/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 47.1–47.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (47.C1, 47.C2 and 47.C3 ticked).
- [ ] `docs/reports/part-47-report.md` is written (47.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 47: Wire habits, trackers and goals`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 48: Wire learning, programs, XP, badges and notifications** (`docs/prompts/part-48-wire-learning-programs-gamification.md`). It depends on: 46. Do not start it until Gibson says "Continue", "Next part" or "Start Part 48".
