# Part 27: Trackers: workouts, body and discipline

> **Stage:** C Front end on mock data · **Depends on:** 26 · **Checklist:** Part 27 in `docs/CHECKLIST.md`
> **PLAN.md:** Trackers table (Workout log: exercises, sets, reps, weight, PRs; Body and health: weight, sleep hours, steps, water, mood, energy; Discipline log: urges resisted, no-phone hours, cold showers, early wakes)
> **BUILD_PLAN.md:** §4.3 workouts, body, discipline routes

## Goal
Build the Strength and Character trackers on the generic tracker foundation:
- the **Workout log** (exercises with sets, reps and weight; personal records detected and celebrated)
- **Body and health** (weight, sleep, steps, water, mood, energy)
- the **Discipline log** (urges resisted, no-phone hours, cold showers, early wakes)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 27": the boxes you will tick
4. docs/PLAN.md → Trackers table rows for these three
5. docs/BUILD_PLAN.md §4.3, §7 tracker_entries (data jsonb for workouts)
6. docs/reports/part-26-report.md

## Scope
In scope: the workout list, new workout and detail pages; the body and discipline tracker pages; PR detection in core; the exercise catalogue.
Out of scope: health app sync (Part 69).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 27.1 Workout model
`packages/core/src/workouts/`:
- `WorkoutSchema`: a date, exercises[], and for each exercise its name, catalogue id and sets[] of reps, weight and unit (kg or lb, from the profile preference) with an optional RPE
- an exercise catalogue of about 40 common lifts, bodyweight moves and cardio
- `detectPRs(history, workout)` for heaviest weight × reps, most reps at a weight, and estimated 1RM (Epley)
- `totalVolume()`

It is unit tested.

### 27.2 Workout pages
- `/app/track/workouts`: a list with date, exercise count, volume and PR badges; a "This month" StatTiles row; an "Exercise progress" chart (choose an exercise, see the estimated 1RM over time); and empty state.
- `/app/track/workouts/new` is the **WorkoutForm** built with React Hook Form and field arrays. Add an exercise from a Combobox (or a custom one), add, remove or duplicate a set, and enter reps and weight with numeric keyboards on mobile. "Copy last session" prefills from the last workout with the same exercises. Save.
- On save, any PRs are celebrated with a PRBadge toast ("New PR: Bench 80 kg × 5"), and XP is awarded through the mission or habit hooks where they apply.
- `/app/track/workouts/[id]` is the detail view, with edit and delete.

### 27.3 Body and health
`/app/track/body`: one combined form for today's weight, sleep hours, steps, water (glasses or litres), mood (1 to 5) and energy (1 to 5). Every field is optional. There is a chart per metric with tabs and a 30-day view. Show units from the profile preference. Medical disclaimer line: "General tracking, not medical advice."

### 27.4 Discipline log
`/app/track/discipline` has counter rows with plus and minus buttons and direct input, for urges resisted, no-phone hours, cold showers and early wakes (yes/no plus time). It shows a streak per metric and a 30-day chart. The copy is encouraging, never shaming ("Every urge resisted counts.").

### 27.5 Tier
All three trackers are Core and above (PLAN.md: "All trackers" in Core). Free sees a LockedOverlay with an example chart.

## Acceptance criteria
1. A workout with 3 exercises and multiple sets can be created, edited, duplicated from the last session and deleted (e2e).
2. PR detection follows the unit-tested rules, and a new PR shows a toast and a badge in the list.
3. The workout form on mobile uses numeric input modes. Adding and removing sets is keyboard accessible, with focus managed on add and remove.
4. The body form saves any subset of metrics. Charts use the profile's units.
5. Discipline counters increment and decrement with accessible labels ("Increase cold showers") and persist.
6. Free sees the lock on all three. Core can use them.
7. axe passes on all routes in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: `detectPRs`, `totalVolume`, Epley 1RM and unit conversion.
- Component: `WorkoutForm` (field arrays, copy last, focus on add and remove).
- E2E (`@part27`): log a workout with a PR; body entry; discipline counters; free lock.
- Accessibility: all routes.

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
Write a table in the report with one line for every task (27.1–27.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/track/workouts, /app/track/workouts/new, /app/track/body, /app/track/discipline

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 27` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: test the workout form at 375 px, the way it would be used in a gym, one-handed. Note any friction and fix it.

### Report
Write `docs/reports/part-27-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-27/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 27.1–27.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (27.C1, 27.C2 and 27.C3 ticked).
- [ ] `docs/reports/part-27-report.md` is written (27.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 27: Trackers: workouts, body and discipline`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 28: Trackers: goals, money, reading, social and faith** (`docs/prompts/part-28-trackers-goals-money-reading-social-faith.md`). It depends on: 26. Do not start it until Gibson says "Continue", "Next part" or "Start Part 28".
