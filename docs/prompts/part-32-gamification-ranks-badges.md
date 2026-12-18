# Part 32: Ranks, badges and share cards

> **Stage:** C Front end on mock data · **Depends on:** 17 · **Checklist:** Part 32 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement and gamification (Ranks Recruit → Patriarch earned by XP; Badges; rank-up animation; shareable badges and rank-ups formatted for Instagram stories)
> **BUILD_PLAN.md:** §4.3 ranks and badges routes; §5.3 RankBadge, BadgeMedal, ShareCard; §6.4 celebrate motion

## Goal
Make growth visible and shareable:
- the rank ladder with the XP rules
- the badge gallery
- the global rank-up celebration and badge-earned modal
- share images for rank-ups and badges in Instagram story format (1080×1920) and square

The badge-awarding rules engine lives in core.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 32": the boxes you will tick
4. docs/PLAN.md → "Engagement and gamification", "Growth loops" (shareable badges)
5. docs/BUILD_PLAN.md §4.3, §4.5 `/api/og/[kind]`, §6.4
6. docs/QUESTIONS.md Q04
7. docs/reports/part-17-report.md and part-06-report.md

## Scope
In scope:
- the badge rules engine in core (`evaluateBadges(events, state)`)
- the ranks and badges pages
- the RankUpCelebration and BadgeEarnedDialog, triggered from action results
- `/api/og/rank` and `/api/og/badge` with `next/og` (public, no secrets)
- share and download

Out of scope: server-side awarding on the real database (Part 48).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 32.1 Badge rules engine
`packages/core/src/gamification/badges.ts` defines rules as data: streak length, counts of an event type, tracker thresholds (for example a sum of 1,000 pushups across workout entries), lessons completed per pillar, and a goal completed with a tag (Debt Free = a money goal marked done with the debt tag). `evaluateBadges(state)` returns newly earned badge slugs. It covers every badge in `constants/badges.ts`, and each badge has a unit test.

### 32.2 /app/profile/ranks
The RankLadder: all six ranks with their thresholds, the current rank highlighted, locked ranks with "1,240 XP to go", and a table of XP rules from Q04 ("How to earn XP"). The XP history list comes from `xp_events`.

### 32.3 /app/profile/badges
A gallery of BadgeMedals (earned with the date, locked with the requirement text), filtered by All, Earned and Locked. A badge detail Dialog shows how to earn it and a Share button.

### 32.4 Celebrations
- Every action that returns `{ rankUp?, badgesEarned? }` (missions, habits, lessons, workouts, check-in) triggers a global `CelebrationHost` in AcademyShell.
- **RankUpCelebration** is a full-screen dialog: the new RankBadge with the celebrate animation (static fade with reduced motion), "You've risen to Warrior", a Share button and Continue.
- **BadgeEarnedDialog** works the same way, and queues if there are several.
- Celebrations are announced to screen readers and dismissible with Esc.

### 32.5 Share images
- `/api/og/[kind]` (rank, badge, man-score) takes signed query params (HMAC with `OG_SIGNING_SECRET`, so people cannot generate fake cards with arbitrary text). It renders a 1080×1920 story or 1200×1200 square image with the emblem, the rank or badge, the member's first name (optional, the member chooses), the date and the site URL.
- ShareCard shows a preview with "Download" and "Share" (the Web Share API with files where supported, otherwise download).

## Acceptance criteria
1. Every badge in constants has a rule and a passing unit test, including the plan's 30-Day Discipline, First Approach, 1,000 Pushups and Debt Free.
2. Completing an action that crosses an XP threshold shows the RankUpCelebration once. Reduced motion shows a static version (e2e with a seeded persona near a threshold).
3. Several badges earned at once queue one after another, each dismissible by Esc.
4. The ranks page shows all six ranks and the XP rules table from Q04.
5. `/api/og/rank` returns a 1080×1920 PNG for a valid signature, and 400 for an invalid one (e2e).
6. The share/download control works. The member chooses whether their name appears.
7. axe passes on both pages and on the celebration dialog in both themes.

## Tests to write
- Unit: every badge rule, the rank threshold crossing and OG signature sign/verify.
- Component: `CelebrationHost` queueing and `RankLadder`.
- E2E (`@part32`): trigger a rank-up; badge queue; OG signature checks; download.
- Accessibility: both pages plus the open celebration.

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
Write a table in the report with one line for every task (32.1–32.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/profile/ranks, /app/profile/badges

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 32` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: download each share image and check it at full size: text is legible, there is a safe area for Instagram UI at the top and bottom 250 px of the story, and there are no typos.

### Report
Write `docs/reports/part-32-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-32/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 32.1–32.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (32.C1, 32.C2 and 32.C3 ticked).
- [ ] `docs/reports/part-32-report.md` is written (32.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 32: Ranks, badges and share cards`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 33: Brotherhood: feed** (`docs/prompts/part-33-brotherhood-feed.md`). It depends on: 32. Do not start it until Gibson says "Continue", "Next part" or "Start Part 33".
