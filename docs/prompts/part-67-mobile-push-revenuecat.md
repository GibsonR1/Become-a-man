# Part 67: Mobile push and RevenueCat purchases

> **Stage:** F Mobile and later · **Depends on:** 66 · **Checklist:** Part 67 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app (push reminders); Business model (Payments: app store in-app purchases follow Apple and Google rules); App store rules (RevenueCat keeps both in sync; members who subscribe on the website keep access); Tech stack (RevenueCat over Apple and Google in-app purchases; one entitlement)
> **BUILD_PLAN.md:** §4.5 /api/webhooks/revenuecat, §7 subscriptions.source, notification_preferences

## Goal
Add push reminders (missions, streak at risk, weekly review ready) through Expo Notifications, respecting preferences and quiet hours. Add in-app purchases through RevenueCat, with a webhook that writes the same `subscriptions` table, so one entitlement covers the web and both stores.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 67": the boxes you will tick
4. docs/PLAN.md → "App store rules to plan for", Business model (Payments)
5. docs/BUILD_PLAN.md §4.5, §7 (subscriptions)
6. docs/reports/part-51-report.md (entitlements) and part-56-report.md (preferences, crons)

## Scope
In scope:
- expo-notifications registration, a `push_tokens` table (a migration with RLS: own)
- the server push sender through the Expo push API with receipts
- push in the crons from Part 56
- react-native-purchases configuration, the paywall screen, restore purchases
- `/api/webhooks/revenuecat` (authorisation header check) mapping to subscriptions
- conflict rules between Stripe and the stores

Out of scope: widgets (Part 68).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 67.1 Push
- Ask for permission at a sensible moment (after the first habit tick, not at launch).
- Store tokens per device. Send through the Expo push service in batches. Handle receipts and drop invalid tokens.
- The cron jobs (streak, mission reminder at the habit reminder time, weekly review ready) send push when it's enabled, falling back to email per the preferences.

### 67.2 RevenueCat
- Products mirror Core and Pro monthly and yearly. Entitlement IDs `core` and `pro`. The app user ID is the Supabase user ID.
- The paywall shows the store prices, the trial info from the store, restore, and the terms and privacy links (a store requirement).
- Purchases update RevenueCat, and the webhook updates `subscriptions` with source `app_store` or `play_store`.

### 67.3 Conflict rules
One active paid source at a time:
- If a member with an active Stripe subscription opens the paywall, show "You're subscribed on the web" and no purchase button.
- If a store subscriber opens the web upgrade page, show "Manage in the App Store or Google Play".
- The highest tier wins if both exist (an edge case), and admin is alerted.

Document this in `docs/billing.md`.

### 67.4 Store rules check
Fetch or check the current Apple and Google guidelines on external purchase links and record the date checked. Keep the app compliant by default: no links to web checkout from the app unless the current rules allow it in the member's region.

## Acceptance criteria
1. Push permission is requested after the first meaningful action. The token is stored. A test push arrives on a device (Gibson's manual check, recorded) and the server sender handles receipts (integration with a fake Expo API).
2. The crons respect push preferences and quiet hours (integration).
3. A RevenueCat webhook fixture for a purchase sets the tier with the store source. Expiry and refund set free. A bad authorisation is rejected (integration).
4. The conflict rules hold: no double subscription paths in the UI (tests on both platforms' UI states).
5. The paywall shows restore and the legal links. Restore works with a RevenueCat sandbox (a manual check with evidence, or recorded as a follow-up).
6. The store rules check is recorded with its date.

## Tests to write
- Integration: the RevenueCat webhook mapping, the push sender with receipts, and the cron push paths.
- Component: the paywall states (web subscriber, store subscriber, free).
- Unit: the conflict resolution helper.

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
Write a table in the report with one line for every task (67.1–67.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 2: the plan's app-store rules paragraph mapped to the implementation, with evidence.

### Report
Write `docs/reports/part-67-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-67/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 67.1–67.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (67.C1, 67.C2 and 67.C3 ticked).
- [ ] `docs/reports/part-67-report.md` is written (67.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 67: Mobile push and RevenueCat purchases`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 68: Home and lock screen widgets** (`docs/prompts/part-68-mobile-widgets.md`). It depends on: 67. Do not start it until Gibson says "Continue", "Next part" or "Start Part 68".
