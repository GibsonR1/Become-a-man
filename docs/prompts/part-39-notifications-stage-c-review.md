# Part 39: Notifications centre and Stage C review

> **Stage:** C Front end on mock data · **Depends on:** 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38 · **Checklist:** Part 39 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement → Notifications (reminders for missions, streak warnings, weekly review ready); Key flows (all six); Brand design rules
> **BUILD_PLAN.md:** §4.3 /app/notifications; §5; §6; §10 (journeys)

## Goal
Close Stage C:
- build the in-app **notification centre** (bell, list, mark read, deep links)
- write the **member journey** end-to-end suites covering the plan's six key flows on mock data
- run a full UI consistency and quality pass across every screen

When this part is done, Gibson can click through the whole product on mock data.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 39": the boxes you will tick
4. docs/PLAN.md → "Notifications", "Key flows" (all six), "Design rules"
5. docs/BUILD_PLAN.md §4 (whole route map), §5, §6, §10
6. docs/reports/part-10-report.md through part-38-report.md (skim each "Deferred" and "Follow-ups" section)
7. docs/CHECKLIST.md (confirm every Stage C task is ticked)

## Scope
In scope:
- the notification centre UI and the mock notification generation
- the journey e2e suites
- a consistency pass, fixing visual and UX inconsistencies across screens
- the Stage C sign-off report with a full screenshot set

Out of scope: email and push delivery (Parts 56 and 67) and new features.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 39.1 Notification centre
- The top-bar bell shows the unread count ("3 unread notifications" as an accessible name). The popover shows the latest 5, and "See all" goes to `/app/notifications`.
- The list is grouped by day, with types: mission reminder, streak at risk, weekly review ready, badge earned, rank up, partner check-in, squad post, challenge ending and billing.
- Each item deep-links. Mark read on click, "Mark all read", and a filter by unread.
- Empty state: "You're all caught up."
- The mock generates notifications from persona state, for example a streak-at-risk item after 6 pm.

### 39.2 Member journey suites
Write `e2e/tests/journeys/*.spec.ts`, tagged `@journey`:
1. **Sign-up journey:** Home → Man Score quiz → results → Join free → sign up → verify (mock) → onboarding → plan reveal → dashboard
2. **Daily loop:** dashboard → tick habits → complete missions → today's lesson → check-in → streak saved
3. **Upgrade journey:** free hits a locked lesson → upgrade → mock checkout → lesson unlocked
4. **Weekly loop:** weekly review → accept focus → next week's missions created
5. **High ticket:** Pro sees the Forge invite card (add it to the Pro dashboard when the Q51 rule in core is met) → apply → thanks
6. **Win-back:** core → cancel → pause offer accepted

### 39.3 Consistency pass
Using the full screenshot set from all Stage C routes, plus the `web-design-guidelines` and `ui-ux-pro-max` skills, check and fix:
- spacing scale use, card padding, heading sizes, button hierarchy (one primary per screen) and icon sizes
- empty, error and loading copy voice
- focus order and page titles (unique per page)

Document each fix in the report.

### 39.4 Stage C sign-off
- Run the full verify. Generate screenshots for every route in the registry, with all personas and scenarios, at the three widths in both themes.
- Write `docs/reports/stage-c-signoff.md`: route count, test counts, and the list of "needs Gibson" items (copy review, photos, crisis message, legal), each with its file path.

## Acceptance criteria
1. The bell's unread count is correct and accessible. Items deep-link and mark read. "Mark all read" works (e2e).
2. All six journey suites pass on mock data.
3. Every route in BUILD_PLAN §4.1 to §4.4 (except the live-API-only ones) exists in the route registry and passes the axe sweep in both themes.
4. Every page has a unique `<title>` (an e2e sweep collects titles and checks they are unique).
5. No page has horizontal scroll at 375 (an e2e sweep across the registry).
6. `docs/reports/stage-c-signoff.md` exists with the needs-Gibson list.
7. `pnpm verify` passes in full.

## Tests to write
- Component: `NotificationBell` (count label) and `NotificationList` (grouping, mark read).
- E2E: the six `@journey` suites; the title uniqueness sweep; the 375 overflow sweep across all routes.
- Accessibility: the full registry sweep (already automated). Confirm the coverage count in the report.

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
Write a table in the report with one line for every task (39.1–39.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/notifications

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 39` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3 covers the whole product, not only this part's screens. Allow time for it: this is the gate before backend work.

### Report
Write `docs/reports/part-39-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-39/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 39.1–39.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (39.C1, 39.C2 and 39.C3 ticked).
- [ ] `docs/reports/part-39-report.md` is written (39.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 39: Notifications centre and Stage C review`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 40: Supabase setup** (`docs/prompts/part-40-supabase-setup.md`). It depends on: 39. Do not start it until Gibson says "Continue", "Next part" or "Start Part 40".
