# Part 72: Community backend: challenges, squads, partners, events

> **Stage:** F Mobile and later · **Depends on:** 71 · **Checklist:** Part 72 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement → Challenges (monthly with leaderboard), Brotherhood (accountability partners matched by goals; squads of 5 to 8); Business model (Pro: squads, partner, monthly live Q&A)
> **BUILD_PLAN.md:** §7 challenges, challenge_entries, squads, squad_members, partnerships, events

## Goal
Make the rest of the Brotherhood real:
- challenges with auto-progress from trackers and leaderboards
- squad assignment (5 to 8 men) and squad feeds
- accountability partner matching and check-ins
- events with tier-gated join links and reminders

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 72": the boxes you will tick
4. docs/PLAN.md → "Engagement and gamification"
5. docs/BUILD_PLAN.md §7
6. docs/QUESTIONS.md Q50
7. docs/reports/part-34-report.md and part-71-report.md

## Scope
In scope:
- the repository implementations
- the server jobs: monthly challenge creation from `content/challenges` (extend the content sync), auto-progress from tracker entries, squad assignment using `assignSquad` (core) through the service role, partner matching using `matchPartners`
- check-in notifications
- event reminders (email and push)
- the `challenges`, `squads`, `partner` and `events` flags set to wired

Out of scope: video hosting for the Q&A (an external link).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 72.1 Challenges
Content-defined monthly challenges are synced. Join and leave, and the opt-in to show on the leaderboard. Entries update automatically from matching tracker entries (a database trigger or the server action after the entry write; choose and document). The leaderboard query is indexed and anonymises opted-out members. A badge is awarded for the top 10% (through `awardXp` and the badges engine).

### 72.2 Squads
"Join a squad" enqueues the member. Assignment runs on demand and nightly: it fills existing squads under capacity by pillar focus and time zone, and creates new squads when 5 or more are waiting. Squad posts use the Part 71 repository with `squad_id`. Leaving frees the seat.

### 72.3 Partners
Matching runs on request using `matchPartners`. Both members must accept. Check-ins are templates plus a 280-character note (Q50), stored as notifications to the partner. Ending a partnership is immediate. Report and block are available.

### 72.4 Events
The admin creates events (extend the admin content manager with an Events tab). The join link is revealed by a server check of the tier, and only within 15 minutes of the start. Reminders go out 24 hours and 1 hour before, through email or push.

### 72.5 Flags
Set the flags to wired. Production shows these tabs.

## Acceptance criteria
1. Challenge progress updates from tracker entries automatically. The leaderboard anonymises opted-out members. The top 10% badge is awarded once (integration).
2. Squad assignment respects capacity from 5 to 8, and squad posts are visible only to members (pgTAP plus integration).
3. Partner matching requires mutual acceptance, and check-ins follow the Q50 limits (integration and e2e).
4. Event join links are hidden from ineligible tiers and outside the time window (integration). The reminders send at the right times (integration with fixed clocks).
5. Gating per tier is correct in Supabase mode (e2e free, core and pro).

## Tests to write
- Integration: the challenge auto-progress, squad assignment, partner flow and event link reveal.
- E2E (`@part72`, Supabase mode): join a challenge and see it on the leaderboard; pro squad join and post; partner accept and check-in.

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
Write a table in the report with one line for every task (72.1–72.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/brotherhood/challenges, /app/brotherhood/squads, /app/brotherhood/partner, /app/brotherhood/events

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 72` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm squads of 5 to 8 and goal-based partner matching from PLAN.md, with evidence.

### Report
Write `docs/reports/part-72-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-72/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 72.1–72.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (72.C1, 72.C2 and 72.C3 ticked).
- [ ] `docs/reports/part-72-report.md` is written (72.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 72: Community backend: challenges, squads, partners, events`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 73: Forge high-ticket backend** (`docs/prompts/part-73-forge-high-ticket.md`). It depends on: 63. Do not start it until Gibson says "Continue", "Next part" or "Start Part 73".
