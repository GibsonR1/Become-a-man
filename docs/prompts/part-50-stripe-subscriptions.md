# Part 50: Stripe subscriptions

> **Stage:** D Backend and wiring · **Depends on:** 44 · **Checklist:** Part 50 in `docs/CHECKLIST.md`
> **PLAN.md:** Business model (tiers, prices, trials, coupons); Payments (Stripe for subscriptions, trials, coupons and the customer billing portal); Tech stack (Stripe Billing + Customer Portal; webhooks update one subscriptions table)
> **BUILD_PLAN.md:** §4.5 stripe routes and webhook, §7 subscriptions, stripe_events, §11 item 7

## Goal
Take real payments (in Stripe **test mode**):
- products and prices for Core and Pro, monthly and yearly
- Checkout with the 7-day Core trial and promotion codes
- the Customer Portal
- a signed, idempotent webhook that keeps the `subscriptions` table in sync

The billing UI from Part 36 switches to Stripe behind BillingRepository.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 50": the boxes you will tick
4. docs/PLAN.md → "Business model", "Payments"
5. docs/BUILD_PLAN.md §4.5, §7 (subscriptions, stripe_events), §11 items 1, 7
6. docs/QUESTIONS.md Q03, Q29
7. docs/reports/part-36-report.md and part-44-report.md

## Scope
In scope:
- `scripts/stripe-setup.ts`, which creates the products, prices (lookup keys `core_month`, `core_year`, `pro_month`, `pro_year`), the portal configuration and a test coupon, idempotently, in test mode
- `/api/stripe/checkout`, `/api/stripe/portal` and `/api/webhooks/stripe`
- the Supabase BillingRepository
- Stripe Tax enabled in the configuration (Q03)
- the env variables

Out of scope: tier enforcement across features (Part 51), RevenueCat (Part 67) and live mode (Part 63).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 50.1 Stripe setup script
`scripts/stripe-setup.ts` uses `STRIPE_SECRET_KEY` (test) from the environment. Never print it. Use the environment's credential flow to get the key from Gibson, never chat. Prices come from `@bam/core` tiers. It is idempotent by lookup key. It writes the price IDs to output for `.env`.

### 50.2 Checkout route
`/api/stripe/checkout` (POST, authenticated):
- validates `{ plan, interval, returnTo }`
- finds or creates the Stripe customer, linked by `metadata.user_id` and stored on subscriptions
- creates a Checkout Session in `mode: subscription`, with `trial_period_days: 7` only for Core and only for members who have never had a trial, `allow_promotion_codes: true`, `automatic_tax`, and success and cancel URLs
- returns the URL

### 50.3 Portal route
`/api/stripe/portal` creates a portal session for the member's customer.

### 50.4 Webhook
`/api/webhooks/stripe`:
- reads the raw body and verifies `stripe.webhooks.constructEvent` with `STRIPE_WEBHOOK_SECRET`
- deduplicates through `stripe_events` (insert the event ID first; on a conflict return 200)
- handles `checkout.session.completed`, `customer.subscription.created`, `updated`, `deleted` and `paused`/`resumed`, and `invoice.payment_failed` and `paid`
- maps each to the `subscriptions` tier, status, interval, period end, cancel-at-period-end and paused-until, using the admin client
- creates a billing notification
- returns 2xx only after the database commit

### 50.5 BillingRepository on Supabase and Stripe
`get` reads the `subscriptions` row. `invoices` lists from the Stripe API, server-only. Change plan goes through the portal or a subscription update with proration. `pause` uses `pause_collection`. Cancel sets `cancel_at_period_end`. The UI from Part 36 is unchanged except that the mock checkout dialog is replaced by a redirect.

### 50.6 Local testing
- Document the `stripe listen --forward-to localhost:3000/api/webhooks/stripe` workflow in `docs/setup/stripe.md`.
- Automated tests use `stripe.webhooks.generateTestHeaderString` with fixture events. No network.

## Acceptance criteria
1. The setup script creates or updates the products and prices idempotently. Running it twice changes nothing.
2. In Supabase mode with test keys, upgrading opens Stripe Checkout. Completing it with test card 4242 makes the webhook set the tier, and the locked lesson opens on return (manual test with evidence screenshots if a Stripe test account is available; otherwise the automated webhook tests are the evidence and the manual run is a tracked follow-up).
3. A webhook with a bad signature returns 400 and changes nothing. A replayed event is ignored (tests).
4. The Core trial is offered only once per customer (test).
5. `invoice.payment_failed` sets `past_due` and shows the past-due banner. `customer.subscription.deleted` sets free at the period end.
6. No Stripe secret appears in client bundles. A build-output search for `sk_` finds nothing (test step).
7. Every Part 36 screen still renders correctly from real subscription data.

## Tests to write
- Unit: the event-to-subscription mapper for every handled type, and the trial eligibility.
- Integration: the webhook route with signed fixture events (valid, bad signature, replay) against the local database.
- E2E (`@part50`): the checkout redirect URL is created for each plan (the Stripe-hosted page itself is not automated); billing settings per status from seeded subscriptions.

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
Write a table in the report with one line for every task (50.1–50.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/upgrade, /app/settings/billing

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 50` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm every Business model payment item (subscriptions, trials, coupons, portal) has evidence.

### Report
Write `docs/reports/part-50-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-50/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 50.1–50.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (50.C1, 50.C2 and 50.C3 ticked).
- [ ] `docs/reports/part-50-report.md` is written (50.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 50: Stripe subscriptions`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 51: Live entitlements, gating and win-back** (`docs/prompts/part-51-entitlements-gating-live.md`). It depends on: 50, 48. Do not start it until Gibson says "Continue", "Next part" or "Start Part 51".
