# Part 70: Mobile release (EAS, TestFlight, stores)

> **Stage:** F Mobile and later · **Depends on:** 68, 69 · **Checklist:** Part 70 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app → Release path (test builds with EAS and TestFlight, closed beta with 20 to 50 members, then the stores); App store rules; Phased roadmap (Phase 3 gate: app approved on both stores)
> **BUILD_PLAN.md:** §2 hosting row (EAS Build and Submit)

## Goal
Ship the app:
- the EAS Build and Submit configuration
- TestFlight and Play internal testing
- a closed beta with 20 to 50 members
- store listings with privacy labels and data safety forms
- review readiness (Apple sign-in, account deletion in-app, subscriptions disclosures)
- the Phase 3 gate: approved on both stores

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 70": the boxes you will tick
4. docs/PLAN.md → "Release path", "App store rules to plan for"
5. docs/reports/part-64-report.md through part-69-report.md
6. docs/legal/launch-checklist.md

## Scope
In scope:
- `eas.json` profiles (development, preview, production), app identifiers, icons and splash from the emblem
- OTA updates through EAS Update with runtime version policy
- the store metadata drafts and screenshots
- privacy nutrition labels and Google data safety answers that match `docs/security/threat-model.md` data flows
- in-app account deletion (an Apple requirement; reuse the web API)
- the beta feedback loop

Out of scope: marketing the launch.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 70.1 EAS
Write the configuration. Credentials are managed by EAS with Gibson's Apple and Google accounts, which needs his involvement and a request through the session's environment, not chat. Set up the build profiles and CI build on tag.

### 70.2 Review compliance
- Sign in with Apple is present.
- Account deletion is reachable in the app.
- The subscription terms are on the paywall, with restore.
- There is no gated content without a purchase path.
- Crisis resources are present.
- Age rating 17+ (or the store's equivalent for 18+ content), consistent with Q11.
- Check the current guidelines and record the date.

### 70.3 Listings
Write the store descriptions in the brand voice, the keywords, screenshots (from device builds at the required sizes), the privacy labels and data safety form answers, the support URL and the privacy policy URL.

### 70.4 Beta
TestFlight and Play internal and closed testing for 20 to 50 members. Collect feedback through a form link. Fix the critical issues. Record the crash-free rate from Sentry.

### 70.5 Submission
Submit to both stores. Handle review feedback. Record the approval in PROGRESS.md (the Phase 3 gate).

## Acceptance criteria
1. Production builds succeed on EAS for iOS and Android, and OTA updates work on the preview channel.
2. The review compliance checklist is complete with evidence.
3. The beta runs with at least 20 members, the crash-free rate is at least 99%, and critical feedback is resolved.
4. The listings, privacy labels and data safety forms match the actual data flows.
5. The app is approved on both stores, or the status is recorded with the next steps if review is still pending at the end of the session. The part is done only once both are approved: split into 70a (submit) and 70b (approval fixes) if needed.

## Tests to write
- CI: the EAS build on tag (configuration validated with `eas build --platform all --profile preview --non-interactive --dry-run` if available).
- Manual: the beta checklist.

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
Write a table in the report with one line for every task (70.1–70.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 3 uses device screenshots from the beta builds at the store sizes.

### Report
Write `docs/reports/part-70-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-70/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 70.1–70.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (70.C1, 70.C2 and 70.C3 ticked).
- [ ] `docs/reports/part-70-report.md` is written (70.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 70: Mobile release (EAS, TestFlight, stores)`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 71: Community backend: feed and moderation** (`docs/prompts/part-71-community-feed-backend.md`). It depends on: 63. Do not start it until Gibson says "Continue", "Next part" or "Start Part 71".
