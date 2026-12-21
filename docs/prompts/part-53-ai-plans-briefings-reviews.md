# Part 53: AI plans, daily briefings, weekly reviews, insights

> **Stage:** D Backend and wiring · **Depends on:** 52 · **Checklist:** Part 53 in `docs/CHECKLIST.md`
> **PLAN.md:** AI features 2 (Personal Plan Generator; re-plans when behind), 3 (Daily Briefing), 4 (Weekly Review), 8 (Journal Insights); Curriculum (lesson Reflect step: short AI debrief); Key flows (Weekly loop)
> **BUILD_PLAN.md:** §4.5 cron routes, §7 programs (owner_user_id), program_days, weekly_reviews, daily_briefings, §2 Claude API rules

## Goal
Generate the scheduled and planning AI outputs with Claude structured outputs that validate against the core schemas from Part 25:
- personal 30, 60 or 90 day plans saved as private programs, with re-planning
- daily briefings (cron)
- Sunday weekly reviews (cron through the Message Batches API)
- journal insights
- the lesson reflection debrief

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 53": the boxes you will tick
4. docs/PLAN.md → "AI features" items 2, 3, 4 and 8; the five-part lesson (Reflect)
5. docs/BUILD_PLAN.md §4.5 (cron), §7, §2 Claude API rules
6. docs/QUESTIONS.md Q23 (Haiku for briefings and insight tagging, Opus for plans and reviews), Q38 (Vercel Cron)
7. Load the `claude-api` skill: structured outputs (`output_config.format`), batches.
8. docs/reports/part-25-report.md and part-52-report.md

## Scope
In scope:
- `lib/ai/plan.ts`, `briefing.ts`, `review.ts`, `insights.ts` and `debrief.ts`
- `/api/cron/daily-briefing` and `/api/cron/weekly-review`, plus `vercel.json` crons and the `CRON_SECRET` check
- the batch submit and collect flow
- the ReviewRepository and ProgramRepository writes
- the re-plan action and the flags set to wired

Out of scope: email delivery of "review ready" (Part 56).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 53.1 Plan generator
`generatePlan(userId, length)`:
- Uses `claude-opus-5-5` with effort `high` and structured output against `PersonalPlanSchema`.
- The input is the Man Profile, the scores, minutes per day and the available lesson catalogue as IDs and titles (so the plan only references real lessons).
- It validates the output, and maps it to a private program with `owner_user_id` and program_days.
- Free members get the 7-day starter plan from core (no AI). Core and above get 30 days, and Pro and above 60 or 90.
- Onboarding's plan reveal calls it for paid members, with a loading state and a fallback to the starter plan on failure.

### 53.2 Re-plan
`replan(userId, reason, minutesPerDay)` regenerates from today, keeps the completed days, and records the reason. It is triggered by the "behind schedule" alert from Part 25.

### 53.3 Daily briefing cron
`/api/cron/daily-briefing` runs every hour. For members whose local time is 05:00 to 05:59, it generates the briefing with `claude-haiku-5-5` and `DailyBriefingSchema`: missions from their plan, one lesson, one quote from their role models (from the library, not invented; pass the candidates in), and the streak note. It upserts `daily_briefings`. It is idempotent per `(user_id, date)` and processes in chunks with a time budget.

### 53.4 Weekly review cron
`/api/cron/weekly-review` runs hourly on Sundays:
- For members at local 18:00, it collects the week's data (scores inputs, trackers, missions, journal **excluding `exclude_from_ai`**) and submits a Message Batch with `claude-opus-5-5` and `WeeklyReviewSchema`.
- A second step on the next cron runs collects the results by `custom_id` and writes `weekly_reviews` and `pillar_scores` (using the core `weeklyPillarScore` with the AI rating as input), then creates a "Review ready" notification.

### 53.5 Journal insights
For Pro members, a weekly job finds patterns with `claude-haiku-5-5` tagging plus a deterministic correlation check in core (for example mood against sleep). The AI only phrases insights that the deterministic check supports, which prevents invented patterns.

### 53.6 Lesson debrief
Saving a lesson reflection calls `claude-haiku-5-5` for a 3-sentence debrief in the member's coaching style, through the crisis screen first. It counts toward the AI quota (decide and document the cost: count it as 1 message).

### 53.7 Shared AI rules
Every call goes through the shared AI client:
- refusal handling
- typed errors
- token usage logged to `ai_usage` (the scheduled jobs count toward cost tracking but not the member's message quota)
- no prefill and no forced tool_choice

## Acceptance criteria
1. Generated plans validate against the schema, reference only real lesson IDs, and save as private programs that other users cannot read (integration with a fake client returning fixture JSON, plus pgTAP visibility).
2. The cron routes reject requests without `CRON_SECRET` (401). The briefing runs once per member per local day across repeated calls (integration).
3. The weekly review batch flow submits, collects by custom_id in any order, writes reviews and scores, and creates notifications (integration with a fake batch client).
4. Journal entries marked `exclude_from_ai` never appear in review or insight inputs (a unit test on the input builders).
5. Insights are only produced when the deterministic correlation passes a threshold (unit test).
6. The lesson debrief passes through the crisis screen. A crisis-flagged reflection shows the CrisisPanel instead of a debrief.
7. An opt-in live run (with approval) produces valid outputs for 3 seeded personas. Record the samples in the report.

## Tests to write
- Unit: the input builders (privacy filter), schema mapping to programs, the correlation check and the local-time window selection.
- Integration (fake AI client): the plan, briefing and review batch flows; cron auth and idempotency.
- Opt-in live: 3-persona samples.
- E2E (`@part53`, Supabase mode with `AI_FAKE`): the plan reveal with an AI plan; review ready → accept focus.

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
Write a table in the report with one line for every task (53.1–53.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /onboarding/plan, /app/coach/plan, /app/coach/briefing, /app/coach/review, /app/coach/insights

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 53` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm each AI feature (2, 3, 4 and 8) plus the lesson debrief has a live implementation and a test.

### Report
Write `docs/reports/part-53-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-53/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 53.1–53.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (53.C1, 53.C2 and 53.C3 ticked).
- [ ] `docs/reports/part-53-report.md` is written (53.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 53: AI plans, daily briefings, weekly reviews, insights`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 54: Ask the Library, Simulator and Detector (live)** (`docs/prompts/part-54-ai-library-simulator-detector.md`). It depends on: 52, 45. Do not start it until Gibson says "Continue", "Next part" or "Start Part 54".
