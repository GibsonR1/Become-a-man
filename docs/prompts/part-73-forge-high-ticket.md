# Part 73: Forge high-ticket backend

> **Stage:** F Mobile and later · **Depends on:** 63 · **Checklist:** Part 73 in `docs/CHECKLIST.md`
> **PLAN.md:** Business model → High-ticket offer (12-week Forge: application form, sales call, custom plan, weekly group calls, 1-to-1 check-ins, in-person weekend later; sold through an application page, not a checkout button); Key flows (High ticket: Pro member with strong engagement gets an invite, applies, books a call, joins Forge); Pricing table (Forge column)
> **BUILD_PLAN.md:** §4.4 /admin/forge, §7 forge_applications

## Goal
Run Forge end to end:
- the real application pipeline
- the engagement-based invite for Pro members
- a booking link for the sales call (Cal.com)
- payment by Stripe invoice
- Forge entitlements (unlimited AI with fair use, human review, a private group, direct messages with Gibson, weekly calls)
- a custom program written by Gibson with AI drafting help

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 73": the boxes you will tick
4. docs/PLAN.md → "High-ticket offer", "Key flows" item 5, the Forge column in the pricing table
5. docs/QUESTIONS.md Q03, Q12, Q24, Q36, Q51
6. docs/reports/part-12-report.md, part-38-report.md, part-50-report.md

## Scope
In scope:
- the application submit to the database plus emails to the applicant and Gibson
- the admin pipeline wiring with notes and status emails, including the booking link
- the invite rule (Q51) with a dashboard card and email
- invoices through the Stripe API, with tier `forge` and source `manual`/`stripe` on payment, a 12-week end date, then a downgrade to Pro (or a renewal offer)
- the Forge private space: a private squad-type group with Gibson, a DM thread (a `forge_messages` table with RLS for member and admin), and the calls schedule as events
- the custom program builder in admin (a plan generator draft from Part 53, edited by Gibson, assigned to the member)

Out of scope: the in-person event logistics (Deferred).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 73.1 Applications
The server action inserts `forge_applications`, emails the applicant and notifies the admin. It is rate limited. Duplicate applications within 30 days are merged.

### 73.2 Pipeline
Status changes send templated emails: reviewing, call booking (with the Cal.com link from `CALCOM_BOOKING_URL`), accepted (with the invoice link) and declined (kind, with free resources). Notes stay internal.

### 73.3 Invite
The Q51 rule is evaluated weekly. Eligible Pro members get a dashboard card and an email, once per 90 days.

### 73.4 Payment
Admin "Send invoice" creates a Stripe invoice for the agreed amount ($3,000 to $5,000, per Q03). The webhook on `invoice.paid` sets tier `forge` with `forge_ends_at`, 12 weeks later. Reminders go out at weeks 10 and 12. At the end, the member returns to their previous paid tier, or to Pro if none.

### 73.5 Forge space
- **DM thread:** a `forge_messages` table (migration plus RLS: the member and admins only), the UI in the academy (`/app/forge`) and in admin.
- **Group:** a private squad.
- **Calls:** events visible to Forge only.
- **AI:** unlimited with the fair-use alert from Q24 at 3,000. "Human review": coach threads can be flagged by the member for Gibson's review, shown in admin.

### 73.6 Custom program
Admin uses "Draft program" (Part 53's generator with Forge context), edits days and missions, and assigns it to the member as a private program.

## Acceptance criteria
1. Applications land in the pipeline with emails sent (integration with fake email). Duplicates are merged.
2. Status changes send the right templates, including the booking link (integration).
3. The invite rule selects exactly the eligible Pro members (unit tests) and sends once per 90 days.
4. A paid Forge invoice sets the tier `forge` with an end date. The end-date job downgrades correctly (integration with webhook fixtures and fixed clocks).
5. `forge_messages` are visible only to the member and admins (pgTAP). The UI works on both sides (e2e).
6. The custom program can be drafted, edited and assigned, and appears as the member's plan.

## Tests to write
- Unit: the invite rule and the end-date transitions.
- Integration: the application flow, the invoice webhook and the downgrade job.
- pgTAP: forge_messages RLS.
- E2E (`@part73`, Supabase mode): apply → admin moves to accepted → simulated paid → Forge space visible.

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
Write a table in the report with one line for every task (73.1–73.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /forge/apply, /admin/forge, /app

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 73` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: every element of the plan's high-ticket paragraph mapped to an implementation or to Deferred (in-person weekend).

### Report
Write `docs/reports/part-73-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-73/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 73.1–73.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (73.C1, 73.C2 and 73.C3 ticked).
- [ ] `docs/reports/part-73-report.md` is written (73.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 73: Forge high-ticket backend`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 74: Growth: referrals, share images, member wins** (`docs/prompts/part-74-growth-referrals-sharing.md`). It depends on: 63. Do not start it until Gibson says "Continue", "Next part" or "Start Part 74".
