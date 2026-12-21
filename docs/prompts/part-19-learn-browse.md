# Part 19: Learn: pillars and tracks

> **Stage:** C Front end on mock data · **Depends on:** 09 · **Checklist:** Part 19 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum architecture (Pillar → Track → Level → Lesson; three levels; free Foundation); Site map → Learn
> **BUILD_PLAN.md:** §4.3 learn routes, §5.3 LessonCard, TrackCard, LockedOverlay

## Goal
Build the logged-in curriculum browser:
- the Learn home (active tracks, pillars, recommended tracks by profile)
- pillar pages
- track pages with levels, lessons, progress and tier locks

Personalization changes the **order** things appear in, never what is visible (Q16).

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 19": the boxes you will tick
4. docs/PLAN.md → "Curriculum architecture", "Personalization and AI" (first paragraph)
5. docs/BUILD_PLAN.md §4.3 learn rows
6. docs/QUESTIONS.md Q02, Q15, Q16
7. docs/reports/part-11-report.md (public curriculum pages) and part-17-report.md

## Scope
In scope: the three routes, `rankTracksForProfile(profile, tracks)` in core, and progress display, locks and upgrade prompts.
Out of scope: the lesson page (Part 20) and programs (Part 21).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 19.1 Personalised ordering
`packages/core/src/personalize/rank-tracks.ts` has `rankTracksForProfile(profile, tracks, progress)`. It orders by:
1. in-progress tracks
2. the weakest pillar's tracks
3. tracks matching goals, career path and skills (keyword map)
4. free tracks first for Free members
5. the default order

It never filters. Faith tracks keep their place in the Spirit pillar but are labelled as faith content; the member's faith visibility only affects recommendation emphasis. It is unit tested.

### 19.2 /app/learn
- A "Continue" row: in-progress tracks with ProgressRing and the next lesson.
- "Recommended for you": the top 6 from `rankTracksForProfile`, with a reason chip ("Your weakest pillar", "Matches your career goal").
- A PillarGrid with per-pillar progress.
- A Programs teaser (links to Part 21).
- Empty state for nothing started: "Start with one track. We suggest Discipline and responsibility."

### 19.3 /app/learn/[pillar]
The pillar header with its progress, and a TrackCard list (ordered by `rankTracksForProfile` within the pillar) showing Free badges, locked states for tiers and "Coming soon" status badges for tracks with no lessons.

### 19.4 /app/learn/[pillar]/[track]
- TrackHeader (progress, lessons done of total).
- A LevelAccordion with Foundation, Builder level and Master level, each listing LessonCards with state. Locked lessons show the required tier via LockedOverlay on the level, plus an UpgradePrompt with the "what you gain" bullets.
- "Next up" button to the next incomplete unlocked lesson.
- Master level notes that it includes live calls and mentor review, from the plan, shown as a status.

### 19.5 Gating
Gating comes from `can(tier, "lesson:<level>")` plus each lesson's `tierRequired`, computed on the server and passed as props. Free members see Foundation lessons of the 6 free tracks unlocked, and everything else locked but visible (titles only).

## Acceptance criteria
1. Free sees Foundation lessons of the 6 free tracks unlocked, and every other lesson locked with an UpgradePrompt. Core sees every Foundation and Builder level lesson unlocked. Pro also sees Master bonus content (e2e per persona).
2. Ordering puts in-progress tracks first, then the weakest pillar's tracks. No track is ever hidden by personalization (unit test: output length equals input length).
3. Reason chips explain each recommendation in plain words.
4. Locked content cannot be focused (inert), and the UpgradePrompt can.
5. Progress rings and counts match the mock progress data.
6. Empty states render for a member with no progress. Loading and error states use the section boundaries.
7. No horizontal scroll at 375. axe passes on all three routes for free and core, in both themes.

## Tests to write
- Unit: `rankTracksForProfile` (ordering, never filters) and the gating helper.
- Component: `LevelAccordion` locked rendering.
- E2E (`@part19`): free vs core vs pro gating; "Next up" navigation; empty state.
- Accessibility: all three routes.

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
Write a table in the report with one line for every task (19.1–19.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn, /app/learn/[pillar], /app/learn/[pillar]/[track]

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 19` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the gating table (tier × level × free track) in the report, matched against the PLAN.md Business model.

### Report
Write `docs/reports/part-19-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-19/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 19.1–19.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (19.C1, 19.C2 and 19.C3 ticked).
- [ ] `docs/reports/part-19-report.md` is written (19.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 19: Learn: pillars and tracks`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 20: Lesson page (five parts)** (`docs/prompts/part-20-lesson-page.md`). It depends on: 19. Do not start it until Gibson says "Continue", "Next part" or "Start Part 20".
