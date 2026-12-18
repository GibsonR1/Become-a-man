# Part 58: Admin wiring

> **Stage:** D Backend and wiring · **Depends on:** 50, 55, 57 · **Checklist:** Part 58 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Admin (content manager, members, analytics, coupons, moderation); Phased roadmap (gate metrics)
> **BUILD_PLAN.md:** §4.4 admin routes, §11 items 3, 9

## Goal
Make the admin real:
- the overview metrics from the database and Stripe (plus PostHog for funnels if its API key is available)
- member management with audited actions
- Stripe coupons and promotion codes
- the content manager writing database fields
- moderation actions through the service-role functions

Everything checks the admin or moderator role from `app_metadata`.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 58": the boxes you will tick
4. docs/BUILD_PLAN.md §4.4, §11 items 3 and 9
5. docs/reports/part-37-report.md, part-38-report.md, part-50-report.md, part-55-report.md, part-57-report.md

## Scope
In scope:
- the Supabase AdminRepository (server-only, admin client after `requireAdmin()`)
- metrics SQL views (`security_invoker = false` is not allowed; use server-only SQL functions with an admin check)
- Stripe coupon and promotion code CRUD
- the audit log writes
- moderation through `hide_content` and `suspend_member`
- the CSV export

Out of scope: Forge pipeline backend (Part 73) and repurposing (Part 75).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 58.1 Metrics
SQL functions `admin_metrics()` and `admin_signups_daily(days)`, service-role only, cover: members, paying by tier, MRR (computed from the subscriptions price IDs mapped to amounts in core), the 30-day active rate (from `xp_events` and missions activity), the AI messages and estimated cost (from `ai_usage` tokens × model prices in config), crisis event counts, and the phase gate progress. The funnel comes from PostHog's API if `POSTHOG_PERSONAL_API_KEY` is set; otherwise show "Connect PostHog to see funnels" (a real state, not a fake chart).

### 58.2 Members
Search with an index on lower(display_name) and the email from auth through the admin API, paginated. Actions:
- grant comp (a `source=manual` subscription)
- reset onboarding
- send a password reset (Supabase admin)
- suspend from the community

Each writes `admin_audit_log`. The member detail never selects journal, coach or memory tables (contract test).

### 58.3 Coupons
Create, list and deactivate Stripe coupons and promotion codes through the API with `applies_to` the tier products. Show redemptions.

### 58.4 Content and moderation
- Content manager saves update the database fields with audit. Library items are fully editable, and their embeddings are re-generated through the embed function on save.
- The moderation queue reads `reports` and its actions call the service-role functions. A self-harm report notifies the admin by email (Part 56 `sendEmail`).

## Acceptance criteria
1. Admin metrics match hand-computed values on the seeded data (integration).
2. Non-admins can't call any admin action or route, even directly (integration tests for each action).
3. Every admin action writes an audit row with the actor, action, target and data.
4. Coupon CRUD calls Stripe correctly (unit tests with a Stripe fake) and shows in the list.
5. The member detail queries never touch the private tables (a contract test checks the table list).
6. Moderation hide removes content from the feed for members (e2e in Supabase mode, if the feed is wired; otherwise integration on the post visibility).
7. Without PostHog credentials, the funnel card shows the connect state.

## Tests to write
- Integration: the metrics functions, admin action authorisation and the audit writes.
- Unit: MRR computation and the AI cost estimate.
- E2E (`@part58`, Supabase mode): the admin overview renders; comp grant unlocks a feature for the member; create a coupon.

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
Write a table in the report with one line for every task (58.1–58.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /admin, /admin/members, /admin/coupons, /admin/content, /admin/moderation

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 58` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm every PLAN.md admin item (content manager, members, analytics, coupons, moderation) is live, with evidence.

### Report
Write `docs/reports/part-58-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-58/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 58.1–58.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (58.C1, 58.C2 and 58.C3 ticked).
- [ ] `docs/reports/part-58-report.md` is written (58.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 58: Admin wiring`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 59: Performance and SEO** (`docs/prompts/part-59-performance-seo.md`). It depends on: 58. Do not start it until Gibson says "Continue", "Next part" or "Start Part 59".
