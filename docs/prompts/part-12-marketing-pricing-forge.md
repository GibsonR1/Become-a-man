# Part 12: Marketing: Pricing and Forge

> **Stage:** C Front end on mock data · **Depends on:** 10 · **Checklist:** Part 12 in `docs/CHECKLIST.md`
> **PLAN.md:** Business model (tier table, high-ticket offer, payments); Site map → Pricing, Forge
> **BUILD_PLAN.md:** §4.1 /pricing, /forge, /forge/apply; §5.4 PricingTable, ComparisonTable, FAQ

## Goal
Build the pricing page (tier comparison, monthly/yearly toggle, FAQ, guarantee) and the Forge high-ticket sales page with its multi-step application form. The form validates and "submits" to the mock ForgeRepository; Part 73 adds the real pipeline.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 12": the boxes you will tick
4. docs/PLAN.md → "Business model" (the full tier table, high-ticket offer, other revenue, payments)
5. docs/BUILD_PLAN.md §4.1, §5.4
6. docs/QUESTIONS.md Q03 (prices, trial), Q14 (tier labels), Q24 (AI limits), Q29 (guarantee), Q12 (Forge)
7. docs/reports/part-10-report.md

## Scope
In scope:
- `/pricing`, `/forge`, `/forge/apply` and `/forge/apply/thanks`
- a pricing data module derived from `@bam/core` entitlements
- the application schema in core, and the mock submit

Out of scope: Stripe checkout (Part 50); the Forge admin pipeline and booking (Parts 38 and 73).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 12.1 Pricing data
`features/billing/pricing.ts` builds the display model from `@bam/core` tiers, limits and entitlements, so the prices and features shown always match the gating logic. There is no second copy of the matrix.

### 12.2 /pricing
- PageHeader, then BillingToggle (monthly or yearly, "2 months free" on yearly).
- PricingTable: Free, Core (highlighted, "7-day free trial"), and Pro (Inner Circle).
- Below it, a Forge card linking to `/forge` ("By application").
- ComparisonTable with every row from the PLAN.md tier table: lessons, programs, AI coach, trackers and tools, community, 1-to-1.
- GuaranteeCallout ("14-day money-back guarantee on your first payment", Q29).
- An FAQ with 8 questions: cancel any time, what's in Free, trial terms, yearly savings, the app later, refunds, faith content, and age 18+.
- CTA buttons go to `/signup?plan=core&interval=year` and similar. Without login, the plan is preserved through signup (Part 15 reads it).

### 12.3 /forge
The long-form sales page:
- the hero ("Forge: 12 weeks. A different man.")
- who it is for (the Leader and Rebuilder personas)
- what you get: a custom program, weekly group calls, bi-weekly 1-to-1 calls, direct messaging, a private group with Gibson, and the in-person weekend later
- the process: Apply → Call → Plan → 12 weeks
- the investment: "$3,000–$5,000 depending on the plan, discussed on your call"
- an FAQ
- an Apply CTA

Make no outcome promises that could read as guarantees. Add the disclaimer line "Results depend on your effort."

### 12.4 /forge/apply
- A multi-step form (Stepper, React Hook Form + Zod `ForgeApplicationSchema` in core) in 4 steps:
  1. About you: name, email, age (18+), country
  2. Where you are: current situation, the biggest obstacle (free text with caps)
  3. Where you want to be in 12 weeks, and why now
  4. Commitment: weekly hours, budget range acknowledgement, best times for a call, consent to be contacted
- Progress is saved to sessionStorage so a refresh does not lose answers.
- Each step validates before moving on. Errors are announced and focus moves to the first error.
- Submitting calls a server action that validates with the same schema and calls the mock `forge.submit`, then redirects to `/forge/apply/thanks`.
- The `error` scenario shows an inline error with retry, and keeps the answers.

### 12.5 /forge/apply/thanks
A ConfirmationPanel: "Application received. Gibson reviews every application personally. If it's a fit, you'll get an email to book a call within 5 working days." It links back to the free academy.

## Acceptance criteria
1. Every row and value in the PLAN.md tier table appears in ComparisonTable, with the Q14 tier labels and Q24 limits (the e2e reads the cells).
2. The prices shown come from `@bam/core` (a unit test changes a price constant and sees the display change). Yearly shows $190 and $490.
3. The BillingToggle is a labelled radio group or switch. Toggling updates every price and keeps focus.
4. The Forge application cannot advance past a step with invalid input. Focus moves to the first invalid field, and errors are linked with aria-describedby.
5. Refreshing mid-application keeps the answers. A successful submit shows the thanks page. The `error` scenario keeps the answers and shows retry.
6. Age under 18 is rejected with a clear message.
7. The ComparisonTable at 375 scrolls inside its container with a sticky first column, and the page does not scroll sideways.
8. axe passes on all four routes in both themes, including a step showing errors.

## Tests to write
- Unit: the pricing model built from core; `ForgeApplicationSchema` (valid, invalid, under 18).
- Component: `ForgeApplicationForm.test.tsx` (step validation, sessionStorage restore).
- E2E (`@part12`): toggle prices; complete the application happy path; error scenario; 375 table scroll.
- Accessibility: all four routes, plus the form error state.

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
Write a table in the report with one line for every task (12.1–12.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /pricing, /forge, /forge/apply, /forge/apply/thanks

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 12` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm no outcome guarantees or income claims appear in the Forge or Pricing copy (plan risk: brand trust).

### Report
Write `docs/reports/part-12-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-12/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 12.1–12.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (12.C1, 12.C2 and 12.C3 ticked).
- [ ] `docs/reports/part-12-report.md` is written (12.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 12: Marketing: Pricing and Forge`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 13: Marketing: About, Blog, Resources, Legal shell** (`docs/prompts/part-13-marketing-about-blog-resources-legal.md`). It depends on: 10. Do not start it until Gibson says "Continue", "Next part" or "Start Part 13".
