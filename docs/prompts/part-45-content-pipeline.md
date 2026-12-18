# Part 45: Content pipeline (MDX to database)

> **Stage:** D Backend and wiring · **Depends on:** 42 · **Checklist:** Part 45 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack (Content: lessons as MDX files in the repo at first); Curriculum architecture; Academy video production (script each lesson to the five-part template)
> **BUILD_PLAN.md:** §3 content/, §7 lessons.content_path and content_hash, §4.4 content manager sync status

## Goal
Make `content/` the source of truth for curriculum and library metadata:
- a validated loader for every content type
- a sync script that upserts pillars, tracks, levels, lessons, programs and days, library items, badges and scenarios into Supabase, with content hashes
- lesson bodies served from MDX after a server-side entitlement check
- lesson authoring templates and the 3 MVP tracks' Foundation lesson files in place for Gibson

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 45": the boxes you will tick
4. docs/BUILD_PLAN.md §3 (content/), §7.4 (lessons, library_items), §4.4 (sync status)
5. docs/PLAN.md → "Curriculum architecture", "Academy video production", "Content production and the movement"
6. docs/QUESTIONS.md Q02, Q17
7. docs/reports/part-13-report.md and part-20-report.md (the loaders) and part-42-report.md

## Scope
In scope:
- the generalised loader in `packages/core/src/content` plus the app loader
- `scripts/content-sync.ts` (dry-run and apply)
- a CI validation job
- `content/_templates/lesson.mdx` and the authoring guide `docs/content-guide.md`
- 15 Foundation lesson files for the 3 MVP tracks (5 each), with drafts written for Gibson to edit, frontmatter complete and status draft
- the Supabase CurriculumRepository and LibraryRepository (read paths)

Out of scope: video uploads (Part 55) and writing Builder or Master lessons (Gibson's work later).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 45.1 Content loader
`loadContent()` returns typed collections: pillars (`pillars.json`), tracks (`track.mdx` frontmatter), lessons, programs, library, scenarios, templates and badges. It validates with the core schemas and checks cross-references: a lesson's track exists, program days reference real lessons, and library links resolve. It computes a `content_hash` (sha256 of frontmatter plus body) for each item.

### 45.2 Sync script
`scripts/content-sync.ts`:
- `--dry-run` prints the planned inserts, updates and archives
- `--apply` upserts by slug using the admin client, inside one transaction per type, and archives database rows whose file is gone (it never hard-deletes progress-linked rows)
- it writes the `content_hash`, and it is idempotent

Scripts: `pnpm content:check` (validate only, runs in CI) and `pnpm content:sync`.

### 45.3 Serving bodies
The lesson page in Supabase mode loads metadata from the database and the body from the MDX file by `content_path`, **only after** `can(tier, lesson)` passes on the server. Library item bodies come from the database through a server query that uses the admin client after the tier check. That is acceptable only because the check happens first; add a code comment and a test.

### 45.4 Authoring kit
- `content/_templates/lesson.mdx` follows the five-part structure with guidance comments.
- `docs/content-guide.md` covers how to write a lesson (5 to 12 minutes, five parts, the mission rules for 24 to 72 hours, disclaimers, voice), how to add a library item, and how to run `content:check` and `content:sync`.
- Write the 15 Foundation lesson files for Discipline, Mindset and Fitness, with full drafts in the brand voice. Mark each `status: draft`. Published status is Gibson's decision.

### 45.5 Supabase repositories
CurriculumRepository and LibraryRepository read methods on Supabase. Run the Part 08 contract suites for curriculum and library against Supabase.

## Acceptance criteria
1. `pnpm content:check` validates every content file and reports broken cross-references with the file and field. CI runs it.
2. `pnpm content:sync --dry-run` then `--apply` populates Supabase. A second apply makes no changes. Removing a file archives its row.
3. In Supabase mode, Learn and lesson pages render from synced data. A Free user's request for a Core lesson returns no body text in the HTML (e2e).
4. 15 Foundation lesson files exist, are valid and are marked draft. The content guide exists.
5. The admin content manager's sync status (Part 38) is correct against real hashes (e2e: change a file, see "MDX changed").
6. The contract suites for curriculum and library pass against Supabase.

## Tests to write
- Unit: the loader cross-reference checks and the hash stability.
- Integration: the sync script against the local stack (apply twice, archive on delete).
- Contract: curriculum and library on Supabase.
- E2E (`@part45`, Supabase mode): learn and lesson pages render; gating with no body leak; sync status.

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
Write a table in the report with one line for every task (45.1–45.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn/discipline-and-responsibility, /app/library

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 45` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the report lists every content type and its sync result counts.

### Report
Write `docs/reports/part-45-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-45/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 45.1–45.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (45.C1, 45.C2 and 45.C3 ticked).
- [ ] `docs/reports/part-45-report.md` is written (45.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 45: Content pipeline (MDX to database)`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 46: Wire profile, onboarding, dashboard and missions** (`docs/prompts/part-46-wire-profile-onboarding-dashboard.md`). It depends on: 44, 45. Do not start it until Gibson says "Continue", "Next part" or "Start Part 46".
