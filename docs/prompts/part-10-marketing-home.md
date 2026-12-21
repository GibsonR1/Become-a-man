# Part 10: Marketing: Home

> **Stage:** C Front end on mock data · **Depends on:** 09 · **Checklist:** Part 10 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Public site (Home); Vision and positioning; Brand and design direction; Content production (build in public, member zero)
> **BUILD_PLAN.md:** §4.1 `/`, §5.4 sections, §6.8 voice

## Goal
Build the Home page, which turns a visitor from TikTok or Instagram into a free member:
- a manifesto hero
- the six pillars
- how it works
- Gibson's member-zero story
- real testimonials only
- a pricing teaser
- a join call to action

Mobile first, fast and in the brand voice.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 10": the boxes you will tick
4. docs/PLAN.md → "Vision and positioning" (mission, promise, differentiators, pillars), "Who it is for", "Brand and design direction", "Growth loops"
5. docs/BUILD_PLAN.md §4.1, §5.4, §6.8
6. docs/QUESTIONS.md Q26 (testimonials), Q27 (photography), Q45 (LAUNCH_MODE)
7. Skills: `copywriting`, `taste-skill:taste-copywriting`, `taste-skill:taste-skill`
8. docs/reports/part-09-report.md

## Scope
In scope: `app/(marketing)/page.tsx` and its feature components in `features/marketing/home/`, the copy, `content/testimonials/` (empty folder with a README describing the consent rule), and metadata.
Out of scope: the Pricing page itself (Part 12), real email capture (Part 56) and the OG image polish (Part 59; a basic one is fine here).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 10.1 Write the Home copy
Write `features/marketing/home/copy.ts` with typed, final-draft copy:
- **Hero:** headline built on the mission ("Become the man you were made to be." or a stronger option; propose three in the report and use the best). The subhead is the plan's promise: "Tell us who you want to become. We'll give you the plan, the knowledge, the tools and the accountability to get there." CTA "Join free", secondary "Take the Man Score quiz".
- **Five differentiators** from the plan.
- **How it works** in four steps: Take the quiz and build your Man Profile → Get your plan → Do today's missions → Track, reflect, rank up.
- **Member-zero story** (a short first-person intro from Gibson, marked for Gibson to edit in the report).
- **FAQ** with 5 short questions.

Voice: strong, honest, brotherly. Never hype-bro. Run the copywriting skill's headline scoring and include the scores in the report.

### 10.2 Build the Home sections
In order:
1. **Hero**, with emblem art (no stock photo, Q27)
2. **"Why Become-A-Man"**: the differentiators as a 1-, 2- or 3-column grid
3. **PillarGrid**, linking to `/academy/[pillar]`
4. **HowItWorks**
5. **A sample dashboard preview**: a static, non-interactive composition of HexagonChart (mini), StreakFlame, MissionCard and XPBar with sample data, labelled "Example dashboard"
6. **StoryBlock**: member zero
7. **TestimonialStrip**: reads `content/testimonials/*.json`; none exist yet, so it renders nothing (Q26)
8. **PricingTeaser**: the three self-serve tiers with "See full pricing"
9. **FAQ**
10. **CTASection**

There is one primary action per viewport: Join free.

### 10.3 Metadata
- Title "Become-A-Man — Training academy for men", a description, canonical from `NEXT_PUBLIC_SITE_URL`, and Open Graph and Twitter tags.
- Add `app/(marketing)/opengraph-image.tsx`, using `next/og` with the emblem, wordmark and headline.
- Add JSON-LD `Organization` and `WebSite` structured data.

### 10.4 Performance basics
- The hero renders without client JavaScript; sections are server components.
- Below-the-fold sections load no client JS except the FAQ accordion.
- No layout shift from fonts (next/font). Images use `next/image` with sizes.

### 10.5 Analytics hooks
Add `data-analytics` attributes on CTAs, for example `data-analytics="home_hero_join"`, so Part 57 can track them without changing markup. No analytics script yet.

## Acceptance criteria
1. At 375 px, the hero headline, subhead and the "Join free" button are visible above the fold at a 375×740 viewport. No horizontal scroll at any width.
2. All six pillars appear with name, icon and description, and each links to its `/academy/[pillar]` page (the links may 404 until Part 11; the e2e for links runs in Part 11).
3. With an empty `content/testimonials/`, no testimonial section or heading renders.
4. Every CTA's href respects `LAUNCH_MODE`.
5. The page has one `h1`, headings in order and landmark structure. axe passes in both themes.
6. No lorem ipsum. The copy passes the brand voice review in the report, and the headline options are scored.
7. Open Graph image route returns a 1200×630 PNG.
8. Lighthouse in mobile emulation, run locally on the production build, scores Performance ≥ 90, Accessibility 100 and SEO ≥ 95. Record the numbers.

## Tests to write
- Component: `TestimonialStrip` reading an empty directory returns null (loader unit test); the CTA href helper with each LAUNCH_MODE.
- E2E (`@part10`): hero visible above the fold at 375; pillar cards count = 6; CTA hrefs per LAUNCH_MODE; OG image responds 200 with `image/png`.
- Accessibility: the registry sweep for `/`.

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
Write a table in the report with one line for every task (10.1–10.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 10` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: include the brand-voice review: every sentence of the copy, checked against PLAN.md "Personality" (strong, honest, brotherly, demanding, hopeful; never bitter, mocking or hype-bro).
- Check 3: Lighthouse numbers in the report.

### Report
Write `docs/reports/part-10-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-10/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 10.1–10.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (10.C1, 10.C2 and 10.C3 ticked).
- [ ] `docs/reports/part-10-report.md` is written (10.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 10: Marketing: Home`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 11: Marketing: Academy and Programs** (`docs/prompts/part-11-marketing-academy-programs.md`). It depends on: 10. Do not start it until Gibson says "Continue", "Next part" or "Start Part 11".
