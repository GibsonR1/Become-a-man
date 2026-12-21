# Part 14: Man Score quiz and waitlist

> **Stage:** C Front end on mock data · **Depends on:** 10 · **Checklist:** Part 14 in `docs/CHECKLIST.md`
> **PLAN.md:** Growth loops (Man Score quiz lead magnet); Phased roadmap (Phase 0 gate: 200 waitlist emails); Personalization (self-assessment)
> **BUILD_PLAN.md:** §4.1 /man-score, /man-score/quiz, /man-score/results, /waitlist

## Goal
Build the top-of-funnel lead magnet:
- a public Man Score quiz (12 quick questions across the six pillars)
- a results page with the hexagon, the weakest pillar and an email capture
- the pre-launch `/waitlist` page

Phase 0's gate is 200 waitlist emails, so this must be shareable, fast and convincing. Results carry into signup.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 14": the boxes you will tick
4. docs/PLAN.md → "Growth loops", "Phased roadmap" (Phase 0), "The Man Profile" (self-assessment row)
5. docs/BUILD_PLAN.md §4.1, §8 (LeadRepository)
6. docs/QUESTIONS.md Q31 (scoring), Q45 (LAUNCH_MODE)
7. docs/reports/part-10-report.md

## Scope
In scope: the four routes, the quiz question bank in core, quiz scoring (reusing `scoring/`), carrying results into signup, a results share card, and the waitlist with a counter from the mock LeadRepository.
Out of scope: Kit sync and real lead storage (Part 56), and real OG share images (basic here, polished in Part 74).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 14.1 Question bank
`packages/core/src/quiz/man-score-quiz.ts` holds 12 statements, 2 per pillar, each rated 1 to 10 (for example Mind: "I can stay calm and think clearly under pressure."). The questions are written in plain, respectful language.

`quizToPillarScores(answers)` returns 0 to 100 per pillar, consistent with onboarding's `startingPillarScores`, and is unit tested.

### 14.2 /man-score landing
A Hero ("What's your Man Score?"), a sample HexagonChart labelled "Example", "12 questions · 2 minutes · free", a CTA to `/man-score/quiz`, and what you get.

### 14.3 /man-score/quiz
- QuizStepper: one statement per screen with a RatingScale. Back and next. Keyboard friendly: a number key from 1 to 9 or 0 for 10 selects an answer, documented on screen with Kbd.
- Answers are stored in sessionStorage.
- Progress text reads "Question 4 of 12".
- On the last question, show "See my Man Score".

### 14.4 /man-score/results
- The Man Score number (large, `tabular-nums`), the HexagonChart, and a short strongest/weakest pillar explanation with the pillar's first free track as "Start here".
- An EmailCaptureForm ("Get your full breakdown and a free 7-day plan"). It calls the mock `leads.create({ source: "man_score", quizResult })`.
- A "Join free and keep your score" CTA that passes the result to signup through sessionStorage. Part 16 uses it to prefill the self-assessment.
- A ShareCard preview with a "Download image" button, generated client-side from SVG to PNG; Part 74 upgrades it to `next/og`.
- With no answers stored, redirect to `/man-score/quiz`.

### 14.5 /waitlist
- The pitch, an EmailCaptureForm (`source=waitlist`) and a counter ("Join 137 men already waiting", read from the LeadRepository count; hidden if the count is under 25 so it never looks empty).
- On success, show the confirmation and the social links ("Follow the build").
- Add `noindex` when `LAUNCH_MODE=open`.

## Acceptance criteria
1. The quiz has exactly 12 questions, 2 per pillar. Each answer is required to continue.
2. Results compute the same pillar scores as `startingPillarScores` for equal inputs (unit test).
3. Refreshing mid-quiz keeps the answers. Visiting results with no answers redirects to the quiz.
4. Keyboard: numbers 1 to 9 and 0 select ratings, and Enter goes to the next question (e2e).
5. The email capture validates, shows success and error states, and stores a lead with the quiz result in the mock store (e2e reads it through a dev endpoint or the repository).
6. The waitlist counter is hidden when the count is under 25.
7. The share image downloads as a PNG (e2e checks the download event).
8. No horizontal scroll at 375. axe passes on all four routes in both themes.

## Tests to write
- Unit: the question bank shape and `quizToPillarScores`.
- Component: QuizStepper keyboard handling; results with and without answers.
- E2E (`@part14`): full quiz → results → email capture; waitlist submit; counter rule; download.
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
Write a table in the report with one line for every task (14.1–14.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /man-score, /man-score/quiz, /man-score/results, /waitlist

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 14` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: time yourself completing the quiz on a 375 px emulation. It should take under 2 minutes; note the time in the report.

### Report
Write `docs/reports/part-14-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-14/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 14.1–14.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (14.C1, 14.C2 and 14.C3 ticked).
- [ ] `docs/reports/part-14-report.md` is written (14.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 14: Man Score quiz and waitlist`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 15: Auth screens (mock)** (`docs/prompts/part-15-auth-screens.md`). It depends on: 09. Do not start it until Gibson says "Continue", "Next part" or "Start Part 15".
