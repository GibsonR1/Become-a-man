# Part 22: Knowledge Library and Ask the Library UI

> **Stage:** C Front end on mock data · **Depends on:** 19 · **Checklist:** Part 22 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum architecture → The Knowledge Library (book summaries, frameworks, role model profiles, scripture and philosophy passages, quotes, glossary; tagged by pillar and topic); AI features 5 (Ask the Library)
> **BUILD_PLAN.md:** §4.3 library routes, §7 library_items

## Goal
Build the Knowledge Library:
- browse and search every item type
- filter by type, pillar and topic
- an item page per type
- the Ask the Library chat-style screen with cited answers, from mock answers now and live in Part 54

Faith passages follow the member's tradition and visibility.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 22": the boxes you will tick
4. docs/PLAN.md → "The Knowledge Library", "AI features" item 5
5. docs/BUILD_PLAN.md §4.3, §7 library_items
6. docs/QUESTIONS.md Q05 (faith), Q16
7. docs/reports/part-19-report.md

## Scope
In scope: `/app/library`, `/app/library/[type]/[slug]` for all six types, `/app/library/ask` with mock answers and citations, and the tier locks.
Out of scope: embeddings and live AI (Part 54).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 22.1 /app/library index
- A SearchInput (URL `?q=`; full-text search in the mock repository over title, summary and topics).
- FilterChips: type (6) and pillar (6 PillarChips), as toggles in the URL.
- A result grid of LibraryCards (type icon, title, summary, pillar chips, lock if the tier requires it).
- Sort: relevance or A–Z. Pagination.
- Empty result state with "Ask the Library instead" linking to `/app/library/ask?q=…`.

### 22.2 Item pages
`/app/library/[type]/[slug]` uses a layout per type:
- **summary:** book, author, key ideas, apply-it actions
- **framework:** steps or diagram card
- **role_model:** a profile with traits, lessons and "What would he do?" prompts, plus "Add to my Role Model Board" (Part 30 tool; the action saves to the mock now)
- **quote:** large QuoteCard
- **passage:** tradition label, text and reflection
- **glossary:** term and definition

Each page has related items by shared topics and links to lessons that reference it.

### 22.3 Faith handling
Passages are tagged by `faith`. When faith is not visible, passages are not *recommended* or shown on the index by default, but a member can still reach them by turning on a "Show faith content" filter. That follows Q05 and Q16: no hard hiding, just less emphasis. Members with a chosen faith see their tradition's passages first.

### 22.4 /app/library/ask
- A question box, then an answer card with streamed text from the mock (30 ms tokens) and numbered citations linking to library items and lessons.
- "Was this helpful?" thumbs, stored in mock.
- Example questions as chips.
- Gate: Core and above (Free sees an UpgradePrompt with an example answer). It counts against the AI usage limit and shows the UsageMeter.
- Disclaimer line: "Answers come from the Become-A-Man library. Check the linked sources."

## Acceptance criteria
1. Search and filters update the URL. Back and forward restore the state, and results match the mock repository (e2e).
2. All six item types render with their layout, and each has at least one seeded example.
3. With faith hidden, passages are not shown on the index by default, but the "Show faith content" filter reveals them. Members with a chosen faith see their tradition first.
4. Locked items show a LockedOverlay. Their body is not in the HTML for lower tiers.
5. Ask the Library streams an answer with citations that link to real seeded items. Free sees the UpgradePrompt.
6. Empty search offers "Ask the Library".
7. axe passes on the index, one page per type, and ask, in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the mock search ranking and the faith ordering rules.
- Component: `LibraryFilters` (URL sync) and `AskAnswer` (citations render as links).
- E2E (`@part22`): search, filter, open the item, back; faith toggle; ask flow; free gating.
- Accessibility: the registry routes, with one item per type.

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
Write a table in the report with one line for every task (22.1–22.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/library, /app/library/summary/[slug], /app/library/ask

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 22` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the report lists the six item types from PLAN.md and the evidence of each.

### Report
Write `docs/reports/part-22-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-22/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 22.1–22.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (22.C1, 22.C2 and 22.C3 ticked).
- [ ] `docs/reports/part-22-report.md` is written (22.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 22: Knowledge Library and Ask the Library UI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 23: Coach chat UI** (`docs/prompts/part-23-coach-chat.md`). It depends on: 17. Do not start it until Gibson says "Continue", "Next part" or "Start Part 23".
