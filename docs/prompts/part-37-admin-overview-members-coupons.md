# Part 37: Admin: overview, members and coupons

> **Stage:** C Front end on mock data · **Depends on:** 09 · **Checklist:** Part 37 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Admin (you only: content manager, members, analytics, coupons, moderation)
> **BUILD_PLAN.md:** §4.4 admin routes, §11 item 9 (admin never sees journal or coach text)

## Goal
Build Gibson's admin home on mock data:
- an analytics overview: members, paying members, MRR, the 30-day active rate, AI spend and the sign-up funnel
- the member list and detail, with privacy limits so no journal or coach content is ever shown
- coupon and promotion code management

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 37": the boxes you will tick
4. docs/PLAN.md → Site map (Admin), "Phased roadmap" gates (show the gate metrics: 50 beta members, 40% active after 30 days, 250 paying)
5. docs/BUILD_PLAN.md §4.4, §11 items 3 and 9
6. docs/QUESTIONS.md Q32 (roles)
7. docs/reports/part-09-report.md

## Scope
In scope: the four routes, the mock AdminRepository, DataTable usage, the gate tracker card and the admin access to `/styleguide`.
Out of scope: real analytics (Part 58) and real Stripe coupons (Part 58).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 37.1 /admin overview
- StatTiles: total members, paying members by tier, MRR, trialing, the 30-day active rate, AI messages and estimated cost this month, and crisis events this month (count only).
- LineChart30s: sign-ups and active members.
- A funnel chart (visit, quiz, sign-up, onboarded, day 7 active, paid) with a table alternative.
- A **Phase gate tracker**: the current phase's gate from PLAN.md with progress (for example "Beta members active after 30 days: 18 of 50, 36% of 40% target").

### 37.2 Members
- `/admin/members`: a DataTable (name, email, tier, status, joined, last active, streak, Man Score) with search, filters (tier and status), sorting and pagination. Export as CSV (admin-only data, no sensitive fields).
- `/admin/members/[id]`: profile basics, subscription, an activity summary (counts only: lessons, habits, entries), the XP and badges, reports involving them, and admin actions (mock):
  - grant a complimentary tier for N days
  - reset onboarding
  - send a password reset
  - suspend from the community

  Every action asks for confirmation and writes the audit log in mock. A visible note says: "Journal, coach conversations and AI memory are private and never shown here."

### 37.3 Coupons
`/admin/coupons`: a DataTable of coupons (code, discount, duration, redemptions, expiry, active) and a CouponForm (percent or amount off, duration once, repeating or forever, max redemptions, expiry, applies to tiers). Deactivate.

### 37.4 Access
Allow admins (`requireAdmin()`) to see `/styleguide` in production. Add the link in AdminShell.

## Acceptance criteria
1. Non-admin personas get 404 on every admin route (e2e).
2. The overview tiles match the mock aggregates (unit test). The funnel has a table alternative. The phase gate card shows the PLAN.md gate for the current phase.
3. The members table searches, filters, sorts and paginates. CSV export excludes sensitive fields (test on the CSV header).
4. The member detail never renders journal, coach or memory content. A test asserts no such fields are fetched by the admin query (repository contract).
5. Every admin action asks for confirmation and writes an audit entry in mock.
6. The coupon form validates (percent from 1 to 100, required expiry for repeating codes) and the new coupon appears in the table.
7. axe passes on all admin routes in both themes. DataTables are usable at 768 and 1280; on mobile they use cards.

## Tests to write
- Unit: the admin aggregates, the CSV builder (columns) and the phase gate calculator.
- Component: `CouponForm`.
- E2E (`@part37`): access control; member search and detail; grant comp; create coupon.
- Accessibility: all routes.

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
Write a table in the report with one line for every task (37.1–37.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /admin, /admin/members, /admin/members/[id], /admin/coupons

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 37` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm the privacy rule (BUILD_PLAN §11 item 9) with evidence.

### Report
Write `docs/reports/part-37-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-37/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 37.1–37.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (37.C1, 37.C2 and 37.C3 ticked).
- [ ] `docs/reports/part-37-report.md` is written (37.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 37: Admin: overview, members and coupons`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 38: Admin: content manager, moderation and Forge pipeline** (`docs/prompts/part-38-admin-content-moderation-forge.md`). It depends on: 37. Do not start it until Gibson says "Continue", "Next part" or "Start Part 38".
