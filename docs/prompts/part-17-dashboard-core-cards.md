# Part 17: Dashboard core cards

> **Stage:** C Front end on mock data · **Depends on:** 16 · **Checklist:** Part 17 in `docs/CHECKLIST.md`
> **PLAN.md:** Core features → The dashboard (Man Score, Today, Streaks, Continue learning); AI features 3 (Daily Briefing card); Engagement (ranks)
> **BUILD_PLAN.md:** §4.3 /app, §5.3 patterns, §9 optimistic UI

## Goal
Build the dashboard, the one screen that tells a man where he stands and what to do today:
- the Man Score card (hexagon, score and weakest pillar)
- Today (missions done/skip, habits with tick, today's lesson)
- the Daily Briefing card
- Streaks
- Continue learning
- the Rank/XP card

Each card has loading, empty and error states. The layout is mobile-first.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 17": the boxes you will tick
4. docs/PLAN.md → "The dashboard", "Daily Briefing" (AI feature 3), "Engagement and gamification"
5. docs/BUILD_PLAN.md §4.3 (/app row), §5.3 (MissionCard, HabitTick, HexagonChart, StreakFlame, XPBar), §9 (optimistic updates)
6. docs/QUESTIONS.md Q04, Q30, Q31
7. docs/reports/part-16-report.md

## Scope
In scope:
- `/app` page and `features/dashboard/*`
- the cards listed in the Goal
- server actions for the mission done/skip/undo and the habit tick
- the XP toast hook and a static briefing from the mock DailyBriefing

Out of scope: hiding, pinning and reordering cards, and the evening check-in (Part 18); AI-generated briefings (Part 53).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 17.1 Load the dashboard data
`features/dashboard/queries.ts` has `getDashboard(userId)`. It loads, in parallel: the profile, pillar scores (this week and last week), today's missions, habits and today's logs, the streaks (check-in, workouts, reading, prayer or meditation if faith is visible), active tracks with their next lesson, today's briefing, and XP and rank. Each card is wrapped in its own Suspense boundary and error boundary, so one failing card does not break the page.

### 17.2 ManScoreCard
- The score number, HexagonChart (md) with last week as the comparison polygon, and the delta vs last week as text ("+3 since last week").
- A weakest-pillar callout linking to a suggested lesson.
- A link to the weekly review (Part 25).
- Empty state for a new user before any score: "Your Man Score appears after onboarding."

### 17.3 TodayCard
- Today's missions as MissionCards (done, skip, undo) with optimistic updates. Done awards XP (an XP toast "+30 XP").
- Today's habits as a HabitTick row.
- One lesson ("Today's lesson" with LessonCard).
- Progress text: "2 of 4 done".
- Empty state: "No missions today. Pick one from your plan or add your own." It includes an add-custom-mission inline form with title and pillar.
- "All done" state: a calm success message plus a "Do the evening check-in" link (route built in Part 18).

### 17.4 BriefingCard
Today's briefing (mock content): a greeting by coaching style, today's focus, one quote from his role models (QuoteCard) and the streak status. Link to `/app/coach/briefing`. Empty state: "Your briefing arrives each morning."

### 17.5 StreaksCard, ContinueLearningCard and RankCard
- **StreaksCard**: StreakFlames for check-ins, workouts, reading and prayer or meditation (only if faith is visible), each with current and best. At-risk state after 6 pm local time if not yet logged today.
- **ContinueLearningCard**: the next lesson per active track (up to 3), with ProgressRing per track. Empty state: "Start your first track" with recommended free tracks.
- **RankCard**: RankBadge, XPBar to the next rank, and the latest badge earned.

### 17.6 Layout and actions
- **Layout:** mobile is a single column ordered Today, Man Score, Briefing, Streaks, Continue learning, Rank. At 1024 and up, a 2-column grid; at 1280 and up, 3 columns with Today spanning 2. Use the default order from the layout defaults (Part 18 makes it customisable).
- **Server actions:**
  - `completeMission`, `skipMission` and `undoMission`
  - `toggleHabit(habitId, date)`, which validates the date (today or yesterday only) and returns updated streak and XP
  - `addCustomMission`

  All return ActionResult, and optimistic UI rolls back with an error toast on failure.

## Acceptance criteria
1. At 375 px the first card is Today. No horizontal scroll. Each card is usable with touch targets of at least 44 px.
2. Ticking a habit updates the tick immediately, persists in the mock store and updates the streak count. On the error scenario it rolls back and shows an error toast (e2e).
3. Completing a mission shows done, shows "+30 XP" in a live region, and updates the XPBar. Undo reverses it, including the XP.
4. Each card shows its own skeleton under `slow`, and its own ErrorState with retry under `error`, without breaking the other cards. The `empty` scenario shows every card's empty state with a useful next action.
5. The Prayer/meditation streak shows only when faith is visible.
6. ManScoreCard shows the delta as text, and the hexagon table alternative works.
7. The `new`-after-onboarding user sees the starter missions and habits from Part 16.
8. axe passes on `/app` for the free, core and pro personas and the empty scenario, in both themes.

## Tests to write
- Unit: the at-risk streak logic by local time; the habit date validation (today and yesterday only).
- Component: `TodayCard.test.tsx` (all done, empty and optimistic rollback) and `ManScoreCard.test.tsx` (delta text, empty).
- E2E (`@part17`): tick a habit and complete and undo a mission as `core`; the error rollback; slow skeletons; empty states; layout order at 375 and 1280.
- Accessibility: `/app` across personas and scenarios.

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
Write a table in the report with one line for every task (17.1–17.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 17` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: screenshot `/app` for every persona and the empty, error and slow scenarios at all three widths in both themes. The dashboard is the core screen; review it with extra care for spacing and hierarchy, with one primary action per screen.

### Report
Write `docs/reports/part-17-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-17/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 17.1–17.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (17.C1, 17.C2 and 17.C3 ticked).
- [ ] `docs/reports/part-17-report.md` is written (17.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 17: Dashboard core cards`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 18: Dashboard custom layout and evening check-in** (`docs/prompts/part-18-dashboard-layout-checkin.md`). It depends on: 17. Do not start it until Gibson says "Continue", "Next part" or "Start Part 18".
