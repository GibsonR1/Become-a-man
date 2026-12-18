# Part 68: Home and lock screen widgets

> **Stage:** F Mobile and later · **Depends on:** 67 · **Checklist:** Part 68 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app and widgets (Today's Missions medium with tap-to-complete; Streak small; Man Score small; Daily Code small or lock screen; Habit Grid large); Tech stack (expo-widgets on iOS and an Android widget module)
> **BUILD_PLAN.md:** §3 apps/mobile/widgets

## Goal
Build the five widgets from the plan for iOS (expo-widgets) and Android:
- **Today's Missions** (medium, tap to complete)
- **Streak** (small)
- **Man Score** (small, with the weakest pillar)
- **Daily Code** (small and lock screen)
- **Habit Grid** (large)

They are fed by data the app shares through app groups or shared storage, and refreshed when the app logs something.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 68": the boxes you will tick
4. docs/PLAN.md → "Home screen and lock screen widgets" table
5. docs/BUILD_PLAN.md §3
6. The Expo widgets docs for SDK 58 (check the current API; the plan links the v59 docs, so confirm SDK 58 compatibility)
7. docs/reports/part-67-report.md

## Scope
In scope: the widget definitions for both platforms, the shared data writer in the app, the interactive mission completion (iOS App Intents through expo-widgets if supported; Android through broadcast actions), timeline refresh, the dark and light appearances and accessibility labels.
Out of scope: Live Activities and watch apps (Deferred).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 68.1 Shared data
After every relevant change and on app open, the app writes a compact JSON snapshot to the shared container: today's missions (3), the streak, the Man Score and weakest pillar, the Daily Code text and the week habit grid. It then reloads the widget timelines. The snapshot has no sensitive text beyond what the member chose (the Daily Code is the member's own).

### 68.2 iOS widgets
expo-widgets definitions for the five widgets with the sizes from the plan. Today's Missions supports tap-to-complete through an intent that queues the mutation for the app's sync engine. If the intent can't call the network, the app syncs on next open. The lock screen variant is for the Daily Code.

### 68.3 Android widgets
An Android widget module (choose a maintained library or a config plugin with Glance; record the choice) with the same five widgets and tap actions that open the app's deep link or queue the completion.

### 68.4 Design and accessibility
Widgets follow the tokens with dark and light appearances. Text has at least 4.5:1 contrast. Every element has accessibility labels ("3 missions left today", "Streak 12 days").

### 68.5 Testing
Unit-test the snapshot builder. Widget rendering needs native builds: produce an EAS development build (Part 70 sets up EAS; if it's not ready, do the minimal EAS config here) and record Gibson's device verification with screenshots.

## Acceptance criteria
1. The snapshot builder produces the right data for each widget (unit tests).
2. All five widgets exist for iOS and Android with the sizes from the plan.
3. Tap-to-complete on Today's Missions marks the mission done, either immediately or after the next sync, without duplicates (unit tests on the queue plus a device check).
4. Widgets refresh after logging in the app.
5. Accessibility labels are present. Contrast is verified for the widget colours with the contrast helper.
6. Device screenshots from Gibson are recorded in the report, or the device check is listed as a blocking follow-up for Part 70.

## Tests to write
- Unit: the snapshot builder and the widget mutation queue handling.
- Native: the device verification checklist (manual, recorded).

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
Write a table in the report with one line for every task (68.1–68.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 3: native widget screenshots come from a device build. Record which were captured.

### Report
Write `docs/reports/part-68-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-68/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 68.1–68.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (68.C1, 68.C2 and 68.C3 ticked).
- [ ] `docs/reports/part-68-report.md` is written (68.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 68: Home and lock screen widgets`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 69: Health app sync** (`docs/prompts/part-69-mobile-health-sync.md`). It depends on: 65. Do not start it until Gibson says "Continue", "Next part" or "Start Part 69".
