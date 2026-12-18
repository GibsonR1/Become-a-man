# Part 48: Wire learning, programs, XP, badges and notifications

> **Stage:** D Backend and wiring · **Depends on:** 46 · **Checklist:** Part 48 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum (progress, programs); Engagement (XP, ranks, badges, notifications)
> **BUILD_PLAN.md:** §7 lesson_progress, program_enrollments, program_days, xp_events, user_badges, notifications; §7.2 award_xp

## Goal
Swap learning and progression to Supabase:
- lesson progress, reflections and completion
- program enrolments, days and missions from programs
- XP awarded **only on the server** through `award_xp`, with badge evaluation after each award event
- in-app notifications

Rank-ups and badges trigger the existing celebrations from real data.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 48": the boxes you will tick
4. docs/BUILD_PLAN.md §7.2 (award_xp), §7.4 rows, §11 item 3
5. docs/QUESTIONS.md Q04
6. docs/reports/part-20-report.md, part-21-report.md, part-32-report.md, part-39-report.md, part-46-report.md

## Scope
In scope:
- the Supabase ProgressRepository, ProgramRepository, GamificationRepository and NotificationRepository
- `lib/server-writes.ts` → `awardXp(userId, action, sourceId)`, which applies the core caps and then calls `award_xp`, then evaluates badges and inserts `user_badges` and notifications
- a daily program-missions job: on dashboard load, idempotent, per day
- flags set to wired

Out of scope: email and push (Parts 56 and 67).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 48.1 Progress and programs
Implement both repositories. Enrolment creates today's missions. Program day missions are created idempotently the first time the dashboard loads each local day (unique on `(user_id, date, source, source_id)`; add this constraint in a migration).

### 48.2 Server-side XP
- `awardXp()` checks the daily caps by querying today's `xp_events` of that reason, and is idempotent per `(reason, source_id)`. Add a unique partial index in a migration.
- It calls `award_xp`, runs `evaluateBadges()` on a compact state snapshot, inserts the new `user_badges`, and inserts the notifications for rank-up and badges.
- Action results include `{ rankUp, badgesEarned }` for the CelebrationHost.

### 48.3 Notifications
Implement the NotificationRepository (list, mark read, mark all read, unread count). The bell uses it.

### 48.4 Flags and contracts
Set the flags to wired for learn, programs, ranks, badges and notifications. Register the contract suites.

## Acceptance criteria
1. Completing a lesson twice awards XP once. Daily habit XP stops at the 50 cap (integration tests against the local stack).
2. Crossing a rank threshold returns `rankUp` and shows the celebration in Supabase mode (e2e with a user seeded near a threshold).
3. Earning a badge inserts `user_badges` once and creates a notification (integration test).
4. A member cannot insert `xp_events` or `user_badges` directly (pgTAP already covers this; add an e2e attempt through the client).
5. Program missions are created once per local day even with concurrent dashboard loads (integration test with parallel calls).
6. The contract suites pass on both sources. The journeys for upgrade (up to the lock) and the weekly review UI still pass in mock mode.

## Tests to write
- Integration: XP idempotency and caps; badge insertion; program missions concurrency.
- Contract: progress, programs, gamification and notifications.
- E2E (`@part48`, Supabase mode): complete a lesson, rank up and get a badge, see the notification.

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
Write a table in the report with one line for every task (48.1–48.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn, /app/learn/programs, /app/learn/progress, /app/profile/ranks, /app/profile/badges, /app/notifications

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 48` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm with code references that no client path can award XP.

### Report
Write `docs/reports/part-48-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-48/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 48.1–48.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (48.C1, 48.C2 and 48.C3 ticked).
- [ ] `docs/reports/part-48-report.md` is written (48.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 48: Wire learning, programs, XP, badges and notifications`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 49: Wire tools, journal and templates** (`docs/prompts/part-49-wire-tools-journal-templates.md`). It depends on: 46. Do not start it until Gibson says "Continue", "Next part" or "Start Part 49".
