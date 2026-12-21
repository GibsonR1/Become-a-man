# Part 38: Admin: content manager, moderation and Forge pipeline

> **Stage:** C Front end on mock data · **Depends on:** 37 · **Checklist:** Part 38 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Admin (content manager, moderation); Business model (high-ticket application pipeline); Key flows (High ticket)
> **BUILD_PLAN.md:** §4.4 content, moderation and forge routes

## Goal
Finish the admin UI on mock data:
- the **content manager** (browse tracks, lessons, programs and library items; preview; publish or draft; tier; order; video ID; sync status with MDX files, per Q17)
- the **moderation queue** (reports with hide, warn, ban and dismiss), open to moderators
- the **Forge applications pipeline** (status board and detail)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 38": the boxes you will tick
4. docs/PLAN.md → Site map (Admin), "High-ticket offer"
5. docs/BUILD_PLAN.md §4.4
6. docs/QUESTIONS.md Q17 (content manager scope), Q32 (moderator role)
7. docs/reports/part-37-report.md and part-33-report.md (reports)

## Scope
In scope: the four route groups, the editors for database-backed fields only, the MDX preview, the moderation actions (mock) and the Forge kanban (mock).
Out of scope: editing lesson bodies in the browser (Deferred until the CMS), the real sync (Part 45) and real moderation (Part 71).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 38.1 Content list
`/admin/content` has tabs for Tracks, Lessons, Programs and Library. Each is a DataTable with status, tier, order, last synced and sync status (In sync, MDX changed, or Missing file) badges. Filter by pillar and track.

### 38.2 Content editors
`/admin/content/{type}/[id]` is the ContentEditor for database fields only: title (read-only if it comes from MDX, with a note), status, tier required, sort order, video playback ID, captions path, and free preview for tracks.
- An MDX preview panel renders the lesson exactly as a member sees it, through the lesson layout from Part 20.
- Every save writes an audit entry.
- Library items, which live in the database, are fully editable: title, type, body markdown with preview, pillars, topics, tier and faith tag.

### 38.3 Moderation
`/admin/moderation` (`requireModerator()`) shows a ReportQueue by status (open, actioned, dismissed). Each report shows the content in context, the reporter's reason and the history. Actions:
- hide the content
- warn the member (a template message)
- suspend from the community for N days
- ban
- dismiss

All except dismiss ask for confirmation and are written to the audit log. Self-harm concern reports are pinned at the top with the crisis guidance for moderators (how to respond and the resources).

### 38.4 Forge pipeline
`/admin/forge` is a KanbanBoard with columns New, Reviewing, Call booked, Accepted, Declined and Withdrawn. Moving cards uses buttons ("Move to…") as well as drag. The ApplicationDetail shows the answers, notes and an email template to send a booking link (mock), plus accept and decline with confirmation.

## Acceptance criteria
1. The content manager lists every type with sync status badges. Editing a database field saves and audits. MDX-sourced titles are read-only with an explanation.
2. The lesson preview matches the member lesson page (shared component, e2e screenshot compare at 1280).
3. Moderators can use `/admin/moderation`, and only admins can use the other admin routes (e2e with a moderator persona, which this part adds).
4. Hide removes the post from the member feed in mock. Every action is audited. Self-harm reports are pinned at the top.
5. Forge cards move between columns by buttons and by drag. Accept and decline ask for confirmation.
6. axe passes on all routes in both themes.

## Tests to write
- Unit: the sync status calculator (`content_hash` compared with the file hash) and the moderation action reducer.
- Component: `ContentEditor` (read-only MDX fields) and `KanbanBoard` (button moves).
- E2E (`@part38`): edit a lesson tier; hide a reported post and check the feed; move a Forge application; moderator access.
- Accessibility: all routes.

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
Write a table in the report with one line for every task (38.1–38.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /admin/content, /admin/content/lessons/[id], /admin/moderation, /admin/forge

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 38` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Add a `moderator` persona to the mock personas (Part 08 seeds) and note it in the report.

### Report
Write `docs/reports/part-38-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-38/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 38.1–38.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (38.C1, 38.C2 and 38.C3 ticked).
- [ ] `docs/reports/part-38-report.md` is written (38.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 38: Admin: content manager, moderation and Forge pipeline`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 39: Notifications centre and Stage C review** (`docs/prompts/part-39-notifications-stage-c-review.md`). It depends on: 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38. Do not start it until Gibson says "Continue", "Next part" or "Start Part 39".
