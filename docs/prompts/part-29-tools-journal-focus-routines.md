# Part 29: Tools: journal, focus timer and routines

> **Stage:** C Front end on mock data · **Depends on:** 17 · **Checklist:** Part 29 in `docs/CHECKLIST.md`
> **PLAN.md:** Tools → Journal (guided prompts: morning intention, evening review, gratitude, confession and redemption); Focus timer with lock-in mode; Routine Builder (morning and night routines with timers)
> **BUILD_PLAN.md:** §4.3 tools routes, §7 journal_entries, focus_sessions, routines

## Goal
Build the daily-practice tools:
- the Tools hub
- the guided **Journal** (morning intention, evening review, gratitude, confession and redemption, and free writing, with mood)
- the **Focus timer** with lock-in mode
- the **Routine Builder** with a step-by-step runner and timers

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 29": the boxes you will tick
4. docs/PLAN.md → "Tools" (journal, routine builder, focus timer)
5. docs/BUILD_PLAN.md §4.3, §7 (journal_entries, focus_sessions, routines), §9 (zustand for the timers)
6. docs/reports/part-17-report.md and part-18-report.md (check-in journal entries)

## Scope
In scope: the hub, journal list, editor and entry pages, the focus timer, the routine builder and runner, and their actions.
Out of scope: Journal Insights (Part 25 UI, Part 53 AI).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 29.1 /app/tools hub
ToolTiles for every tool (Journal, Focus timer, Routines, Vision Board, Life Plan, Values, Role Models, Calculators, Templates), each with a one-line purpose, a tier lock, and "Last used" where it applies.

### 29.2 Journal
- `/app/tools/journal` is a list grouped by date, filtered by kind and searchable. It includes check-in and lesson reflections.
- `/app/tools/journal/new` is a PromptPicker with five guided kinds plus free writing:
  - **Morning intention:** "Who will you be today? What's the one thing?"
  - **Evening review**
  - **Gratitude:** three things
  - **Confession and redemption:** "What did you do that you're not proud of? What will you make right, and how?", with respectful copy and an option to keep it extra-private (excluded from AI insights by a flag)
  - **Free writing**
- The JournalEditor has a Textarea with a 10,000-character cap, a mood picker (1 to 5 with text) and energy. Autosave a draft locally every 5 seconds.
- `/app/tools/journal/[id]` shows the entry with edit and delete (confirm).
- Free: journal is included (PLAN.md Free tier: "Habit tracker, journal").

### 29.3 Focus timer
`/app/tools/focus`:
- Presets of 25, 45 and 90 minutes, or a custom length, with the TimerDisplay.
- Start, pause and stop. **Lock-in mode** shows a full-screen calm overlay with the time, the task name and a "Stay locked in" message, and an "End early" button that asks for confirmation. It warns on tab close with `beforeunload`.
- Completed sessions save a `focus_session` and can count toward the discipline log's no-phone hours. The member opts in per session.
- The timer runs in a zustand store with wall-clock correction, so a backgrounded tab stays accurate. A notification sound is optional and off by default.
- Core and above.

### 29.4 Routines
- `/app/tools/routines` lists morning, night and custom routines. The RoutineEditor has a name, kind and steps (title and minutes, reordered with buttons), and templates to start from ("10-minute morning reset").
- `/app/tools/routines/[id]/run` is the RoutineRunner: the current step with a timer, next/skip/back, overall progress, and "Routine complete" at the end, which logs a habit if the routine is linked to one.
- Core and above.

## Acceptance criteria
1. All five journal kinds plus free writing can be created, edited, deleted and searched. Check-in and lesson reflections appear in the list (e2e).
2. Journal drafts survive a refresh, and are cleared after save.
3. Confession entries marked extra-private carry a flag that excludes them from insights (unit test on the insights input filter in core).
4. The focus timer stays accurate within 1 second after the tab is backgrounded for 60 seconds (unit test with fake timers and the wall-clock logic). Lock-in asks before ending early.
5. The routine runner moves through steps with timers and completes. The editor reorders steps by keyboard.
6. Timers announce only at start, halfway and done (a live region test).
7. Journal is available to Free. Focus and routines show the Core lock to Free.
8. axe passes on all routes, including lock-in mode, in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the timer wall-clock store and the insights privacy filter.
- Component: `JournalEditor` (autosave, cap) and `RoutineRunner`.
- E2E (`@part29`): write each journal kind; focus session with lock-in; build and run a routine.
- Accessibility: all routes plus the lock-in overlay.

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
Write a table in the report with one line for every task (29.1–29.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/tools, /app/tools/journal, /app/tools/journal/new, /app/tools/focus, /app/tools/routines

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 29` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm the four guided prompt types from the plan exist, with their exact names.

### Report
Write `docs/reports/part-29-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-29/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 29.1–29.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (29.C1, 29.C2 and 29.C3 ticked).
- [ ] `docs/reports/part-29-report.md` is written (29.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 29: Tools: journal, focus timer and routines`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 30: Tools: vision board, life plan, values and role models** (`docs/prompts/part-30-tools-vision-lifeplan-values-rolemodels.md`). It depends on: 29. Do not start it until Gibson says "Continue", "Next part" or "Start Part 30".
