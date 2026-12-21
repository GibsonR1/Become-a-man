# Part 59: Performance and SEO

> **Stage:** E Launch readiness · **Depends on:** 58 · **Checklist:** Part 59 in `docs/CHECKLIST.md`
> **PLAN.md:** Brand (mobile first: most members arrive from TikTok and Instagram on a phone); Site map (public site SEO); Growth loops
> **BUILD_PLAN.md:** §4.1, §6.5, §10

## Goal
Make the site fast on a mid-range phone and easy to find:
- Core Web Vitals budgets enforced in CI with Lighthouse CI
- bundle analysis and fixes
- image and font optimisation, caching and ISR strategy
- complete metadata, sitemap, robots, structured data and OG images

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 59": the boxes you will tick
4. docs/BUILD_PLAN.md §4.1 (public routes), §6.5, §10
5. docs/PLAN.md → "Brand" (mobile first), "Growth loops"
6. Skills: `.claude/skills/react-best-practices` (performance rules), `.claude/skills/deploy-to-vercel` (later reference)
7. docs/reports/part-10-report.md (first Lighthouse numbers) and part-58-report.md

## Scope
In scope:
- @lhci/cli with budgets in CI (mobile emulation)
- `@next/bundle-analyzer` and the bundle fixes
- `sitemap.ts`, `robots.ts`, metadata and canonical URLs, JSON-LD audit, OG images per page type
- caching headers and ISR for public content
- route segment config for dynamic and static rendering

Out of scope: new features.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 59.1 Lighthouse CI
`lighthouserc.json` covers the key public pages and `/app` (with a test user session through Playwright storage state if supported, otherwise the public pages only, with the app measured through a Playwright trace). Budgets:
- Performance ≥ 90 on mobile
- Accessibility = 100
- Best Practices ≥ 95
- SEO ≥ 95
- LCP ≤ 2.5 s, CLS ≤ 0.05, INP proxy (TBT) ≤ 200 ms

CI fails when a budget is broken.

### 59.2 Bundles
Run the analyser. Keep the client JS on marketing pages at or under 100 KB gzip for the first load (record the numbers). Fix by moving to server components, dynamic-importing Recharts, dnd-kit and the Mux player, and removing unused dependencies (knip).

### 59.3 Rendering and caching
- Public curriculum, blog and legal pages are statically generated with revalidation on content sync (`revalidateTag("content")` called by the sync script through a secured endpoint).
- `/app` pages stay dynamic.
- Set cache headers for `/api/og/*`.

### 59.4 SEO
- `sitemap.ts` includes all public routes from content, and excludes drafts and noindex pages.
- `robots.ts` disallows `/app`, `/admin`, `/api` and `/styleguide`.
- Every page has a unique title, description, canonical URL and OG/Twitter tags.
- JSON-LD: Organization and WebSite on Home, Course on tracks, Article on blog posts, Product and Offer on pricing, FAQPage on pricing and Forge, BreadcrumbList.
- `noindex` on waitlist-mode duplicates and auth pages.

### 59.5 Images and fonts
Audit every image for `next/image`, sizes, priority on the LCP image only, and AVIF/WebP. Check that the fonts are subset and use `display: swap` with a fallback metrics adjustment.

## Acceptance criteria
1. Lighthouse CI passes every budget on the listed pages (CI artefact with scores). Record the numbers in the report.
2. Marketing first-load JS is within the budget. The report has a before and after table.
3. `sitemap.xml` lists every public page and no private or draft page (e2e parses it). `robots.txt` disallows the private paths.
4. Every public page has a unique title, description and canonical URL (e2e sweep). JSON-LD validates for each type (a unit test parses it with schema-dts types).
5. Content sync triggers revalidation, and an updated lesson title shows on the public track page without a redeploy (integration).
6. All earlier suites pass.

## Tests to write
- E2E: the sitemap and robots checks, and the metadata uniqueness sweep for public pages.
- Unit: the JSON-LD builders.
- CI: the Lighthouse CI job.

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
Write a table in the report with one line for every task (59.1–59.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /, /academy, /pricing, /man-score, /blog, /app

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 59` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: test on a throttled "Slow 4G" mobile emulation and record the LCP of Home, Pricing and the dashboard.

### Report
Write `docs/reports/part-59-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-59/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 59.1–59.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (59.C1, 59.C2 and 59.C3 ticked).
- [ ] `docs/reports/part-59-report.md` is written (59.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 59: Performance and SEO`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 60: Accessibility audit** (`docs/prompts/part-60-accessibility-audit.md`). It depends on: 59. Do not start it until Gibson says "Continue", "Next part" or "Start Part 60".
