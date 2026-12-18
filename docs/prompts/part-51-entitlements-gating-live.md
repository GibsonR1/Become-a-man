# Part 51: Live entitlements, gating and win-back

> **Stage:** D Backend and wiring · **Depends on:** 50, 48 · **Checklist:** Part 51 in `docs/CHECKLIST.md`
> **PLAN.md:** Business model (what each tier gets); Key flows (Upgrade: instantly unlocked; Win-back: pause or a cheaper plan, lapsed check-in email series); Tech stack ("every feature checks the member's tier from there")
> **BUILD_PLAN.md:** §9 entitlements, §7.2 current_tier/has_tier, §11 item 3

## Goal
Make the tier the server-enforced truth everywhere:
- one `getEntitlements(userId)` reads `subscriptions` (RevenueCat-ready)
- every gated action, route and query uses it, on top of RLS
- the AI usage quota service
- an instant unlock after checkout
- the real win-back flow (pause and downgrade through Stripe)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 51": the boxes you will tick
4. docs/PLAN.md → "Business model" table, "Key flows" items 3 and 6, "How the parts talk"
5. docs/BUILD_PLAN.md §9, §11 item 3
6. docs/reports/part-36-report.md (gating audit table) and part-50-report.md

## Scope
In scope:
- `lib/entitlements.ts` (cached per request)
- server enforcement in every action and route listed in the Part 36 gating audit
- `lib/ai-quota.ts` (reserve and commit against `ai_usage` per Q24)
- polling the success page for webhook arrival
- the cancel flow wired to Stripe
- the comp grants from admin written as `source=manual` subscriptions

Out of scope: AI calls (Part 52) and win-back emails (Part 56).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 51.1 Entitlements helper
`getEntitlements(userId)` returns `{ tier, status, source, limits, can(feature) }` from the `subscriptions` row, treating past_due as still entitled during Stripe's retry window and paused as free. It is cached per request with React `cache`.

### 51.2 Enforce on the server
For each row of the Part 36 gating audit table, add the server check to the action, route or loader, and add a test that a lower tier gets `fail("forbidden")` or a lock page even when calling the action directly.

### 51.3 AI quota
`reserveAiMessage(userId)` checks `ai_usage` for the current period (weekly for Free, monthly for the others) against `limitFor`, and returns `{ allowed, remaining }`. `commitAiUsage(userId, tokensIn, tokensOut)` calls `increment_ai_usage`. It is safe under concurrency: use a single `update … set messages_used = messages_used + 1 where messages_used < limit returning`.

### 51.4 Instant unlock
The Checkout success URL goes to `/app/upgrade/success?session_id=…`, which polls (every 1 s for up to 15 s) a server action that checks the subscription. When the webhook lands, it redirects to `returnTo`. If it takes too long, it shows "Payment received, unlocking…" with a refresh button. As a fallback, it retrieves the session from Stripe on the server and syncs it (idempotent with the webhook).

### 51.5 Win-back flow
The pause offer calls the Stripe pause (1 to 3 months). The downgrade offer schedules the cheaper price at the period end. Cancel sets `cancel_at_period_end`. Every action records the reason in a `cancellation_feedback` table (a migration with RLS: insert own, read admin).

## Acceptance criteria
1. Every row in the gating audit has a passing server-side test that a lower tier is refused when calling directly (integration tests list them all).
2. The AI quota refuses message number 11 for Free in a week, and concurrent reservations never exceed the limit (an integration test with 20 parallel calls at limit − 1).
3. After a simulated webhook, the success page redirects to `returnTo` within the polling window (e2e with a webhook fixture posted during the test).
4. Pause, downgrade and cancel call Stripe with the right parameters (unit tests with a Stripe mock) and update the UI states.
5. Admin comp grants (`source=manual`) unlock features and expire on schedule (integration).
6. All earlier e2e suites pass in both modes.

## Tests to write
- Integration: the server gating for every audited feature, quota concurrency and comp expiry.
- Unit: the entitlements derivation per status and the win-back Stripe parameters.
- E2E (`@part51`): success polling; cancel flow with pause.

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
Write a table in the report with one line for every task (51.1–51.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/upgrade, /app/settings/billing/cancel, /app/learn/discipline-and-responsibility

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 51` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the gating audit table from Part 36, updated with a "server test" column naming each test.

### Report
Write `docs/reports/part-51-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-51/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 51.1–51.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (51.C1, 51.C2 and 51.C3 ticked).
- [ ] `docs/reports/part-51-report.md` is written (51.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 51: Live entitlements, gating and win-back`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 52: AI coach (Anthropic) with guardrails** (`docs/prompts/part-52-ai-coach.md`). It depends on: 51. Do not start it until Gibson says "Continue", "Next part" or "Start Part 52".
