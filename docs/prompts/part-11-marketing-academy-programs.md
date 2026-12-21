# Part 11: Marketing: Academy and Programs

> **Stage:** C Front end on mock data · **Depends on:** 10 · **Checklist:** Part 11 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Public site (The Academy, Programs); Curriculum architecture (pillars, tracks, levels, programs)
> **BUILD_PLAN.md:** §4.1 academy and programs routes

## Goal
Show visitors the whole curriculum before they join:
- the Academy overview
- a page per pillar
- a preview page per track (levels and lesson titles, with free Foundation tracks marked)
- the Programs index
- a landing page per program

All are statically generated from the mock data source.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 11": the boxes you will tick
4. docs/PLAN.md → "Curriculum architecture" (pillar table, three levels, programs), "Site map and user flows"
5. docs/BUILD_PLAN.md §4.1
6. docs/QUESTIONS.md Q02 (free tracks), Q13 (7-Day and 30-Day Reset)
7. docs/reports/part-10-report.md

## Scope
In scope: the five route patterns above, `generateStaticParams` from the curriculum repository, metadata per page, and program day outlines.
Out of scope: logged-in Learn pages (Part 19) and enrollment (Part 21).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 11.1 /academy
- PageHeader ("The Academy — Six pillars. One man.").
- PillarGrid.
- Under each pillar, a TrackPreviewList: every track with a Free badge where `freePreview` is set and a "Coming soon" badge for tracks with no lessons yet. The badge is shown as a status, which is honest, not a placeholder.
- A three-levels explainer: Foundation, Builder, Master, using the Q15 wording ("Builder level").
- The five-part lesson explainer.
- CTASection.

### 11.2 /academy/[pillar]
- PillarHero: icon, title, why this pillar matters in 2 to 3 sentences of new copy per pillar, and its topics.
- TrackCard grid.
- The programs that touch this pillar.
- CTASection.
- `generateStaticParams` for the six pillars. Unknown slugs return `notFound()`.

### 11.3 /academy/[pillar]/[track]
- TrackHeader with the summary and pillar chip.
- LevelAccordion for the three levels, each listing lesson titles as preview LessonCards. Lesson bodies are never shown on public pages. Foundation is marked "Free" if the track is a free preview, otherwise "Core".
- "What you'll be able to do" bullets.
- CTA "Start this track free" or "Join to unlock".
- Static params for all tracks.

### 11.4 /programs and /programs/[slug]
- The index shows a ProgramCard grid of the 7 programs (7-Day Reset, 30-Day Reset, Discipline Bootcamp, Confidence and Approach, Career Launch, Marriage-Ready Man, Redemption Road), with duration, tier and pillars.
- The landing page has:
  - ProgramHero
  - who it's for (linked to the plan's personas, written for members)
  - a DayOutline (week-by-week focus; full day titles for the 7-Day Reset)
  - outcomes
  - an FAQ
  - a CTA that respects tier: "Start free" for the 7-Day Reset, "Included in Core" for the others

### 11.5 Write the copy
Write the pillar "why it matters" copy and the program descriptions in `features/marketing/academy/copy.ts`. Frame Connection-pillar content around becoming a good man and partner. The manipulation track is titled "Spotting manipulation" (plan safety rule).

### 11.6 Metadata and structured data
Add a unique title and description per page, OG images (the generic one is fine), `Course` JSON-LD on track pages, and breadcrumbs (`nav aria-label="Breadcrumb"`) with BreadcrumbList JSON-LD.

## Acceptance criteria
1. `/academy` lists all six pillars and all 34 tracks from PLAN.md (Q56), with the 6 Q02 free tracks badged Free.
2. Every pillar and track URL is statically generated. Unknown slugs return 404 (e2e).
3. Track pages show three levels and lesson titles, and no lesson body text (e2e asserts that the lesson summary is visible and the body is absent).
4. The 7 programs are listed. The 7-Day Reset shows "Start free", and the others show their tier.
5. The track titled with manipulation reads "Spotting manipulation".
6. Breadcrumbs are present and correct on pillar and track pages, and the JSON-LD validates (unit test parsing the script tag).
7. No horizontal scroll at 375. axe passes on a sample of each route type in both themes.

## Tests to write
- Unit: the curriculum mapping helpers (tracks by pillar, free badge logic) and JSON-LD builders.
- E2E (`@part11`): navigate Home → pillar → track → back via breadcrumb; 404 for a bad slug; program CTA labels.
- Accessibility: registry entries for one pillar, one track and one program (concrete slugs).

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
Write a table in the report with one line for every task (11.1–11.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /academy, /academy/[pillar], /academy/[pillar]/[track], /programs, /programs/[slug]

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 11` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: a table in the report that maps each of the 34 tracks in PLAN.md to its URL and confirms it renders.

### Report
Write `docs/reports/part-11-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-11/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 11.1–11.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (11.C1, 11.C2 and 11.C3 ticked).
- [ ] `docs/reports/part-11-report.md` is written (11.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 11: Marketing: Academy and Programs`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 12: Marketing: Pricing and Forge** (`docs/prompts/part-12-marketing-pricing-forge.md`). It depends on: 10. Do not start it until Gibson says "Continue", "Next part" or "Start Part 12".
