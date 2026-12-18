# Part 25: Briefing, Weekly Review, Insights and Plan UI

> **Stage:** C Front end on mock data · **Depends on:** 23 · **Checklist:** Part 25 in `docs/CHECKLIST.md`
> **PLAN.md:** AI features 2 (Personal Plan Generator: 30/60/90 day plan; re-plans when behind), 3 (Daily Briefing), 4 (Weekly Review: scores pillars, one win, one weakness, next week's focus), 8 (Journal Insights); Key flows (Weekly loop)
> **BUILD_PLAN.md:** §4.3 coach/review, briefing, insights and plan routes

## Goal
Build the screens for the AI's scheduled and planning features on mock data:
- the full Daily Briefing
- the Sunday Weekly Review with "accept next week's focus"
- Journal Insights patterns
- the Personal Plan view (30, 60 or 90 days, with weekly focuses and daily missions) and its re-plan flow

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 25": the boxes you will tick
4. docs/PLAN.md → "AI features" items 2, 3, 4 and 8; "Key flows" item 4
5. docs/BUILD_PLAN.md §4.3, §7 (weekly_reviews, daily_briefings, programs with owner_user_id)
6. docs/reports/part-23-report.md and part-21-report.md

## Scope
In scope:
- the five routes
- the AI output schemas in core (`WeeklyReviewSchema`, `DailyBriefingSchema`, `PersonalPlanSchema`, `JournalInsightSchema`), used by the mocks now and by Claude structured outputs in Part 53
- the accept-focus action and the re-plan request action (mock)

Out of scope: generating these with AI and the cron jobs (Part 53).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 25.1 AI output schemas
Write the four Zod schemas in `packages/core/src/ai/schemas.ts`:
- **WeeklyReview:** pillar scores (6), win, weakness, next focus (pillar and one sentence), 3 suggested missions
- **DailyBriefing:** greeting, focus, missions[] (up to 4), lesson ref, quote (text and author), streak note
- **PersonalPlan:** length 30, 60 or 90; weeks[] with focus pillar and theme; days[] with missions and lesson refs
- **JournalInsight:** pattern, evidence (dates), suggestion and confidence

Every schema has length caps. Mocks validate against them.

### 25.2 /app/coach/briefing
The briefing in full. The greeting follows the coaching style. It shows today's missions with links to Today, the lesson, the QuoteCard from the role models, and the streak status. Empty state before the first briefing. Yesterday's briefings are available in a "Past briefings" list (7 days).

### 25.3 Weekly Review
- `/app/coach/review` shows the latest review: HexagonChart (this week against last week), the pillar score table with deltas, "One win", "One weakness", "Next week's focus", and "Accept focus" (an `accepted_at` action that creates next week's suggested missions). After accepting, it shows the accepted state.
- A list of past reviews links to `/app/coach/review/[week]`.
- Before the first Sunday: "Your first review arrives Sunday."
- Free sees an UpgradePrompt (Core).

### 25.4 /app/coach/insights
InsightCards: the pattern ("Your mood drops after nights under 6 hours' sleep"), the evidence dates with links to the journal entries, a suggestion with "Add as habit", and the confidence as text. Pro only. Empty state: "Insights appear after 2 weeks of journaling and tracking."

### 25.5 /app/coach/plan
- A PlanTimeline: weeks as sections with the focus pillar, and days with mission counts. Today is highlighted.
- A "Behind schedule" Alert when more than 30% of the last 7 days' missions were missed, offering "Re-plan". The ReplanDialog asks for a reason and new minutes per day, then calls the mock re-plan, which shifts the plan.
- Free shows the starter 7-day plan from Part 16, with an UpgradePrompt for 30, 60 or 90 days.

## Acceptance criteria
1. All four schemas exist in core and every mock fixture validates against them (unit test).
2. The weekly review shows six pillar scores with deltas as text, one win, one weakness and the next focus. Accepting creates next week's missions and persists the accepted state (e2e).
3. The plan view highlights today. The "behind" rule triggers at more than 30% missed (unit test plus e2e on a seeded persona), and re-plan updates the plan.
4. Insights link to their evidence journal entries. Pro gating works.
5. Empty states render for a new member on each route.
6. axe passes on all five routes in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the schemas (valid and invalid) and the behind-schedule rule.
- Component: `ReviewSummary` and `PlanTimeline` (today highlight).
- E2E (`@part25`): accept the weekly review; re-plan; insights links; gating per tier.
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
Write a table in the report with one line for every task (25.1–25.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/coach/briefing, /app/coach/review, /app/coach/review/[week], /app/coach/insights, /app/coach/plan

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 25` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm each plan AI feature (2, 3, 4 and 8) has its screen, with evidence.

### Report
Write `docs/reports/part-25-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-25/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 25.1–25.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (25.C1, 25.C2 and 25.C3 ticked).
- [ ] `docs/reports/part-25-report.md` is written (25.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 25: Briefing, Weekly Review, Insights and Plan UI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 26: Trackers: hub, habits and charts** (`docs/prompts/part-26-trackers-habits-core.md`). It depends on: 17. Do not start it until Gibson says "Continue", "Next part" or "Start Part 26".
