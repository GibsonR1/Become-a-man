# Part 61: Security and privacy review

> **Stage:** E Launch readiness · **Depends on:** 60 · **Checklist:** Part 61 in `docs/CHECKLIST.md`
> **PLAN.md:** Safety, legal and risks (data privacy: RLS, encryption, GDPR and CCPA-style rights, export and delete account; AI cost overrun; minors); Guardrails
> **BUILD_PLAN.md:** §11 (all items), §7.3

## Goal
A full security and privacy review before launch:
- threat model
- RLS and Supabase advisors audit
- headers and CSP
- secrets and dependency scans
- rate limits
- a webhook and cron review
- AI abuse tests
- **real** data export and account deletion (GDPR and CCPA rights)

Fix everything found.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 61": the boxes you will tick
4. docs/BUILD_PLAN.md §11, §7.3
5. docs/PLAN.md → "Safety, legal and risks" (data privacy, AI cost, minors rows), "Guardrails for the AI"
6. Skills: `security-review` (run it on the branch), `.claude/skills/supabase` (security checklist)
7. docs/reports/schema-overview.md, part-52-report.md and part-60-report.md

## Scope
In scope:
- `docs/security/threat-model.md`
- the CSP with nonces in `proxy.ts`, plus the security headers
- `/api/account/export` (real) and `/api/account/delete` (real: cancel Stripe, delete Storage objects, delete the auth user, cascade)
- Renovate or Dependabot config
- the rate-limit coverage audit
- an AI abuse test pass (prompt injection, quota bypass)
- secrets rotation notes

Out of scope: penetration testing by a third party (recommend it to Gibson in the report).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 61.1 Threat model
Use STRIDE per area: auth, data access, payments, AI, community, admin, storage and webhooks. List the assets (sensitive data: faith, health, relationships, journal), the entry points, the mitigations in place and the gaps. Every gap becomes a task in this part, or a documented accepted risk with Gibson's sign-off.

### 61.2 Database review
Run the advisors (security and performance) and resolve every warning. Re-run the `99_rls_enabled` test. Review every `security definer` function for `search_path` and execute grants. Search for any service-role use in a request path that does not validate the user first.

### 61.3 Headers and CSP
- A CSP with a per-request nonce (`script-src 'self' 'nonce-…' 'strict-dynamic'`), with `connect-src` limited to Supabase, Stripe, PostHog, Sentry and Mux, and `frame-src` limited to Stripe, Mux and Cal.com.
- HSTS (preload-ready), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (camera, mic and geolocation off) and `frame-ancestors 'none'`.
- Test with an e2e that checks the headers, and with no CSP violations in the console across the journey suite.

### 61.4 Export and delete
- **Export** builds a JSON archive of every member-owned table, through the user's own client so RLS applies, plus Storage file links (signed, 24 hours), and emails a download link (Resend) or downloads directly. It is rate limited to 1 per day.
- **Delete** asks for confirmation and the password, then:
  1. cancels Stripe immediately with no proration refund (except under the guarantee window: flag it for Gibson's manual refund decision)
  2. deletes the Storage objects
  3. deletes the auth user (the cascade removes the rows)
  4. anonymises community posts if Gibson chooses retention; default: delete
  5. sends the confirmation email

Record the steps in the audit log without PII.

### 61.5 Scans
- gitleaks over the full history, `pnpm audit --prod`, and Renovate config with weekly grouped updates.
- A search of the build output for secret-like strings.
- Check that `.env*` are not tracked.

### 61.6 Abuse tests
Integration tests for:
- AI quota bypass attempts (parallel requests, changing a thread ID to another user's thread)
- prompt injection in journal and library content reaching the coach (the charter and data tagging hold, verified by the live eval if approved)
- IDOR attempts on every action that takes an ID
- webhook replay and forgery
- cron calls without a secret
- oversized payloads

### 61.7 Security review skill
Run the `security-review` skill on the branch and fix the findings.

## Acceptance criteria
1. `docs/security/threat-model.md` exists. Every gap is fixed or accepted with Gibson's sign-off recorded.
2. The advisors show zero warnings. Every security definer function has `search_path=''` and minimal grants (a pgTAP test queries `pg_proc`).
3. The security headers and CSP are present on all routes. The journey suites show no CSP violations.
4. Export returns all and only the member's data (an integration test with two users). Delete removes every row in member-owned tables, the Storage objects and the auth user, and cancels Stripe (integration with fakes plus the local stack).
5. The abuse tests pass: no IDOR, no quota bypass, webhook and cron protections hold.
6. gitleaks and the dependency audit are clean, and the Renovate config is committed.
7. The security-review skill findings are resolved, with a list in the report.

## Tests to write
- Integration: export and delete completeness, IDOR across actions, quota concurrency abuse, webhook and cron protections.
- pgTAP: the security definer function audit.
- E2E: the headers check, and CSP violations captured from the console during the journeys.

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
Write a table in the report with one line for every task (61.1–61.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/settings/privacy

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 61` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2 includes the threat-model gap table with the status of every gap.

### Report
Write `docs/reports/part-61-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-61/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 61.1–61.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (61.C1, 61.C2 and 61.C3 ticked).
- [ ] `docs/reports/part-61-report.md` is written (61.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 61: Security and privacy review`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 62: Legal pages and compliance** (`docs/prompts/part-62-legal-compliance.md`). It depends on: 61. Do not start it until Gibson says "Continue", "Next part" or "Start Part 62".
