# Part 36: Billing UI, upgrade and tier gating

> **Stage:** C Front end on mock data · **Depends on:** 35 · **Checklist:** Part 36 in `docs/CHECKLIST.md`
> **PLAN.md:** Business model (tiers, trial, payments); Key flows (Upgrade: hits a locked lesson or AI limit, sees what he gains, checkout, instantly unlocked; Win-back: cancel flow offers pause or a cheaper plan)
> **BUILD_PLAN.md:** §4.3 upgrade and billing routes, §9 entitlements

## Goal
Build every money screen on mock billing:
- the **Upgrade** page reached from any lock (what you gain, plan picker, trial)
- **Billing settings** (current plan, change plan, manage payment, invoices)
- the **Cancel flow** with win-back offers (pause, cheaper plan)

Also audit tier gating across every Stage C screen, so locks are consistent and always lead here.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 36": the boxes you will tick
4. docs/PLAN.md → "Business model", "Key flows" items 3 and 6
5. docs/BUILD_PLAN.md §4.3, §9 (entitlements)
6. docs/QUESTIONS.md Q03 (trial), Q14, Q29 (guarantee)
7. docs/reports/part-12-report.md (pricing model) and part-35-report.md

## Scope
In scope:
- the three routes
- a mock checkout that simulates success or failure
- the `BillingRepository` mock (change plan, pause, resume, cancel, invoices)
- an UpgradePrompt context, so prompts deep-link with `?feature=…&plan=…`
- a gating audit across all existing routes

Out of scope: Stripe (Part 50) and real entitlement enforcement on the server (Part 51).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 36.1 /app/upgrade
- The header names what triggered it: "You hit your coach limit" or "Builder level lessons are in Core", read from `?feature=`.
- A GainList with what this tier unlocks, built from the entitlement matrix.
- PricingTable (Core and Pro) with BillingToggle, the trial note ("7-day free trial, cancel any time before day 7 and you won't be charged"; Q03) and the guarantee (Q29).
- CTA "Start free trial" or "Upgrade". In mock mode, a MockCheckoutDialog offers Succeed or Fail. Success switches the tier instantly, shows a "Welcome to Core" celebration and returns to the original page (the `?returnTo=` value, validated). Failure shows an error with retry.

### 36.2 /app/settings/billing
- PlanSummary: tier, price, interval, status (trialing, active, past due, paused or canceling), renewal or trial-end date.
- Change plan (upgrade or downgrade, with proration noted as "Changes take effect …").
- "Manage payment method" (mock link, which becomes the Stripe portal in Part 50).
- An InvoiceList (mock).
- Past-due Alert with "Update payment method".
- Forge members see "Forge — managed by Gibson" with no self-serve changes.

### 36.3 Cancel flow
`/app/settings/billing/cancel` has three steps:
1. Why are you leaving? (reasons plus optional text)
2. An offer chosen by reason: **Pause 1 to 3 months**, **Switch to a cheaper plan** (Pro to Core, or Core yearly to monthly), or a "Talk to us" email link
3. Confirm cancel: "Access stays until <date>"

Every step has a clear "No thanks, continue cancelling". Taking an offer applies it in mock and confirms. Do not use dark patterns: cancelling takes at most 3 clicks after the reasons step.

### 36.4 Gating audit
Go through every route and component built so far and make sure every lock:
- uses `can()` and `requiredTierFor()`
- renders LockedOverlay with UpgradePrompt
- deep-links to `/app/upgrade?feature=<key>&returnTo=<path>`

Make a table in the report of every gated feature, the tier that unlocks it and where it is gated. It must match PLAN.md.

### 36.5 Trial and past-due banners
- A trial banner in AcademyShell during a trial: "Trial ends in 3 days", linking to billing.
- A past-due banner with the action.
- Both banners are dismissible for the session only, except past-due, which stays.

## Acceptance criteria
1. From a locked lesson, the coach limit and a locked tool, the upgrade page names the trigger and lists the right gains (e2e for all three).
2. Mock checkout success unlocks immediately (the locked lesson opens) and returns to `returnTo`. Failure shows an error and nothing changes.
3. The cancel flow offers pause or a cheaper plan based on the reason, and cancelling completes within 3 clicks after the reasons step (e2e counts the steps).
4. Billing settings show the right state for trialing, active, past due, paused, canceling and Forge (persona and scenario variations).
5. The gating audit table covers every gated feature, and each row matches the PLAN.md Business model.
6. `returnTo` accepts only same-origin paths.
7. axe passes on all routes and dialogs in both themes.

## Tests to write
- Unit: the gain list builder and the cancel offer selection by reason.
- Component: `CancelFlow` (steps and no dark patterns: a visible "continue cancelling" on every step) and `PlanSummary` per status.
- E2E (`@part36`): upgrade from 3 triggers; mock checkout succeed and fail; pause offer; cancel; trial and past-due banners.
- Accessibility: all routes and dialogs.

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
Write a table in the report with one line for every task (36.1–36.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/upgrade, /app/settings/billing, /app/settings/billing/cancel

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 36` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the gating audit table is part of the report.

### Report
Write `docs/reports/part-36-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-36/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 36.1–36.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (36.C1, 36.C2 and 36.C3 ticked).
- [ ] `docs/reports/part-36-report.md` is written (36.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 36: Billing UI, upgrade and tier gating`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 37: Admin: overview, members and coupons** (`docs/prompts/part-37-admin-overview-members-coupons.md`). It depends on: 09. Do not start it until Gibson says "Continue", "Next part" or "Start Part 37".
