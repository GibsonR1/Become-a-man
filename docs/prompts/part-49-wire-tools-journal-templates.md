# Part 49: Wire tools, journal and templates

> **Stage:** D Backend and wiring · **Depends on:** 46 · **Checklist:** Part 49 in `docs/CHECKLIST.md`
> **PLAN.md:** Tools (journal, vision board, life plan, values, role models, routines, focus timer); Templates
> **BUILD_PLAN.md:** §7 journal_entries, vision_items (Storage), personal_values, personal_code, role_models, life_plans, routines, template_entries, focus_sessions

## Goal
Swap every tool to Supabase:
- the journal (all kinds)
- vision board images in private Storage with signed URLs
- life plan, values and personal code, role models (presets and own), routines, focus sessions and template entries

The contract suites pass, and the flags are set to wired.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 49": the boxes you will tick
4. docs/BUILD_PLAN.md §7 (tools tables, Storage buckets)
5. docs/reports/part-29-report.md, part-30-report.md, part-31-report.md, part-46-report.md

## Scope
In scope: the Supabase JournalRepository, ToolsRepository and TemplateRepository; Storage upload through signed upload URLs with short-lived signed read URLs (60 minutes); avatars to the public bucket; flags.
Out of scope: journal insights AI (Part 53).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 49.1 Journal
Implement the full repository with search (Postgres full-text on body, own rows only) and the extra-private flag column for confession entries (a small migration: `exclude_from_ai bool default false`).

### 49.2 Storage helpers
`lib/storage.ts`:
- `createUploadUrl(bucket, userId, ext)` checks the type and size server-side
- `signedReadUrl(path)`

Vision items and avatars use them. Deleting a vision item also deletes the object.

### 49.3 The other tools
Implement the remaining repositories for life plans, values and code, role models, routines, templates, focus sessions and the skill tree (skills live in `man_profile.skills`, practice in `tracker_entries` type `skill`; the weekly practice mission job joins the Part 53 daily briefing cron). Role model presets come from the database (seeded from the library role models during content sync; extend the Part 45 sync).

### 49.4 Flags and contracts
Set every tool to wired. Register the contract suites.

## Acceptance criteria
1. The contract suites pass on both sources for the journal, tools and templates.
2. Vision images upload to `vision/{user_id}/…`. The signed URL works for the owner. Another user's request for the object fails (e2e plus the Storage policy test from Part 42).
3. Deleting a vision item removes the Storage object (integration).
4. Journal search returns only the member's own entries. The confession `exclude_from_ai` flag persists.
5. Every tool page works in Supabase mode (e2e covering each tool once).

## Tests to write
- Contract: journal, tools and templates.
- Integration: storage upload, read and delete.
- E2E (`@part49`, Supabase mode): each tool once; image privacy.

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
Write a table in the report with one line for every task (49.1–49.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/tools/journal, /app/tools/vision-board, /app/tools/life-plan, /app/tools/values, /app/tools/role-models, /app/tools/routines, /app/tools/focus, /app/tools/templates

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 49` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm no public URLs are ever generated for the `vision` bucket.

### Report
Write `docs/reports/part-49-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-49/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 49.1–49.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (49.C1, 49.C2 and 49.C3 ticked).
- [ ] `docs/reports/part-49-report.md` is written (49.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 49: Wire tools, journal and templates`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 50: Stripe subscriptions** (`docs/prompts/part-50-stripe-subscriptions.md`). It depends on: 44. Do not start it until Gibson says "Continue", "Next part" or "Start Part 50".
