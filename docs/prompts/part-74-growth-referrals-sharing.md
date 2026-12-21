# Part 74: Growth: referrals, share images, member wins

> **Stage:** F Mobile and later · **Depends on:** 63 · **Checklist:** Part 74 in `docs/CHECKLIST.md`
> **PLAN.md:** Growth loops (referral program: give a month, get a month; shareable badges and rank-ups formatted for Instagram stories; member wins shared as content with permission; build in public; collaborations); Content production (member wins feed social content)
> **BUILD_PLAN.md:** §7 referrals, profiles.referral_code; §4.5 /api/og

## Goal
Build the growth loops the plan names:
- **referrals** (give a month, get a month: a Stripe credit or coupon on qualification)
- polished **share images** for badges, rank-ups and the Man Score through `next/og`
- a **member wins** submission with explicit consent, which feeds an admin queue Gibson can use for social content and for real testimonials (Q26)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 74": the boxes you will tick
4. docs/PLAN.md → "Growth loops", "One idea, many pieces"
5. docs/QUESTIONS.md Q26
6. docs/reports/part-32-report.md (share cards) and part-50-report.md (Stripe)

## Scope
In scope:
- the `/r/[code]` landing route (sets a referral cookie for 30 days, then redirects to signup)
- the referral attribution at sign-up
- the qualification rule (the referred member pays a first invoice) and rewards (both get a month free: a Stripe coupon or a customer balance credit; record the choice)
- a referral dashboard in Profile
- OG images polished from Part 32 (and the Man Score card)
- a `member_wins` table (migration with RLS: own insert and read, admin read and update) with consent version, the submission UI, and an admin queue with "approve as testimonial" that writes `content/testimonials/` through a script, or a database-backed testimonial source (decide; testimonials then render on Home and Pricing)

Out of scope: affiliate payouts (Deferred).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 74.1 Referrals
Each member has a code (from Part 41). A share sheet offers copy link, the Web Share API, and a QR code. Attribution is first-touch with a 30-day cookie, stored in `referrals` on sign-up. Self-referral is blocked by checking the same email, payment method fingerprint or device.

### 74.2 Rewards
On the referred member's first paid invoice (webhook), both accounts get one month free: a Stripe customer balance credit equal to one month of their plan, or a 100%-off one-month coupon on the next invoice. Notify both. Cap rewards at 12 per year per referrer.

### 74.3 Share images
Final designs for rank-up, badge and Man Score images in story and square formats. Signed parameters. Download and share from the celebrations and profile.

### 74.4 Member wins
- "Share your win" (from the weekly review, rank-up or profile): text, optional photo, and the consent checkboxes for "Gibson may share this on social media" and "Use as a testimonial on the website", plus the display name choice (first name or initials).
- An admin queue to approve or reject.
- Approved testimonials appear on Home and Pricing through the TestimonialStrip, now fed by the database. Consent can be withdrawn by the member, which removes it within 24 hours (a job).

## Acceptance criteria
1. Referral attribution works through `/r/[code]` and sign-up. Self-referrals are blocked (integration).
2. Rewards apply once on the first paid invoice, for both parties, capped at 12 per year (integration with webhook fixtures).
3. The share images render at the correct sizes with signed parameters. Invalid signatures get 400.
4. Member wins require explicit consent. Only approved and consented items appear publicly. Withdrawal removes them (integration plus e2e).
5. The TestimonialStrip shows real approved testimonials and stays hidden when there are none.

## Tests to write
- Unit: attribution, self-referral rules, the reward cap and the consent gating.
- Integration: the reward webhook flow and the withdrawal job.
- E2E (`@part74`, Supabase mode): referral link → sign-up → (simulated) paid → rewards; submit a win → admin approve → appears on Home.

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
Write a table in the report with one line for every task (74.1–74.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/profile, /r/[code], /admin/members

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 74` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm no testimonial appears without recorded consent (FTC and Q26).

### Report
Write `docs/reports/part-74-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-74/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 74.1–74.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (74.C1, 74.C2 and 74.C3 ticked).
- [ ] `docs/reports/part-74-report.md` is written (74.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 74: Growth: referrals, share images, member wins`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 75: Content repurposing admin tool** (`docs/prompts/part-75-content-repurposing-tool.md`). It depends on: 58, 53. Do not start it until Gibson says "Continue", "Next part" or "Start Part 75".
