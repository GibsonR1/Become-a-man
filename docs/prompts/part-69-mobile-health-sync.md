# Part 69: Health app sync

> **Stage:** F Mobile and later · **Depends on:** 65 · **Checklist:** Part 69 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app → Later (Apple Health and Google Health Connect sync: steps, sleep, workouts); Phased roadmap Phase 3 (health app sync)
> **BUILD_PLAN.md:** §7 tracker_entries

## Goal
Import steps, sleep and workouts from Apple Health (HealthKit) and Google Health Connect into tracker entries, with clear opt-in, read-only permissions, deduplication and a "Synced from Health" label.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 69": the boxes you will tick
4. docs/PLAN.md → "Mobile app and widgets" (Later), "Phased roadmap" Phase 3
5. docs/BUILD_PLAN.md §7 tracker_entries
6. docs/reports/part-65-report.md

## Scope
In scope: a HealthKit library (for example @kingstinct/react-native-healthkit; check the current maintained option for Expo SDK 58 and its config plugin), react-native-health-connect, the permission flows, a background or foreground sync on app open, mapping to tracker entries with `data.source` and an external ID for deduplication, and a settings screen to connect and disconnect.
Out of scope: writing data back to Health and the watch apps.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 69.1 Permissions
Read-only permissions for steps, sleep analysis and workouts. Explain why before the system prompt appears. A disconnect option stops the sync, and the member can delete the imported entries.

### 69.2 Sync
On app open (and background fetch where allowed), read since the last sync. Map to `tracker_entries` (body: steps and sleep hours; workout: type, duration and energy if available). Upsert by external ID. Imported entries show a badge.

### 69.3 Conflicts
When a member logs manually on the same day, keep both, but charts use the manual entry where it exists (rule in core). Document it.

## Acceptance criteria
1. Permission flows on both platforms are read-only with a clear explanation (device check, recorded).
2. The mapping and dedup logic in core is unit tested: re-syncing doesn't duplicate.
3. Imported entries show in the body and workout trackers on web and app with the badge.
4. Disconnect stops the sync and offers deletion of imported entries.

## Tests to write
- Unit: the mapping, dedup and manual-vs-imported precedence.
- Native: the device checklist.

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
Write a table in the report with one line for every task (69.1–69.3) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 2: confirm privacy copy explains exactly which data is read and that it is never shared.

### Report
Write `docs/reports/part-69-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-69/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 69.1–69.3 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (69.C1, 69.C2 and 69.C3 ticked).
- [ ] `docs/reports/part-69-report.md` is written (69.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 69: Health app sync`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 70: Mobile release (EAS, TestFlight, stores)** (`docs/prompts/part-70-mobile-release.md`). It depends on: 68, 69. Do not start it until Gibson says "Continue", "Next part" or "Start Part 70".
