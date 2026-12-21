# Part 16: Onboarding: Man Profile quiz and plan reveal

> **Stage:** C Front end on mock data · **Depends on:** 15 · **Checklist:** Part 16 in `docs/CHECKLIST.md`
> **PLAN.md:** Personalization and AI → The Man Profile (all inputs); Key flows (onboarding quiz, personal plan revealed); AI features 2 (plan generator, revealed here as a preview)
> **BUILD_PLAN.md:** §4.2 onboarding routes, §9 forms (RHF + Zod, sessionStorage draft)

## Goal
Build the 5 to 8 minute onboarding that creates the Man Profile:
- one question per screen with a progress bar, covering every input in the plan's Man Profile table
- the starting pillar scores and Man Score, computed and saved
- a personal plan reveal screen (a starting Man Score, the weakest pillar and a first-week preview from a rules-based plan; Part 53 upgrades it with AI)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 16": the boxes you will tick
4. docs/PLAN.md → "The Man Profile (member inputs)" table, every row; "Key flows" item 1
5. docs/BUILD_PLAN.md §4.2, §9, §7 man_profile columns
6. docs/QUESTIONS.md Q05 (faith opt-in), Q15 (wording), Q31 (scores)
7. docs/reports/part-15-report.md and part-14-report.md (the quiz carry-over)

## Scope
In scope:
- `/onboarding/[step]` and `/onboarding/plan`
- the onboarding schema and step config
- the save action
- a rules-based starter plan in core (`buildStarterPlan(profile)`)
- the editable profile form component, reused in Part 35

Out of scope: the AI plan generator (Part 53) and real persistence (Part 46).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 16.1 Step config
`features/onboarding/steps.ts` is a typed list of steps. Each has an id, a title, the field(s), the component type, `optional` and a `showIf`. Steps in order:
1. Welcome and what to expect ("About 6 minutes. You can change everything later.")
2. Life stage: age range, student or working, relationship status (single, dating, married) and father yes/no
3. Self-assessment: rate yourself 1 to 10 in each pillar, six RatingScales on one screen, each with the pillar's description. This step is prefilled from the Man Score quiz if available, with a note saying so.
4. Goals: body goal, income goal, relationship goal and 1-year vision (short text fields with examples)
5. Faith: the six options from the plan; "prefer not to say" is the default focus, not preselected
6. Role models: a Combobox multi-select from the library role models plus "Add your own"
7. Ideal partner: values, lifestyle, faith and family plans (optional, skippable, respectful copy). Shown when single or dating.
8. Career path: the plan's options
9. Skills to build: multi-select chips plus custom
10. Coaching style: Drill sergeant, Older brother, Mentor or Stoic, each with a sample coach line so the member hears the tone
11. Time per day: 10, 20, 45 or 60+ minutes
12. Review: a summary of all answers with Edit links back to each step

### 16.2 Onboarding UI
- `/onboarding/[step]` uses QuizStepper and ProgressBar ("Step 4 of 12"), Back and Continue, and a Skip button on optional steps.
- Each step validates its fields with the partial schema. Focus moves to the step heading on navigation, and to the first error on failure.
- A draft is kept in sessionStorage. Deep-linking to a later step without the earlier required data redirects to the first incomplete step.

### 16.3 Save onboarding
The Review step's "Build my plan" calls `completeOnboarding` (a server action):
1. validate the full `ManProfileSchema`
2. save the Man Profile
3. compute `startingPillarScores` and save them for this week
4. set `faith_visible` from the faith answer
5. seed the dashboard layout defaults
6. create 3 starter habits and today's missions from `buildStarterPlan`
7. mark onboarding complete

Then redirect to `/onboarding/plan`.

### 16.4 Starter plan
`packages/core/src/plan/starter-plan.ts` has `buildStarterPlan(profile)`, which is deterministic. It returns:
- a 7-day plan focused on the weakest pillar plus Discipline basics
- daily missions sized to minutes-per-day (10 minutes means 1 mission, 20 means 2, 45 means 3, 60 means 4)
- recommended first tracks: free tracks only for Free
- the 7-Day Reset enrollment suggestion

It is unit tested for every minutes value and weakest pillar.

### 16.5 /onboarding/plan reveal
- "Your starting Man Score: 54" with HexagonChart (full, animated unless reduced motion is on).
- The weakest pillar callout, and "Your first week" listing the 7 days with focus and missions.
- Recommended tracks and the coaching style preview line.
- CTA "Go to today", and "Upgrade to get the full 30-day plan" for Free members, which is informational.
- If a plan was chosen on pricing (Part 15 cookie), show "Finish setting up Core" (a link to `/app/upgrade?plan=…`).

### 16.6 Reusable ManProfileForm
Export the step fields as a reusable `ManProfileForm`, a single long form grouped by section, for Part 35's edit page.

## Acceptance criteria
1. Every row of the PLAN.md Man Profile table is collected by a step. The report includes a mapping table from row to step.
2. Exactly one question group per screen, with a visible progress bar and the text "Step N of 12".
3. Optional steps can be skipped; required ones cannot. Validation errors are announced and focus moves correctly (e2e).
4. A refresh mid-onboarding keeps the answers. Deep links to later steps redirect to the first incomplete step.
5. Completing onboarding saves the profile, the starting scores (equal to `startingPillarScores` of the answers), 3 starter habits and today's missions (e2e checks the dashboard data through the repository).
6. Faith "not religious" or "prefer not to say" sets faith content hidden (test).
7. The ideal-partner step appears only for single or dating members.
8. The coaching style options each show a sample line in that tone.
9. At 375 px, every step fits without horizontal scroll, and the six-slider self-assessment step is usable with keyboard and touch.
10. axe passes on a representative step of each component type, the review step and the plan page, in both themes.

## Tests to write
- Unit: `buildStarterPlan` (table-driven); the step config integrity (every Man Profile field is covered exactly once); the partial schemas.
- Component: `OnboardingStep.test.tsx` (skip, validation, focus management).
- E2E (`@part16`): the full onboarding as the `new` persona → plan reveal → dashboard; refresh resilience; quiz prefill.
- Accessibility: steps 2, 3, 6 and 12, plus the plan page.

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
Write a table in the report with one line for every task (16.1–16.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /onboarding/1, /onboarding/plan

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 16` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: time a full run-through. It must fit the plan's "5 to 8 minute" target when answering normally. Note the time in the report.

### Report
Write `docs/reports/part-16-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-16/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 16.1–16.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (16.C1, 16.C2 and 16.C3 ticked).
- [ ] `docs/reports/part-16-report.md` is written (16.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 16: Onboarding: Man Profile quiz and plan reveal`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 17: Dashboard core cards** (`docs/prompts/part-17-dashboard-core-cards.md`). It depends on: 16. Do not start it until Gibson says "Continue", "Next part" or "Start Part 17".
