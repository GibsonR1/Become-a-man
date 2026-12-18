# Part 18: Dashboard custom layout and evening check-in

> **Stage:** C Front end on mock data · **Depends on:** 17 · **Checklist:** Part 18 in `docs/CHECKLIST.md`
> **PLAN.md:** Core features → The dashboard (custom layout: pin, hide, reorder); Key flows (Daily loop: evening check-in, streak saved); Tools (journal evening review)
> **BUILD_PLAN.md:** §5 (drag and drop rules), §6.7 item 4 (2.5.7 Dragging Movements), §7 dashboard_layouts

## Goal
Let members make the dashboard their own (pin, hide and reorder cards, saved per member, with keyboard and button alternatives to drag), and build the evening check-in that closes the daily loop:
- mood and energy
- wins
- tomorrow's intention
- saving the streak and writing a journal entry

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 18": the boxes you will tick
4. docs/PLAN.md → "The dashboard" (custom layout), "Key flows" item 2 (daily loop), "Tools" (journal: evening review)
5. docs/BUILD_PLAN.md §6.7 item 4, §7 (dashboard_layouts, journal_entries kind check_in)
6. docs/reports/part-17-report.md

## Scope
In scope:
- edit-layout mode with @dnd-kit (pointer and keyboard sensors) plus move up/down buttons, and pin, hide and restore
- the layout persistence action
- `/app/check-in` with its save action creating a `check_in` journal entry and logging the check-in streak
- the reminder banner on the dashboard after 6 pm

Out of scope: push and email reminders (Parts 56 and 67).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 18.1 Layout model
`DashboardLayout` in core holds cards (id, visible, pinned, order). `normalizeLayout(saved, available)` adds new cards and drops removed ones. Pinned cards always come first, in their own order. Card ids are `today`, `man-score`, `briefing`, `streaks`, `continue-learning`, `rank`, plus `faith` and `business` quick cards: Faith shows the faith log summary and streak if faith is visible, and Business shows the money tracker and career track progress. Both cards come from the plan's "hide Faith or pin Business" example.

### 18.2 Edit-layout mode
- A "Customize" button enters edit mode. Each card shows a drag handle (IconButton "Reorder <card>"), Move up and Move down buttons, a Pin toggle (`aria-pressed`) and a Hide button.
- Hidden cards go to a "Hidden cards" tray with Restore buttons.
- Done and Cancel buttons, plus "Reset to default".
- Keyboard sensor: Space picks up, arrows move, Space drops and Esc cancels, with screen-reader announcements through dnd-kit's `announcements`.

### 18.3 Persist the layout
The `saveDashboardLayout` action validates and saves the layout, with optimistic UI and rollback. The layout is applied on the server render, so there is no flash of the default order.

### 18.4 /app/check-in
- A full-page form, or a dialog route on desktop:
  1. How was today? (mood 1 to 5 with labelled faces plus text labels)
  2. Energy 1 to 5
  3. One win (text)
  4. What got in the way? (optional)
  5. Tomorrow's one intention (text)
  6. A gratitude line (optional)
- Saving creates a `check_in` journal entry, logs today as a check-in day (streak), awards XP for the journal entry (capped per Q04), and redirects to `/app` with a "Streak saved — 12 days" toast.
- If already checked in today, show the entry with an "Edit" option.

### 18.5 Reminder banner
After 6 pm local time, if there is no check-in today, the dashboard shows a dismissible Alert (info): "Close the day: 2-minute check-in." It is dismissible for the day (cookie).

## Acceptance criteria
1. Members can hide, restore, pin and reorder cards with a pointer, with the keyboard (dnd keyboard sensor) **and** with Move up and Move down buttons, without needing to drag (e2e covers all three).
2. The layout persists across reloads and renders server-side in the saved order, with no flash.
3. Pinned cards always render first. Reset restores the default order with nothing hidden.
4. Faith quick card is only available when faith is visible. The Business card is available to all.
5. The check-in validates required fields, saves a journal entry of kind `check_in`, updates the check-in streak and shows the toast. Re-opening shows the saved entry for editing.
6. The reminder banner shows after 18:00 in the member's time zone only when not checked in, and stays dismissed for the day (unit test of the time logic with time zones, plus e2e with a mocked clock).
7. Drag operations are announced to screen readers (component test on the announcements).
8. axe passes on `/app` in edit mode and on `/app/check-in`, in both themes.

## Tests to write
- Unit: `normalizeLayout` (new, removed and pinned cards) and the reminder time logic.
- Component: `DashboardEditor.test.tsx` (move buttons, pin, hide, restore, reset, announcements) and `CheckInForm.test.tsx`.
- E2E (`@part18`): customise by buttons and keyboard; persistence; check-in flow and streak toast; banner timing.
- Accessibility: edit mode and check-in.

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
Write a table in the report with one line for every task (18.1–18.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app, /app/check-in

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 18` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: screenshot edit mode at 375 and 1280. Confirm the controls do not crowd the cards on mobile; the touch targets stay at 44 px or more.

### Report
Write `docs/reports/part-18-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-18/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 18.1–18.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (18.C1, 18.C2 and 18.C3 ticked).
- [ ] `docs/reports/part-18-report.md` is written (18.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 18: Dashboard custom layout and evening check-in`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 19: Learn: pillars and tracks** (`docs/prompts/part-19-learn-browse.md`). It depends on: 09. Do not start it until Gibson says "Continue", "Next part" or "Start Part 19".
