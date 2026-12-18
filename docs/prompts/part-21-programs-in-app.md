# Part 21: Programs in the academy and My progress

> **Stage:** C Front end on mock data · **Depends on:** 20 · **Checklist:** Part 21 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum architecture → Programs (guided paths); Business model (Free: 7-Day Reset only)
> **BUILD_PLAN.md:** §4.3 programs and progress routes

## Goal
Build guided programs inside the academy: the program list, program detail with enrolment, the day view (lessons plus missions, mark the day done), and a My progress page across tracks and programs. Free members get the 7-Day Reset, and everything else is Core and above.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 21": the boxes you will tick
4. docs/PLAN.md → "Programs" paragraph, Business model (Programs row)
5. docs/BUILD_PLAN.md §4.3, §7 (programs, program_days, program_enrollments)
6. docs/QUESTIONS.md Q13
7. docs/reports/part-20-report.md

## Scope
In scope: the four routes, the enrol, pause, resume, leave and complete-day actions, missions from program days flowing into Today, and the progress page.
Out of scope: AI-generated personal plans (Parts 25 and 53).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 21.1 /app/learn/programs
An "Enrolled" section (ProgramCard with "Day 3 of 7" and a Continue button) and an "All programs" section with locks per tier. Empty state for enrolled: "Pick a program to be told exactly what to do."
Programs with an `earlyAccessUntil` date in the future are open to Pro and above only, with an "Early access" badge; Core sees them locked with "Opens to Core on <date>". This is the plan's "All programs plus early access" for Pro.

### 21.2 /app/learn/programs/[slug]
- ProgramHeader (duration, pillars, tier) and the day list (DayList with status per day: done, today, upcoming, missed).
- Enrol button, with a confirmation that today becomes Day 1.
- Pause, Resume and Leave program in an overflow menu. Leave asks for confirmation through an alert dialog.
- One active program at a time for Free, and three for Core and above (docs/QUESTIONS.md Q47).

### 21.3 Day view
`/app/learn/programs/[slug]/day/[n]`:
- the day title and focus pillar
- the day's lessons (LessonCards)
- the missions (MissionCards that sync with Today: one mission record, two views)
- "Mark day complete", enabled when all missions are done or skipped

Completing the last day shows a completion screen and awards the program XP from Q04 (the badge hook comes in Part 32). Days ahead of the current day are viewable but read-only.

### 21.4 Missions flow into Today
On enrolment, and each morning in mock mode when the dashboard loads, today's program day missions are created with `source=program`. The logic lives in core as `missionsForProgramDay`, and is unit tested.

### 21.5 /app/learn/progress
- Totals: lessons completed, programs completed, streak best and hours learned (from `durationMin`).
- A ProgressTable per track with level progress, an enrolled programs table, and a pillar coverage HexagonChart of lessons completed per pillar.
- Empty state.

## Acceptance criteria
1. Free can enrol only in the 7-Day Reset. Other programs show an UpgradePrompt (e2e).
2. Enrolling makes today Day 1 and creates today's missions, and they appear on the dashboard Today card.
3. Completing missions in the day view marks them done on the dashboard too (same record).
4. "Mark day complete" stays disabled until all missions are done or skipped. The final day shows completion and awards XP once.
5. Pause, resume and leave work and are reflected in the list. Leave asks for confirmation.
6. The progress page totals match the mock data (unit test of the aggregation).
7. axe passes on all four routes in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: `missionsForProgramDay`, the progress aggregation and the active program limits.
- Component: `DayList` statuses.
- E2E (`@part21`): free enrols in the 7-Day Reset and is blocked elsewhere; the day flow syncing with the dashboard; completing the program.
- Accessibility: all four routes.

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
Write a table in the report with one line for every task (21.1–21.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn/programs, /app/learn/programs/[slug], /app/learn/programs/[slug]/day/1, /app/learn/progress

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 21` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm all 7 programs from Q13 are present with the right tiers.

### Report
Write `docs/reports/part-21-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-21/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 21.1–21.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (21.C1, 21.C2 and 21.C3 ticked).
- [ ] `docs/reports/part-21-report.md` is written (21.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 21: Programs in the academy and My progress`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 22: Knowledge Library and Ask the Library UI** (`docs/prompts/part-22-library.md`). It depends on: 19. Do not start it until Gibson says "Continue", "Next part" or "Start Part 22".
