# Part 75: Content repurposing admin tool

> **Stage:** F Mobile and later · **Depends on:** 58, 53 · **Checklist:** Part 75 in `docs/CHECKLIST.md`
> **PLAN.md:** Content production → One idea, many pieces (each week one core lesson becomes a YouTube video, 5 to 7 short clips, 2 carousels, a newsletter, an academy lesson and an AI coach library entry; build an in-house content repurposing admin tool later); Platform roles table
> **BUILD_PLAN.md:** §4.4 /admin/repurpose

## Goal
Give Gibson the "one idea, many pieces" tool. He pastes or picks one core lesson script, and Claude drafts:
- a YouTube video outline
- 5 to 7 short clip scripts (TikTok, Reels, Shorts)
- 2 carousel outlines
- a newsletter draft (one lesson, one mission, one win)
- an academy lesson MDX draft in the five-part format
- a library entry

All of it is editable and exportable, and nothing is auto-published.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 75": the boxes you will tick
4. docs/PLAN.md → "Content production and the movement" (platform roles table, one idea many pieces), "Brand" voice
5. docs/BUILD_PLAN.md §4.4
6. Load the `claude-api` skill (structured outputs, streaming)
7. docs/content-guide.md and docs/reports/part-53-report.md

## Scope
In scope:
- `/admin/repurpose` (admin only)
- a `repurpose_jobs` table (migration, admin-only RLS)
- `RepurposeOutputSchema` in core
- the generation route using `claude-opus-5-5` with effort `high` and structured output
- per-output editing, regeneration and copy
- "Save lesson draft" writes an MDX file through a download, or opens a pull request through the GitHub API only if Gibson asks
- "Save library entry" creates a draft library item in the database

Out of scope: posting to social platforms (Deferred: platform APIs and policies).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 75.1 Schema
`RepurposeOutputSchema` covers:
- **youtube:** title options, hook, outline sections, CTA
- **clips[5..7]:** hook, script of 30 to 60 seconds, on-screen text, caption, hashtags
- **carousels[2]:** a title, then 6 to 10 slides with a headline and body for each
- **newsletter:** subject, preheader, body with one lesson, one mission and one win placeholder that Gibson fills
- **lesson:** frontmatter plus the five-part MDX body
- **libraryEntry:** type, title, summary, body and pillars

### 75.2 Generation
The route takes the source text plus the pillar and track, uses the brand voice rules and the charter's values, and generates in one structured call. Long sources stream. It validates and saves to `repurpose_jobs`. Platform guidance comes from the PLAN.md table (TikTok 30 to 60 seconds, carousel frameworks, YouTube 10 to 20 minutes).

### 75.3 UI
OutputTabs per format. Each output is editable inline with "Regenerate this section", "Copy" and a character count against the platform limits. The lesson tab previews through the lesson layout. The library entry saves as a draft item.

### 75.4 Safety
Outputs run a brand-safety check: a classifier for disrespect toward women, hate and manipulation framing. Flags are shown to Gibson before export.

## Acceptance criteria
1. One source produces all six outputs, validated by the schema: 5 to 7 clips, 2 carousels and the rest (integration with a fake client, plus one opt-in live sample recorded).
2. Each section can be regenerated without losing the edits in other sections.
3. The lesson draft passes `content:check` when downloaded into `content/`.
4. The library entry saves as a draft and never auto-publishes.
5. Brand-safety flags are shown when the fake classifier flags them.
6. Admin only (non-admins get 404). axe passes on the route in both themes.

## Tests to write
- Unit: the schema (bounds) and the lesson draft against the content validator.
- Integration: the generation route with a fake client, and regenerate-section merging.
- E2E (`@part75`): generate → edit → copy → save library draft.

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
Write a table in the report with one line for every task (75.1–75.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /admin/repurpose

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 75` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the PLAN.md "One idea, many pieces" list mapped to outputs, with evidence.

### Report
Write `docs/reports/part-75-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-75/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 75.1–75.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (75.C1, 75.C2 and 75.C3 ticked).
- [ ] `docs/reports/part-75-report.md` is written (75.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 75: Content repurposing admin tool`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Part 75 is the last planned part. After the commit, give Gibson a summary of the whole build, list anything still unticked in `docs/CHECKLIST.md` and the Deferred list, then stop.
