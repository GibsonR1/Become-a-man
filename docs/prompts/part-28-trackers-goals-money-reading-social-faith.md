# Part 28: Trackers: goals, money, reading, social and faith

> **Stage:** C Front end on mock data · **Depends on:** 26 · **Checklist:** Part 28 in `docs/CHECKLIST.md`
> **PLAN.md:** Trackers table (Goal tracker: milestones, percent; Money tracker: income, savings, side-hustle revenue; Reading log: books, pages, takeaways; Social reps: conversations started, approaches, networking contacts; Faith log: prayer, scripture, service, attendance)
> **BUILD_PLAN.md:** §4.3 goals, money, reading, social, faith routes

## Goal
Build the remaining five trackers:
- **Goals** with milestones and percent complete
- **Money** (income, savings, side-hustle revenue)
- **Reading** (books, pages, takeaways)
- **Social reps** (conversations, approaches, networking contacts)
- **Faith** (prayer, scripture, service, place of worship), shown only when the member has faith turned on

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 28": the boxes you will tick
4. docs/PLAN.md → Trackers table rows for these five
5. docs/BUILD_PLAN.md §4.3, §7 (goals, goal_milestones, tracker_entries)
6. docs/QUESTIONS.md Q05, Q21 (faith wording)
7. docs/reports/part-26-report.md

## Scope
In scope: the five routes, goal and milestone CRUD, the reading book model, and the faith visibility rule.
Out of scope: money advice of any kind. Show the general disclaimer only.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 28.1 Goals
- `/app/track/goals`: GoalCards (title, pillar, target date, percent as a ProgressRing, milestones done of total), filtered by status.
- `/app/track/goals/[id]`: the milestone list (add, check, reorder with buttons, delete). Percent is computed from milestones unless set manually (a toggle).
- Goals from onboarding (body, income and relationship) are suggested as quick-create options.
- Mark done → celebration and XP. Drop → a reason (optional).

### 28.2 Money
`/app/track/money`: entries for income, savings balance and side-hustle revenue, each with an amount and currency (from the profile; default USD) and a note. A monthly BarChart of income and side-hustle, and a savings LineChart. Totals this month. The savings goal links to the Goal tracker. Disclaimer: "Tracking only. Not financial advice."

### 28.3 Reading
`/app/track/reading` is a BookList with currently reading and finished. Add a book (title, author, total pages), log pages read per day, and capture key takeaways per book. Finishing a book prompts for 3 takeaways and links to a matching library summary if one exists. Charts show pages per day. This feeds the reading streak on the dashboard.

### 28.4 Social reps
`/app/track/social` has counter rows for conversations started, approaches and networking contacts, with an optional note per rep (for example "met a mentor at the gym"). It has a 30-day chart and streak. The copy frames approaches as respectful conversations.

### 28.5 Faith
`/app/track/faith` has prayer (yes/no plus minutes), scripture (minutes or passage), service (a description) and place of worship attended (yes/no), with streaks and a chart. The route returns `notFound()` when faith is not visible, and Settings explains how to turn it on. Wording follows Q21.

## Acceptance criteria
1. Goals with milestones compute their percent correctly. A manual override works. Done awards XP once (unit and e2e).
2. Onboarding goals appear as quick-create suggestions.
3. Money entries respect the currency. The charts aggregate by month correctly (unit test). The disclaimer is visible.
4. Reading: add a book, log pages, finish it with takeaways. The reading streak updates on the dashboard.
5. Social and faith counters persist and chart. The faith route returns 404 when faith is hidden, and the hub hides its tile.
6. All five are Core and above, with LockedOverlay for Free.
7. axe passes on all five routes in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the goal percent computation, the money monthly aggregation and the reading streak contribution.
- Component: `MilestoneList` (keyboard reorder and check) and `BookList`.
- E2E (`@part28`): goal with milestones; money entry; finish a book; faith visibility both ways.
- Accessibility: all five routes.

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
Write a table in the report with one line for every task (28.1–28.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/track/goals, /app/track/money, /app/track/reading, /app/track/social, /app/track/faith

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 28` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm all nine trackers from the plan table now exist across Parts 26 to 28, each with a route and evidence.

### Report
Write `docs/reports/part-28-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-28/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 28.1–28.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (28.C1, 28.C2 and 28.C3 ticked).
- [ ] `docs/reports/part-28-report.md` is written (28.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 28: Trackers: goals, money, reading, social and faith`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 29: Tools: journal, focus timer and routines** (`docs/prompts/part-29-tools-journal-focus-routines.md`). It depends on: 17. Do not start it until Gibson says "Continue", "Next part" or "Start Part 29".
