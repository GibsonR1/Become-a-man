# Part 60: Accessibility audit

> **Stage:** E Launch readiness · **Depends on:** 59 · **Checklist:** Part 60 in `docs/CHECKLIST.md`
> **PLAN.md:** Brand → Design rules (Accessible: contrast AA or better, keyboard navigation, captions on every video)
> **BUILD_PLAN.md:** §6.7 (all 14 rules), §10 (axe)

## Goal
A full WCAG 2.2 AA audit of the whole product:
- automated axe in three browsers
- manual keyboard and screen-reader passes on the key journeys
- zoom and reflow, reduced motion and forced colours
- a written conformance report

Every issue found is fixed in this part.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 60": the boxes you will tick
4. docs/BUILD_PLAN.md §6.7, §10
5. docs/PLAN.md → "Design rules" (Accessible)
6. Skills: `.claude/skills/web-design-guidelines`, `ui-ux-pro-max:ui-ux-pro-max`
7. docs/reports/stage-c-signoff.md and part-59-report.md

## Scope
In scope:
- Firefox and WebKit projects added to Playwright for the a11y sweep
- manual audits of the journeys, fixes, and `docs/accessibility.md` (the conformance statement)
- a public accessibility statement page at `/legal/accessibility`, added to the legal set

Out of scope: new features.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 60.1 Automated sweep
Run axe across every registry route, persona and key state (dialogs open, errors shown, empty states) in Chromium, Firefox and WebKit, in both themes. Fix every violation.

### 60.2 Keyboard
Walk the six journeys keyboard-only. Check focus order, visible focus, no traps, skip links, Esc behaviour, the drag alternatives, and focus not obscured by sticky bars (2.4.11). Write a table of issues and fixes.

### 60.3 Screen reader
Use NVDA or VoiceOver if Gibson can run them (request his machine with the computer tools if needed). Otherwise, review with the accessibility tree from Playwright's `ariaSnapshot` for each key screen. Check the names, roles and states of the hexagon, charts, habit grid, chat log, celebrations and crisis panel.

### 60.4 Reflow and zoom
At 320 CSS px wide (1280 at 400% zoom) there is no two-dimensional scrolling except for data tables, charts and the hexagon. Text spacing overrides (1.4.12) don't break layouts (an e2e test injects the WCAG text-spacing CSS and screenshots). 200% text zoom is fine.

### 60.5 Motion and colour
Reduced motion is honoured everywhere: sweep pages with emulation and check `getAnimations().length === 0` except allowed fades. Forced colours (Windows high contrast emulation): focus, buttons, charts and icons stay visible.

### 60.6 Media and content
Every video has captions and a transcript. Every image has a correct alt (decorative ones use `alt=""`). Link text makes sense out of context. Page language and titles are set.

### 60.7 Statement
`docs/accessibility.md` records the conformance level (WCAG 2.2 AA), the methods, known exceptions with dates, and the contact. Publish the summary at `/legal/accessibility`.

## Acceptance criteria
1. Zero axe violations on every registry route in Chromium, Firefox and WebKit, in both themes and key states.
2. All six journeys can be completed keyboard-only. The report includes the issue table with every item fixed.
3. No reflow failures at 320 px except the documented exemptions (tables and charts).
4. Reduced motion yields no running animations beyond the allowed fades (e2e sweep).
5. Every video has captions and a transcript (content check script over the lesson frontmatter and the Mux tracks).
6. `docs/accessibility.md` and `/legal/accessibility` exist.

## Tests to write
- E2E: the three-browser a11y sweep, the reflow sweep at 320, the text-spacing sweep and the reduced-motion animation sweep.
- Script: the captions coverage check in `content:check`.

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
Write a table in the report with one line for every task (60.1–60.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: all

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 60` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3 is the manual audit itself. Allow time for it and record the evidence for every journey.

### Report
Write `docs/reports/part-60-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-60/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 60.1–60.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (60.C1, 60.C2 and 60.C3 ticked).
- [ ] `docs/reports/part-60-report.md` is written (60.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 60: Accessibility audit`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 61: Security and privacy review** (`docs/prompts/part-61-security-privacy-review.md`). It depends on: 60. Do not start it until Gibson says "Continue", "Next part" or "Start Part 61".
