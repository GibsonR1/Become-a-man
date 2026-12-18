# Part 56: Email and newsletter

> **Stage:** D Backend and wiring · **Depends on:** 44 · **Checklist:** Part 56 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack (Email: Resend for transactional mail, plus Kit or Beehiiv for newsletters; onboarding, streak reminders, newsletters); Growth loops (lead magnets, newsletter); Key flows (Win-back: lapsed members get a check-in email series); Notifications
> **BUILD_PLAN.md:** §4.5 /api/newsletter/subscribe and cron, §7 leads, notification_preferences

## Goal
Send real email:
- Resend transactional templates in React Email (welcome, streak at risk, weekly review ready, win-back series, plus the auth emails through Supabase SMTP settings)
- lead capture to the `leads` table and Kit (waitlist, quiz, resources, newsletter), with consent and one-click unsubscribe
- every email respects notification preferences and quiet hours

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 56": the boxes you will tick
4. docs/PLAN.md → Tech stack (Email), "Growth loops", "Key flows" item 6, "Platform roles" (email newsletter)
5. docs/BUILD_PLAN.md §4.5, §7 (leads, notification_preferences), §11 item 5 (rate limits)
6. docs/QUESTIONS.md Q35
7. docs/reports/part-14-report.md, part-13-report.md, part-35-report.md

## Scope
In scope:
- `lib/email/*` (the Resend client, React Email templates in `apps/web/emails/`)
- `/api/newsletter/subscribe`
- the crons `/api/cron/streak-reminders` and `/api/cron/win-back`
- the Kit sync, unsubscribe handling and the auth email branding in Supabase

Out of scope: push notifications (Part 67) and writing the weekly newsletter content (Gibson).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 56.1 Templates
React Email templates on a shared brand layout (dark-friendly, with a light fallback and plain-text versions):
- welcome (with the first-day plan)
- streak at risk
- weekly review ready
- win-back: day 3, day 10 and day 30 after lapse
- Forge application received
- account deletion confirmation

Preview script: `pnpm email:dev`.

### 56.2 Sending
`sendEmail(userId, template, data)` checks the notification preferences and quiet hours, sends through Resend with `RESEND_API_KEY`, and logs the send in an `email_log` table (a migration, SERVER-ONLY) for idempotency per `(user_id, template, key)`.

### 56.3 Leads and newsletter
`/api/newsletter/subscribe`:
- rate limited (5 per hour per IP) with a honeypot field
- validates the email and consent
- upserts into `leads` with the source and quiz result
- syncs to Kit (API v4 through `fetch`, `KIT_API_KEY`), tagging by source
- returns a generic success

Wire the EmailCaptureForms (waitlist, quiz, resources, footer, about) to it, and the waitlist counter to the real lead count.

### 56.4 Cron jobs
- `/api/cron/streak-reminders` runs hourly for members at local 19:00 with an active streak and nothing logged today, if they have opted in.
- `/api/cron/win-back` runs daily for members inactive 3, 10 or 30 days (no logins or actions), at most one per stage.

Both check `CRON_SECRET`.

### 56.5 Auth emails
Write `docs/setup/email.md` for configuring Supabase Auth SMTP to use Resend with branded templates. Gibson does the domain DNS setup (SPF, DKIM, DMARC); write the exact records needed.

### 56.6 Unsubscribe
Every marketing or reminder email has a one-click unsubscribe link: a signed token to `/api/email/unsubscribe` that updates the preferences, plus the `List-Unsubscribe` and `List-Unsubscribe-Post` headers.

## Acceptance criteria
1. Each template renders in HTML and plain text with no broken links (a snapshot test per template).
2. Emails are not sent when the preference is off or during quiet hours, and never twice for the same key (unit and integration with a fake Resend).
3. Lead capture stores leads with source and consent, syncs to Kit (fake in tests), rate limits, and ignores honeypot submissions.
4. The crons respect local times, preferences and the stage limits (integration with fixed clocks).
5. One-click unsubscribe works with a valid token and rejects tampered ones.
6. The waitlist counter reads real lead counts in Supabase mode.

## Tests to write
- Unit: the preference and quiet-hours gate, unsubscribe token sign/verify and the win-back stage selection.
- Integration: the subscribe route (valid, honeypot, rate limit) and the crons with a fake email client.
- Snapshot: every template.
- E2E (`@part56`, Supabase mode): the waitlist submit stores a lead; unsubscribe flow.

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
Write a table in the report with one line for every task (56.1–56.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /waitlist, /resources/weekly-planner, /man-score/results

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 56` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm each email named in the plan (onboarding, streak reminders, newsletters, win-back series) has a template and a trigger.

### Report
Write `docs/reports/part-56-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-56/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 56.1–56.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (56.C1, 56.C2 and 56.C3 ticked).
- [ ] `docs/reports/part-56-report.md` is written (56.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 56: Email and newsletter`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 57: Analytics, feature flags and error tracking** (`docs/prompts/part-57-analytics-flags-errors.md`). It depends on: 44. Do not start it until Gibson says "Continue", "Next part" or "Start Part 57".
