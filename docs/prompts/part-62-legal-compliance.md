# Part 62: Legal pages and compliance

> **Stage:** E Launch readiness · **Depends on:** 61 · **Checklist:** Part 62 in `docs/CHECKLIST.md`
> **PLAN.md:** Safety, legal and risks (legal pages needed before taking money: terms, privacy, refund, community guidelines, medical and fitness disclaimer, AI disclaimer; lawyer review before high-ticket); Minors; Faith opt-in
> **BUILD_PLAN.md:** §4.1 /legal/[slug]

## Goal
Bring every legal and compliance item to launch quality:
- complete legal page drafts that match the product as built, ready for a lawyer
- disclaimers placed in every place the plan calls for them
- consent records
- 18+ enforcement
- crisis resources verified
- a launch compliance checklist

The banner stays until Gibson confirms a lawyer's review.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 62": the boxes you will tick
4. docs/PLAN.md → "Safety, legal and risks" (whole section)
5. docs/QUESTIONS.md Q11, Q25, Q28, Q29, Q44
6. docs/reports/part-13-report.md (first drafts) and part-61-report.md (data flows)

## Scope
In scope:
- the final drafts of the 8 legal pages
- a `consents` table (a migration: user, document, version, accepted_at) recording terms and privacy acceptance at sign-up, and re-acceptance on version change
- disclaimer placement audit
- crisis resource verification
- `docs/legal/launch-checklist.md`
- the sub-processor list (Supabase, Vercel, Stripe, Anthropic, Resend, Kit, Mux, PostHog, Sentry, Cal.com)

Out of scope: legal advice. Claude drafts; a lawyer reviews.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 62.1 Legal drafts
Rewrite each legal page to match the product exactly:
- data categories (including sensitive data and why), purposes and lawful bases
- retention
- the AI processing description (Anthropic as a sub-processor, how the AI memory works, opt-out by deletion)
- the crisis policy
- 18+
- refunds per Q29
- the subscription auto-renewal disclosure
- the community rules
- the medical and fitness and fighting disclaimers
- cookie and analytics consent
- contact
- the governing law placeholder per Q28, as a visible "[Gibson to confirm]" bracket inside the draft, which is acceptable because the banner marks the draft

Bump the `version` in the frontmatter.

### 62.2 Consents
Record terms and privacy acceptance with the version at sign-up. When a version changes, the member sees a re-acceptance dialog on the next login. Admin can see consent counts.

### 62.3 Disclaimer audit
Confirm placement:
- fitness and testosterone lessons, nutrition calculators and the body tracker (medical)
- fighting lessons (fighting)
- coach and AI features (AI)
- money tools (financial)
- Forge (results depend on effort)

Write a table in the report with each location and its evidence.

### 62.4 Crisis resources
Verify every helpline number and URL in `crisis-resources.ts` against the official sources (fetch the official pages if the network allows; otherwise list them for Gibson to verify). Record the date verified. Confirm Gibson has approved the crisis message.

### 62.5 Auto-renewal and payments compliance
Pricing and checkout show the renewal terms, the trial end and the cancellation path clearly. The cancellation flow is easy, as Part 51 built it.

### 62.6 Launch checklist
`docs/legal/launch-checklist.md` lists every item and its status:
- the lawyer review of each page
- the business entity
- the privacy contact
- the sub-processor DPAs signed
- the Stripe business verification
- the store privacy labels (for later)

Production payments are blocked until the terms, privacy and refunds pages have `legalReviewed: true`. Add a startup check in production with `STRIPE_LIVE=true`.

## Acceptance criteria
1. All 8 legal pages are complete drafts consistent with the product. The report has a "claims vs implementation" table.
2. The consent records are written at sign-up with the version. Re-acceptance triggers on a version bump (e2e).
3. Every disclaimer location in the table has evidence.
4. The crisis resources show a verification date, and Gibson's approval of the crisis message is recorded.
5. With `STRIPE_LIVE=true` and any of the 3 key pages unreviewed, the app refuses to start in production (unit test of the guard).
6. The launch checklist exists, with the owner and status for each item.

## Tests to write
- Unit: the legal review guard and the consent version comparison.
- E2E (`@part62`): sign-up records consent; re-acceptance dialog; the legal pages render with the banner.
- Content check: frontmatter versions present.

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
Write a table in the report with one line for every task (62.1–62.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /legal/terms, /legal/privacy, /legal/refunds, /legal/community-guidelines, /legal/disclaimer, /legal/ai-disclaimer, /legal/cookies, /legal/accessibility

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 62` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the claims-vs-implementation table and the disclaimer table.

### Report
Write `docs/reports/part-62-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-62/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 62.1–62.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (62.C1, 62.C2 and 62.C3 ticked).
- [ ] `docs/reports/part-62-report.md` is written (62.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 62: Legal pages and compliance`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 63: Production deploy and launch** (`docs/prompts/part-63-production-deploy.md`). It depends on: 62. Do not start it until Gibson says "Continue", "Next part" or "Start Part 63".
