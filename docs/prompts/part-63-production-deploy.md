# Part 63: Production deploy and launch

> **Stage:** E Launch readiness · **Depends on:** 62 · **Checklist:** Part 63 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack (Hosting: Vercel for web; push to GitHub and it deploys); Phased roadmap (Phase 1: Gibson uses it daily as member zero; gate 50 beta members); Cost at launch
> **BUILD_PLAN.md:** §2, §11, §13

## Goal
Ship to production safely:
- a Vercel project with preview and production environments
- a production Supabase project with the migrations applied
- the Stripe live-mode checklist (gated by Part 62)
- the domain and email DNS
- cron jobs, monitoring, backups and a runbook
- smoke tests against production

Gibson becomes member zero.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 63": the boxes you will tick
4. docs/PLAN.md → Tech stack (Hosting), "Cost at launch", "Phased roadmap"
5. docs/BUILD_PLAN.md §2, §11, §13
6. Skills: `.claude/skills/deploy-to-vercel`, `.claude/skills/supabase`
7. docs/legal/launch-checklist.md and docs/reports/part-62-report.md

## Scope
In scope:
- `docs/runbook.md`: deploy, rollback, incidents, rotating secrets, restoring a backup
- Vercel config: env vars per environment, crons in `vercel.json`, preview deployments with `DATA_SOURCE=mock` or a Supabase branch
- the production Supabase setup (region per Q28, PITR backups if the plan allows it, auth settings, SMTP)
- the smoke test suite `e2e/tests/smoke/prod.spec.ts`, run against a URL
- uptime monitoring
- the launch checklist completion

Out of scope: marketing launch activities (Gibson).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 63.1 Preparation
Confirm with Gibson the domain (Q07), the region (Q28) and the accounts (Vercel, Supabase, Stripe, Resend, Kit, Mux, PostHog, Sentry). Credentials go in the environment settings and the platform dashboards, never in chat or the repository. Every outward-facing step (DNS, live keys, production database creation) needs Gibson's explicit go-ahead at the time.

### 63.2 Supabase production
- Create the project in the chosen region. Apply the migrations through the CLI (`supabase db push`) from CI with a protected environment.
- Run the advisors. Set the auth URLs, SMTP and providers. Seed the reference data (`seed.sql`, content sync).
- Turn on backups and PITR if available, and document the restore steps.

### 63.3 Vercel
- Link the repo. The production branch is main; this is Gibson's decision, record it.
- Set the env vars per environment. Use the Node 24 runtime. Crons come from `vercel.json`.
- Preview deployments use mock data, or a Supabase branch if configured, and never the production database.
- Enable Vercel Analytics or Speed Insights only if consistent with the consent policy (default: off, use PostHog).

### 63.4 Stripe live
Follow the live checklist:
- business verification
- live products and prices through the setup script in live mode
- the live webhook endpoint and secret
- the portal configuration
- tax settings

Payments stay disabled by the Part 62 guard until legal review. Document the switch.

### 63.5 DNS and email
Domain on Vercel. Resend domain verification (SPF, DKIM, DMARC). The Supabase auth SMTP is verified by sending test emails.

### 63.6 Monitoring
Sentry release tracking, an uptime check on `/` and `/api/health` (add a health route that checks the database connectivity without leaking details), and alert routing to Gibson's email.

### 63.7 Smoke tests and launch
- `pnpm e2e:smoke -- --base-url=https://…` runs public page loads, sign-up with a test inbox, onboarding, a dashboard tick and checkout in Stripe test mode on a preview (or live mode with a 100% coupon after the legal gate). Then delete the test account.
- Gibson creates his own account as member zero.
- Write `docs/reports/launch.md`.

## Acceptance criteria
1. Production deploys from main through CI. Previews deploy per branch and never use production data (environment config review plus a test that checks `VERCEL_ENV` against the database URL).
2. All migrations are applied to production. The advisors are clean. Backups are on, and the restore procedure is documented and rehearsed on a branch or staging.
3. The smoke suite passes against production (or the documented subset if payments are still gated).
4. Uptime and Sentry alerts reach Gibson (a test alert is received; record it).
5. The runbook covers deploy, rollback (Vercel instant rollback, migration rollback strategy), incident steps, secret rotation and restore.
6. Every launch checklist item is done or explicitly deferred with Gibson's sign-off.

## Tests to write
- E2E: the production smoke suite (URL-parameterised).
- Unit: the health route response shape (no internals exposed) and the environment safety guard.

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
Write a table in the report with one line for every task (63.1–63.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /, /app

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 63` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3 is done on the production URL at 375, 768 and 1280, in both themes, for the public pages and a test account.

### Report
Write `docs/reports/part-63-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-63/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 63.1–63.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (63.C1, 63.C2 and 63.C3 ticked).
- [ ] `docs/reports/part-63-report.md` is written (63.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 63: Production deploy and launch`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 64: Mobile scaffold and native tokens** (`docs/prompts/part-64-mobile-scaffold.md`). It depends on: 63. Do not start it until Gibson says "Continue", "Next part" or "Start Part 64".
