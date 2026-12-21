# Part 26: Trackers: hub, habits and charts

> **Stage:** C Front end on mock data · **Depends on:** 17 · **Checklist:** Part 26 in `docs/CHECKLIST.md`
> **PLAN.md:** Core features → Trackers and tracksheets (habit tracker; flexible tracker_entries design tip); Streaks
> **BUILD_PLAN.md:** §4.3 /app/track and habits, §7 habits, habit_logs, tracker_entries

## Goal
Build the tracker foundation:
- the Track hub (today's logging at a glance and quick-add for every tracker)
- the full Habit tracker (create, edit, archive, schedule, week grid, streaks)
- one generic tracker entry form and a 30-day chart view

Parts 27 and 28 configure these for each tracker.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 26": the boxes you will tick
4. docs/PLAN.md → "Trackers and tracksheets" table and tracker design tip
5. docs/BUILD_PLAN.md §4.3, §7 (habits, habit_logs, tracker_entries), §5.3 (HabitGrid, TrackerRow, MetricChart)
6. docs/QUESTIONS.md Q30 (day boundaries)
7. docs/reports/part-17-report.md

## Scope
In scope:
- `/app/track` and `/app/track/habits`
- `TrackerEntryForm` (generic, driven by the tracker metric config in core), `TrackerPage` (a layout with the form, list and chart), and `useTrackerConfig`
- the habit CRUD actions and the entry CRUD actions

Out of scope: tracker-specific pages (Parts 27 and 28).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 26.1 Tracker config
Extend `packages/core/src/constants/trackers.ts` with the full metric definitions for the nine trackers: id, label, unit, input type (number, duration, count, boolean, text), min, max, default goal, pillar and tier. `trackerConfig(type)` returns the definition and `validateEntry(type, input)` validates an entry.

### 26.2 /app/track hub
- TrackerTiles for the nine trackers. Each shows today's value or "Not logged", a sparkline of 7 days, a quick-add button (opens a Sheet with `TrackerEntryForm`) and a lock for the tier.
- The Faith tile is shown only if faith is visible.
- A "Today" summary at the top: habits done of total, and entries logged.

### 26.3 Habit tracker
`/app/track/habits`:
- The HabitList with streak, schedule and pillar per habit.
- A Week/Month HabitGrid with ticks for today and yesterday only (earlier days are read-only, per Q30).
- **HabitForm** in a Dialog: name, pillar, schedule (daily, specific weekdays, or N times per week), and reminder time (stored; used in Part 56 and Part 67).
- Edit, archive (with undo toast) and restore archived habits.
- Reorder habits with Move up and Move down buttons.
- Free has a limit of 3 habits (the plan says Free gets the habit tracker; the 3-habit limit is assumed, Q49). At the limit, show an UpgradePrompt.
- Empty state: "Add the one habit you'll keep this week."

### 26.4 Generic tracker components
- **TrackerEntryForm**: fields from the config, with the date defaulting to today (back-dating allowed up to 7 days) and notes.
- **TrackerPage** layout: a header with the tracker name and its pillar, the entry form card, LineChart30 or BarChart30 (as set in the config), and an entries list of TrackerRows with edit and delete.
- **Export CSV** (Pro and above, per the PLAN.md pricing table "All, plus data export"): downloads the member's entries for this tracker, or for every tracker from the hub, as CSV with a header row. Core and Free see the button with a lock and an UpgradePrompt. (Every member keeps the full privacy download in Settings, Part 35.4; this is the Pro convenience export.)
- Loading, empty and error states throughout.

### 26.5 Actions
`createHabit`, `updateHabit`, `archiveHabit`, `restoreHabit`, `reorderHabits`, `toggleHabit` (shared with the dashboard), `createEntry`, `updateEntry` and `deleteEntry`. All validate with core schemas and check the tier.

## Acceptance criteria
1. Habits can be created with each schedule type, edited, archived (with undo), restored and reordered by buttons (e2e).
2. Ticks are allowed only for today and yesterday in the member's time zone. Earlier cells are read-only with an explanation (unit and e2e).
3. Streaks follow each habit's schedule: weekdays-only habits don't break on weekends (unit tests).
4. Free at 3 habits sees an UpgradePrompt instead of the create form.
5. The hub shows all trackers with the correct lock per tier, and hides Faith when faith is hidden.
6. TrackerEntryForm validation follows the config (min, max, type), with errors announced.
7. Charts show 30 days with a data table alternative, plus empty, loading and error states.
8. axe passes on both routes, including the HabitForm dialog, in both themes. No horizontal scroll at 375; the grid scrolls inside its container.

## Tests to write
- Unit: `validateEntry` per tracker, schedule-aware streaks and the tick date rules.
- Component: `HabitForm` (schedule types) and `TrackerEntryForm` (config-driven fields).
- E2E (`@part26`): habit CRUD; tick rules; free limit; quick-add from the hub.
- Accessibility: hub, habits and the dialog open.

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
Write a table in the report with one line for every task (26.1–26.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/track, /app/track/habits

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 26` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm the single flexible `tracker_entries` design from the plan is used (no per-tracker tables or types beyond config).

### Report
Write `docs/reports/part-26-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-26/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 26.1–26.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (26.C1, 26.C2 and 26.C3 ticked).
- [ ] `docs/reports/part-26-report.md` is written (26.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 26: Trackers: hub, habits and charts`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 27: Trackers: workouts, body and discipline** (`docs/prompts/part-27-trackers-body-workout-discipline.md`). It depends on: 26. Do not start it until Gibson says "Continue", "Next part" or "Start Part 27".
