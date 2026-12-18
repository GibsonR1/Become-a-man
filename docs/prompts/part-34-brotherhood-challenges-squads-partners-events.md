# Part 34: Brotherhood: challenges, squads, partners and events

> **Stage:** C Front end on mock data · **Depends on:** 33 · **Checklist:** Part 34 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement → Challenges (monthly community challenges with a leaderboard), Brotherhood (accountability partners matched by goals, squads of 5 to 8 men); Business model (Pro: squads, accountability partner, monthly live Q&A)
> **BUILD_PLAN.md:** §4.3 challenges, squads, partner, events routes

## Goal
Build the rest of the Brotherhood on mock data:
- monthly **Challenges** with join, log progress and a leaderboard (Core)
- **Squads** of 5 to 8 men with a squad feed (Pro)
- **Accountability partner** matching by goals with check-ins (Pro)
- **Events**, including the monthly live Q&A (Pro)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 34": the boxes you will tick
4. docs/PLAN.md → "Engagement and gamification" (Challenges, Brotherhood), Business model (Community row)
5. docs/BUILD_PLAN.md §4.3, §7 (challenges, challenge_entries, squads, squad_members, partnerships, events)
6. docs/reports/part-33-report.md

## Scope
In scope:
- the five routes
- `matchPartners(candidate, pool)` and `assignSquad(member, squads)` in core, as deterministic, testable rules
- join, log and leave actions
- the squad feed reusing PostCard

Out of scope: real matching jobs and notifications (Part 72), and video call hosting (links only).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 34.1 Challenges
- `/app/brotherhood/challenges` shows the current, upcoming and past ChallengeCards (title, metric, dates, participants).
- The detail page has a description, Join and Leave, "Log progress" (a value for the metric, or auto-filled from the matching tracker where possible, for example pushups from workouts), and a **Leaderboard**: a table of rank, name, rank badge and value, highlighting the member's own row, with a "Show my position" link.
- Leaderboards show only participants who opted in to being shown (a toggle on join); others appear as "Anonymous member".

### 34.2 Squads (Pro)
- `/app/brotherhood/squads`: My squad (name, goal, pillar, 5 to 8 members, the squad feed using the PostCard composer scoped to the squad, and a weekly squad check-in prompt) or "Join a squad", which uses `assignSquad` by pillar focus, time zone and goals, with a preview.
- `/app/brotherhood/squads/[id]` is the detail view.
- Leaving a squad asks for confirmation.

### 34.3 Accountability partner (Pro)
`/app/brotherhood/partner`:
- MatchPreferences: goals or pillars to focus on, time zone, and check-in frequency.
- "Find a partner" shows a match preview from `matchPartners`, with shared goals and a score explanation. Accept or skip.
- After matching, a PartnerCard shows each partner's streaks, a "Send a check-in" quick message with templates ("Did you train today?"), and End partnership.
- Messaging is limited to check-in templates plus a short note (280 characters) to keep it safe and focused. There are no open DMs (docs/QUESTIONS.md Q50).

### 34.4 Events
`/app/brotherhood/events` shows EventCards (title, date and time in the member's time zone, tier). The monthly live Q&A is Pro. The join link is shown only to eligible tiers, near the start time, and only to logged-in members. "Add to calendar" downloads an `.ics` file.

### 34.5 Gating
Challenges are Core. Squads, partner and the live Q&A are Pro. Lower tiers see LockedOverlays with UpgradePrompts.

## Acceptance criteria
1. Join a challenge, log progress, see the leaderboard with the member's own row highlighted. Opted-out members show as anonymous (e2e).
2. `matchPartners` and `assignSquad` are deterministic and respect capacity (5 to 8) and time-zone windows (unit tests).
3. A Pro member can join a squad, post in the squad feed (visible only to squad members in mock) and leave with confirmation.
4. Partner matching shows a reason for the match. Check-ins are limited to templates plus 280 characters.
5. Event times show in the member's time zone. The `.ics` download is valid (unit test parses it). Join links are hidden from ineligible tiers.
6. Gating per tier is correct for every route (e2e free, core and pro).
7. axe passes on all routes in both themes. Leaderboard tables are semantic with captions.

## Tests to write
- Unit: `matchPartners`, `assignSquad`, `.ics` generation and the leaderboard anonymisation.
- Component: `Leaderboard` (own row highlight, anonymous) and `PartnerCard`.
- E2E (`@part34`): challenge flow as core; squad and partner as pro; locks for free and core.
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
Write a table in the report with one line for every task (34.1–34.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/brotherhood/challenges, /app/brotherhood/challenges/[slug], /app/brotherhood/squads, /app/brotherhood/partner, /app/brotherhood/events

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 34` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm partner messaging follows docs/QUESTIONS.md Q50 (templates plus a 280-character note, no open DMs).

### Report
Write `docs/reports/part-34-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-34/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 34.1–34.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (34.C1, 34.C2 and 34.C3 ticked).
- [ ] `docs/reports/part-34-report.md` is written (34.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 34: Brotherhood: challenges, squads, partners and events`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 35: Profile and settings** (`docs/prompts/part-35-profile-settings-privacy.md`). It depends on: 32. Do not start it until Gibson says "Continue", "Next part" or "Start Part 35".
