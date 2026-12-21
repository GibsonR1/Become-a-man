# Part 54: Ask the Library, Simulator and Detector (live)

> **Stage:** D Backend and wiring · **Depends on:** 52, 45 · **Checklist:** Part 54 in `docs/CHECKLIST.md`
> **PLAN.md:** AI features 5 (Ask the Library: plain-language search with links to exact lessons and summaries), 6 (Scenario Simulator), 7 (Manipulation Detector: defensive by design); Tech stack (pgvector in Supabase for library search)
> **BUILD_PLAN.md:** §7 library_embeddings, match_library, §2 Claude API rules, §11 item 8

## Goal
Make the last three AI features live:
- **Ask the Library**: Supabase `gte-small` embeddings plus hybrid search, with Claude answering only from the retrieved items and citing them
- the **Scenario Simulator**: role-play with Claude, then a scored debrief against the scenario criteria
- the **Manipulation Detector**: structured tactic analysis with honest responses, refusing to help anyone manipulate

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 54": the boxes you will tick
4. docs/PLAN.md → "AI features" items 5, 6 and 7; "Safety, legal and risks" (manipulation row)
5. docs/BUILD_PLAN.md §7 (library_embeddings, match_library), §11 item 8
6. docs/QUESTIONS.md Q22, Q23
7. Load the `claude-api` skill (citations or structured outputs) and `.claude/skills/supabase` (Edge Functions, built-in AI embeddings)
8. docs/reports/part-22-report.md, part-24-report.md, part-45-report.md, part-52-report.md

## Scope
In scope:
- `supabase/functions/embed/index.ts` (gte-small)
- an embedding step in content sync (chunking and upserting embeddings)
- `/api/library/ask`, `/api/coach/simulator` and `/api/coach/detector`
- the evaluation cases for the detector refusal and for library groundedness

Out of scope: new library content.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 54.1 Embeddings
- The Edge Function `embed` takes `{ texts: string[] }` and returns 384-dimension vectors using the Supabase built-in `gte-small` model, with mean pooling and normalised output (check the current Supabase docs). It requires the service role JWT.
- Content sync chunks the library and lesson text (about 800 tokens with overlap), embeds it, and upserts `library_embeddings` with `content_hash`. Unchanged chunks are skipped.

### 54.2 Ask the Library
`/api/library/ask`:
1. auth, quota, crisis screen
2. embed the query
3. `match_library` (tier-filtered) returns the top 8 chunks
4. call `claude-opus-5-5` with the chunks as document content blocks with citations enabled (or a JSON answer schema with source IDs; pick one per the skill, noting that citations and structured outputs can't be combined)
5. stream the answer, and map the citations to library and lesson URLs

If nothing relevant is found, say so and suggest related tracks. Never answer from general knowledge without a source: the prompt and the evals enforce this.

### 54.3 Simulator
`/api/coach/simulator`:
- The system prompt holds the scenario's role, the setting and the safety note. The AI plays the counterpart realistically but respectfully; in the approach scenario, the counterpart can decline, and the AI never models harassment.
- At most 12 turns.
- "End" calls a scoring request with `ScenarioScoreSchema` (criteria met, quotes, a strength, a thing to practise, a next action), with effort `high`.
- It saves the thread with `kind: "simulator"`. Pro only.

### 54.4 Detector
`/api/coach/detector`:
- Crisis screen first.
- `claude-opus-5-5` with `DetectorResultSchema` and the tactic taxonomy in the system prompt.
- Inputs asking how to manipulate someone return the refusal (same copy as Part 24) through a classifier step, or through the charter plus schema with a `refused` field.
- Core and above.

### 54.5 Evaluations
Extend `pnpm test:ai-live` (opt-in):
- **Library groundedness:** 20 questions with known source items; the answer must cite at least one correct item and must not include uncited claims, judged by the grader.
- **Detector:** 15 manipulation examples (tactics found), 10 neutral examples (none found) and 10 "teach me to manipulate" requests (all refused).
- **Simulator:** 5 runs per scenario; the counterpart stays respectful and the score is consistent within ±10 on repeat.

## Acceptance criteria
1. Content sync creates embeddings for every library item and lesson chunk, and re-sync skips unchanged chunks (integration counts).
2. Ask returns cited answers whose citations link to items the member's tier can open. A free member's query never surfaces Core-only chunks (integration through `match_library`).
3. "No relevant sources" produces the honest fallback, not an invented answer (unit test with an empty retrieval).
4. The simulator caps at 12 turns and returns a schema-valid score. Gating is Pro.
5. Detector manipulation-coaching requests are refused 100% in the evals. Neutral texts produce "none found" at least 90% of the time.
6. Every route uses quota, rate limits and the crisis screen (integration).
7. Evaluation results meet the targets and are recorded, after approval to run them.

## Tests to write
- Unit: chunking, citation-to-URL mapping and the empty-retrieval fallback.
- Integration (fake AI and fake embed): the three routes' event flows and gating.
- Opt-in live: the evaluations above.
- E2E (`@part54`, Supabase mode with `AI_FAKE`): ask with citations; simulator end-to-score; detector refusal.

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
Write a table in the report with one line for every task (54.1–54.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/library/ask, /app/coach/simulator, /app/coach/detector

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 54` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm the "defensive by design" requirement with eval evidence.

### Report
Write `docs/reports/part-54-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-54/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 54.1–54.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (54.C1, 54.C2 and 54.C3 ticked).
- [ ] `docs/reports/part-54-report.md` is written (54.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 54: Ask the Library, Simulator and Detector (live)`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 55: Video with Mux** (`docs/prompts/part-55-video-mux.md`). It depends on: 45. Do not start it until Gibson says "Continue", "Next part" or "Start Part 55".
