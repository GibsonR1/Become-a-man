# Part 24: Scenario Simulator and Manipulation Detector UI

> **Stage:** C Front end on mock data · **Depends on:** 23 · **Checklist:** Part 24 in `docs/CHECKLIST.md`
> **PLAN.md:** AI features 6 (Scenario Simulator: job interview, sales call, approaching a woman, setting a boundary, resisting a manipulation tactic; AI scores and coaches) and 7 (Manipulation Detector: names tactics, suggests honest response; defensive by design); Safety (manipulation content)
> **BUILD_PLAN.md:** §4.3 simulator and detector routes

## Goal
Build two practice tools on mock AI responses:
- the **Scenario Simulator**: pick a hard conversation, role-play it with the AI, then get a score and coaching
- the **Manipulation Detector**: paste a message or describe a situation, see the named tactics and an honest response

Both are framed strictly for recognition, defence and honest leadership.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 24": the boxes you will tick
4. docs/PLAN.md → "AI features" items 6 and 7; "Safety, legal and risks" (manipulation row); "Brand" personality
5. docs/BUILD_PLAN.md §4.3, §11 item 8
6. docs/QUESTIONS.md Q24 (shared limit)
7. docs/reports/part-23-report.md

## Scope
In scope:
- the scenario catalogue in `content/scenarios/*.md`
- the simulator list, run and score screens
- the detector form and result
- mock responses, gating (Simulator for Pro, Detector for Core), and usage counting

Out of scope: the live AI (Part 54).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 24.1 Scenario catalogue
Write `content/scenarios/*.md` with frontmatter: slug, title, pillar, difficulty, the AI's role, the member's goal, success criteria (3 to 5) and a safety note. Write the five scenarios from the plan:
1. Job interview
2. Sales call
3. Approaching a woman respectfully. The success criteria are about honesty, confidence and respecting a "no".
4. Setting a boundary
5. Resisting a manipulation tactic

Add a sixth: Asking for a raise. Each scenario includes a "what good looks like" paragraph.

### 24.2 /app/coach/simulator
ScenarioCards (title, pillar, difficulty, minutes) with "Start" buttons. For lower tiers, show a LockedOverlay with an UpgradePrompt naming Pro. A history list shows past attempts with their scores.

### 24.3 Run a scenario
`/app/coach/simulator/[scenario]`:
- A brief screen: the setting, your goal and the success criteria. A "Begin" button.
- Then a ChatThread where the AI plays its role (mock replies), with turn counting (max 12 turns) and an "End and get feedback" button.
- The ScoreCard shows:
  - a score from 0 to 100
  - the criteria met or missed, with quotes from the member's own lines
  - one strength and one thing to practise
  - a NextActionCard
- Retry the scenario.

### 24.4 /app/coach/detector
- A Textarea ("Paste a message or describe what happened"), a context select (partner, family, work, friend, online, sales pitch) and Analyse.
- The result:
  - a TacticList: each tactic named, with a plain explanation and the quoted evidence. Tactics include guilt-tripping, gaslighting, love-bombing and false urgency, plus others in the taxonomy.
  - a confidence level as text
  - an HonestResponseCard with a suggested reply
  - a "No manipulation found" state
- Safety copy: "This tool helps you recognise manipulation and respond honestly. It won't help anyone manipulate others."
- If the input asks how to manipulate someone, the mock returns a refusal with redirect copy. Write the refusal text here; Part 54 makes the AI follow the same text.

### 24.5 Tactic taxonomy
`packages/core/src/ai/tactics.ts` holds the tactic taxonomy: id, name, plain definition and an example. The Detector output schema `DetectorResultSchema` lives in core for reuse in Part 54.

## Acceptance criteria
1. All five plan scenarios, plus the raise scenario, are listed and runnable. Free and Core see the Pro lock (e2e).
2. A run caps at 12 turns. "End and get feedback" shows a ScoreCard with criteria met and missed, a strength, a thing to practise and a next action.
3. The detector shows tactics with evidence for the fixture text, the "none found" state for neutral text, and the refusal for a "how do I manipulate…" request (e2e on mock).
4. Both tools count against the AI usage meter and respect the limit state.
5. The approach scenario's success criteria explicitly include respecting a "no". Check it in Check 2.
6. axe passes on the list, run, score and detector result screens in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the scenario frontmatter schema, `DetectorResultSchema` and the tactic taxonomy integrity.
- Component: `ScoreCard` and `TacticList`.
- E2E (`@part24`): run a scenario to feedback as pro; the detector happy, none and refusal paths as core; gating for free.
- Accessibility: all screens.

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
Write a table in the report with one line for every task (24.1–24.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/coach/simulator, /app/coach/simulator/[scenario], /app/coach/detector

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 24` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: brand and safety review of every scenario and the detector copy against PLAN.md "Character first" and the manipulation risk row.

### Report
Write `docs/reports/part-24-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-24/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 24.1–24.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (24.C1, 24.C2 and 24.C3 ticked).
- [ ] `docs/reports/part-24-report.md` is written (24.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 24: Scenario Simulator and Manipulation Detector UI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 25: Briefing, Weekly Review, Insights and Plan UI** (`docs/prompts/part-25-ai-reviews-plans-ui.md`). It depends on: 23. Do not start it until Gibson says "Continue", "Next part" or "Start Part 25".
