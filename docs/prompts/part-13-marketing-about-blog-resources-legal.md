# Part 13: Marketing: About, Blog, Resources, Legal shell

> **Stage:** C Front end on mock data · **Depends on:** 10 · **Checklist:** Part 13 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Blog and Free Resources, About / The Movement, Legal; Content production (newsletter, lead magnets); Safety, legal and risks (legal pages needed)
> **BUILD_PLAN.md:** §4.1 /about, /blog, /resources, /legal/[slug]

## Goal
Build the rest of the public site:
- About / The Movement (Gibson's story, the code, social links)
- the Blog (index and article pages from MDX files)
- Free Resources (lead magnets in exchange for an email)
- the Legal page shell for all seven legal pages, showing clearly marked draft text

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 13": the boxes you will tick
4. docs/PLAN.md → "Site map and user flows" (About, Blog, Legal), "Content production and the movement", "Safety, legal and risks" (legal pages list)
5. docs/BUILD_PLAN.md §4.1, §3 (content/ layout)
6. docs/QUESTIONS.md Q07 (social links config), Q44 (legal drafts with banner)
7. docs/reports/part-10-report.md

## Scope
In scope:
- the MDX loader for blog, resources and legal (a minimal version, generalised in Part 45)
- 3 starter blog posts and 3 resource pages
- the About page and the code
- the legal shell plus first drafts of the seven pages

Out of scope: lesson MDX and the content sync (Part 45), the final legal review (Part 62) and Kit integration (Part 56).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 13.1 MDX loader
`packages/core/src/content/frontmatter.ts` holds the Zod schemas for blog, resource and legal frontmatter: title, description, date, author, tags, draft, `legalReviewed` for legal pages, and `resourceFile` for resources. `apps/web/lib/content/mdx.ts`:
- reads the files with gray-matter
- validates the frontmatter (the build fails on invalid frontmatter)
- compiles with next-mdx-remote RSC `compileMDX`, using remark-gfm and rehype-slug
- maps MDX elements to `Prose` components

### 13.2 /about
- Gibson's story (a first-person draft marked for Gibson in the report).
- "The Movement" mission.
- **The Code**: 8 to 10 lines of a personal code drafted from the brand pillars and values, including respect for women and no hate. Show it as a styled CodeList.
- Social links from site config (TikTok, Instagram, YouTube, Facebook, X).
- Newsletter capture.

### 13.3 Blog
- `/blog` lists ArticleCards from `content/blog/*.mdx`, sorted by date. Drafts are hidden in production. It has a tag filter in the URL.
- `/blog/[slug]` uses ArticleLayout: title, date, reading time, Prose body, a "Related lessons" slot linking to tracks by tag, a newsletter CTA and Article JSON-LD.
- Write 3 real starter posts in the brand voice:
  - "Why discipline beats motivation"
  - "The six pillars of a strong man"
  - "How to spot manipulation (and respond honestly)"

### 13.4 Resources
- `/resources` shows ResourceCards for lead magnets.
- `/resources/[slug]` has a description, a preview and an EmailCaptureForm (`source=resource:<slug>`). On success, it reveals a download link to the template's print page. For now that is a static printable page under `/resources/[slug]/print`; Part 31 builds the fillable versions.
- Create 3 resources: the Weekly planner, the Morning routine and the Personal code of honour, using content from PLAN.md templates.

### 13.5 Legal shell
- `/legal/[slug]` covers `terms`, `privacy`, `refunds`, `community-guidelines`, `disclaimer` (medical and fitness), `ai-disclaimer` and `cookies`. It uses LegalLayout with a table of contents, a "Last updated" date, and a **DraftBanner** shown whenever `legalReviewed: false` ("Draft — pending legal review. Not legal advice."; Q44).
- Write first drafts of each page from the plan's risks table. They must be accurate to the product: data collected, AI use, crisis policy, 18+, refunds per Q29, and the community rules (respect, no hate, no harassment, no manipulation coaching).

### 13.6 Footer links
Make sure every legal link in SiteFooter resolves, and add a "Cookie settings" link, which Part 57 wires.

## Acceptance criteria
1. All seven legal URLs render, each with the DraftBanner while `legalReviewed` is false.
2. Invalid frontmatter in any MDX file fails the build with a message naming the file and field (test with a fixture).
3. The blog index shows the 3 posts newest first. A draft post is hidden in a production build and visible in dev.
4. A resource page reveals its download only after a successful email submit. The error scenario keeps the email and shows retry.
5. The About page lists The Code and the social links come from config (a unit test changes the config and sees the change).
6. Article pages have Article JSON-LD and a reading time.
7. No horizontal scroll at 375. axe passes on each route type in both themes.

## Tests to write
- Unit: the frontmatter schemas, the MDX loader (valid, invalid, draft filtering) and reading time.
- E2E (`@part13`): blog index → article; resource email gate; every legal page shows the banner; footer legal links return 200.
- Accessibility: the registry sweep.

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
Write a table in the report with one line for every task (13.1–13.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /about, /blog, /blog/[slug], /resources, /resources/[slug], /legal/terms, /legal/privacy

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 13` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm the legal drafts match what the app actually does (data, AI, crisis, age, refunds). List the mismatches fixed.

### Report
Write `docs/reports/part-13-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-13/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 13.1–13.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (13.C1, 13.C2 and 13.C3 ticked).
- [ ] `docs/reports/part-13-report.md` is written (13.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 13: Marketing: About, Blog, Resources, Legal shell`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 14: Man Score quiz and waitlist** (`docs/prompts/part-14-man-score-quiz-waitlist.md`). It depends on: 10. Do not start it until Gibson says "Continue", "Next part" or "Start Part 14".
