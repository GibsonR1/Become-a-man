# Part 05: Layout, overlay and feedback primitives

> **Stage:** B Design system · **Depends on:** 04 · **Checklist:** Part 05 in `docs/CHECKLIST.md`
> **PLAN.md:** Brand and design direction (design system, "one primary action per screen", accessible)
> **BUILD_PLAN.md:** §5.2 Layout, overlay and feedback primitives, §6.4 Motion, §6.7

## Goal
Complete the primitive layer with surfaces, overlays and feedback:
- Card, Dialog, Sheet, DropdownMenu, Popover, Tabs, Accordion
- Toast, Alert (including the crisis tone), ProgressBar, Separator, Table/DataTable, Pagination
- EmptyState, ErrorState, LoadingState
- layout helpers and PageHeader

Every later screen's loading, empty and error states come from here.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 05": the boxes you will tick
4. docs/BUILD_PLAN.md §5.2, §6.3 (radius, shadows, z-index), §6.4 (motion), §6.7, §6.8 (voice for empty and error copy)
5. docs/reports/part-04-report.md
6. Skill: `ui-ux-pro-max:ui-styling`

## Scope
In scope: every component in BUILD_PLAN §5.2, styleguide sections for each, and component tests.
Out of scope: patterns (Parts 06 and 07), shells (Part 09) and data fetching.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 05.1 Surfaces and layout helpers
- **Card**: variants flat, raised, outlined and interactive (the whole card is one link via `asChild`, with focus and hover states, and selected).
- **Container**: max widths 1200 and 1440, with page gutters of 16, 24 and 32 px.
- **Stack** and **Grid**: typed `gap` and `cols` props tied to space tokens.
- **Separator.**
- **PageHeader**: `h1`, description, actions slot and optional breadcrumb `nav`.

### 05.2 Overlays
- **Dialog**: Radix. Required `title` and `description` (a visually hidden description is allowed). Focus trap, Esc to close and focus return. An `alert` variant for destructive confirms, with Cancel focused first. On mobile, below 768 px, it becomes full-width at the bottom.
- **Sheet**: right, left or bottom. The bottom variant is used for mobile menus.
- **DropdownMenu**: items, groups, disabled items, a destructive item and keyboard type-ahead.
- **Popover.**
- Motion uses the §6.4 durations; with reduced motion, overlays fade only.

### 05.3 Navigation in place
- **Tabs**: underline and pill styles, roving tabindex with arrow keys, and optional URL sync through a `value` and `onValueChange` that the caller connects to search params.
- **Accordion**: single or multiple.
- **Pagination**: previous and next with labels, page links, `aria-current="page"`, and first and last disabled at the ends.

### 05.4 Feedback
- **Toast**: sonner `Toaster` in a `Toasts` wrapper. Tones success, error, info and **xp** (a bronze toast with "+20 XP" and a mono number used later for XP). Errors persist until dismissed. The toaster region has an accessible label.
- **Alert/Callout**: tones info, success, warning and danger, plus **crisis**. The crisis tone always has high contrast and no motion, cannot be dismissed, and uses `role="alert"`.
- **ProgressBar**: determinate with a label and value text, plus indeterminate.

### 05.5 State components
- **EmptyState(icon, title, body, action)**: default and compact.
- **ErrorState(title, body, onRetry)**: compact, default and full-page. Retry shows a loading state. The default copy follows §6.8: "We couldn't load this. Check your connection and try again."
- **LoadingState(label, skeleton)**: wraps Skeletons with `aria-busy` and an sr-only label.

Write copy guidelines for these in the styleguide.

### 05.6 Table and DataTable
- **Table**: semantic `table` with caption support.
- **DataTable**: columns, sortable headers (`aria-sort`), compact and comfortable density, pagination, and built-in loading (skeleton rows), empty (EmptyState) and error (ErrorState) states.
- On mobile, the table scrolls inside its container with a visible scroll hint, never the page. Optionally a stacked card layout via a `mobile="cards"` prop.

### 05.7 Styleguide sections
Add a section for every component in every state, with interactive demos: open the dialog, trigger each toast tone, and so on. Include a "States" section showing loading, empty and error side by side for a card, a list and a table.

## Acceptance criteria
1. Every component in BUILD_PLAN §5.2 exists, is exported, and is shown on `/styleguide` in every listed variant and state.
2. Dialog: opening moves focus inside, Tab is trapped, Esc closes, and focus returns to the trigger (e2e).
3. Sheet bottom at 375 px and Dialog at 375 px have no horizontal overflow and keep a close button of at least 44×44.
4. Tabs and DropdownMenu support arrow-key navigation and type-ahead (e2e).
5. A toast of each tone is announced in a live region. Error toasts persist until dismissed.
6. The crisis Alert has `role="alert"` and no dismiss button, and animates nothing even with motion enabled.
7. DataTable shows skeleton rows while loading, an EmptyState with no rows, and an ErrorState with retry on error. Sorting updates `aria-sort`.
8. axe passes on `/styleguide` in both themes, including the dialog and sheet in their open states (scan while open).
9. Under reduced motion, overlays use an opacity fade of 120 ms or less only.

## Tests to write
- Component: one test file per component. Key cases:
  - `Dialog.test.tsx`: focus trap and return, and the alert variant focusing Cancel
  - `Tabs.test.tsx`: arrow keys
  - `DataTable.test.tsx`: sort, empty, error and loading
  - `Toast.test.tsx`: tones and persistence
  - `Alert.test.tsx`: crisis has no dismiss
  - `Pagination.test.tsx`: aria-current and the disabled ends
- E2E (`@part05`): dialog focus behaviour, sheet at 375, tabs keyboard, axe with overlays open.
- Accessibility: the styleguide sweep in both themes, plus open-state scans.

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
Write a table in the report with one line for every task (05.1–05.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 05` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: screenshot the open Dialog and the bottom Sheet at 375 and 1280 in both themes and add them to the key set.

### Report
Write `docs/reports/part-05-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-05/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 05.1–05.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (05.C1, 05.C2 and 05.C3 ticked).
- [ ] `docs/reports/part-05-report.md` is written (05.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 05: Layout, overlay and feedback primitives`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 06: Progress and gamification patterns** (`docs/prompts/part-06-patterns-progress-gamification.md`). It depends on: 05. Do not start it until Gibson says "Continue", "Next part" or "Start Part 6".
