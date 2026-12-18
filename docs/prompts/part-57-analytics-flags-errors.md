# Part 57: Analytics, feature flags and error tracking

> **Stage:** D Backend and wiring · **Depends on:** 44 · **Checklist:** Part 57 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack (Analytics: PostHog for funnels, retention, feature flags, A/B tests; Errors: Sentry); Safety (data privacy)
> **BUILD_PLAN.md:** §9 flags, §11 item 9 (consent, masking, scrubbing)

## Goal
Measure the business and catch errors without compromising privacy:
- PostHog with consent (a cookie banner and settings), a defined event taxonomy covering the plan's funnels and phase gates, and feature flags layered over the registry
- Sentry for server and client errors with scrubbing

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 57": the boxes you will tick
4. docs/PLAN.md → Tech stack (Analytics, Errors), "Phased roadmap" gates, "Safety" (data privacy)
5. docs/BUILD_PLAN.md §9 (flags), §11 item 9
6. docs/reports/part-10-report.md (data-analytics attributes) and part-37-report.md (admin metrics)

## Scope
In scope:
- the PostHog client and server setup, the consent banner and the cookie settings link, `lib/analytics/events.ts` (typed taxonomy)
- server-side capture for key events (sign-up, onboarding complete, paid, cancelled)
- feature flag overrides
- the Sentry setup for Next.js with source maps uploaded in CI (token from the environment)
- `docs/analytics.md`

Out of scope: admin dashboards reading PostHog (Part 58).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 57.1 Event taxonomy
`lib/analytics/events.ts` holds typed events: `quiz_started`, `quiz_completed`, `lead_captured`, `signup_started`, `signup_completed`, `onboarding_completed`, `lesson_completed`, `mission_completed`, `habit_ticked`, `checkin_completed`, `coach_message_sent`, `upgrade_viewed`, `checkout_started`, `subscription_started`, `subscription_cancelled`, `weekly_review_accepted` and `forge_applied`. Each has typed properties, and **no PII or sensitive content** (no journal text, no faith value, no messages).

### 57.2 Consent
- A ConsentBanner on the first visit: "We use analytics to improve the academy. No ads. You choose." with Accept, Decline and Settings buttons of equal prominence.
- PostHog loads only after Accept. The choice is stored and synced to `profiles.analytics_consent` when logged in. The "Cookie settings" link in the footer reopens it.
- Autocapture of inputs is off. Session recording is off, or on with all inputs masked if Gibson enables it later.

### 57.3 Server capture and flags
- Key lifecycle events are captured server-side with the user's distinct ID only if consent is true.
- `isEnabled(key)` checks the registry first (wired), then the PostHog flag override when available. Flags never enable unwired features.

### 57.4 Sentry
- `@sentry/nextjs` with `beforeSend` scrubbing request bodies, cookies and the Authorization header. The user context is the ID only.
- Error boundaries report errors. Sample rates are documented.
- Source maps are uploaded in CI with `SENTRY_AUTH_TOKEN` from repository secrets.

### 57.5 Docs and funnels
`docs/analytics.md` holds the event list, the funnel definitions to create in PostHog (sign-up funnel, Phase 1 gate: 40% active after 30 days, paid conversion) and the privacy rules.

## Acceptance criteria
1. With no consent, no PostHog network requests happen (e2e network assertion). After Accept, events are sent; after Decline, they stop.
2. The banner buttons have equal prominence and full keyboard access, and the banner passes axe.
3. Typed events are enforced at compile time. A test scans the event properties for banned keys (email, body, faith, message).
4. Server-side events are captured only with consent (unit test).
5. Flags cannot enable an unwired feature (unit test).
6. Sentry scrubs bodies and cookies (unit test of `beforeSend`). A test error reaches the Sentry fake transport in tests.

## Tests to write
- Unit: the consent gate, the banned-property scan, `beforeSend` scrubbing and the flag layering.
- E2E (`@part57`): no requests before consent; accept and decline; the cookie settings reopen.
- Accessibility: the banner open on `/`.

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
Write a table in the report with one line for every task (57.1–57.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /, /app, /legal/cookies

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 57` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: privacy review against PLAN.md "Data privacy" and BUILD_PLAN §11 item 9.

### Report
Write `docs/reports/part-57-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-57/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 57.1–57.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (57.C1, 57.C2 and 57.C3 ticked).
- [ ] `docs/reports/part-57-report.md` is written (57.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 57: Analytics, feature flags and error tracking`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 58: Admin wiring** (`docs/prompts/part-58-admin-wiring.md`). It depends on: 50, 55, 57. Do not start it until Gibson says "Continue", "Next part" or "Start Part 58".
