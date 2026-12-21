# Part 30: Tools: vision board, life plan, values and role models

> **Stage:** C Front end on mock data · **Depends on:** 29 · **Checklist:** Part 30 in `docs/CHECKLIST.md`
> **PLAN.md:** Tools → Vision Board builder (images and statements), Life Plan builder (1, 5 and 10 year vision by pillar), Values Finder (pick and rank core values, write a personal code), Role Model Board (men he studies, traits, lessons)
> **BUILD_PLAN.md:** §4.3 tools routes, §7 vision_items, life_plans, personal_values, personal_code, role_models

## Goal
Build the identity tools:
- the **Vision Board** (images and statements of the man he is becoming)
- the **Life Plan** (1, 5 and 10 year visions per pillar)
- the **Values Finder** (pick, rank and write a personal code)
- the **Role Model Board** (the men he studies, their traits and lessons)
- the **Skill Tree** (the skills he chose in his Man Profile, with levels and weekly practice missions)

These feed the coach's personalization.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 30": the boxes you will tick
4. docs/PLAN.md → "Tools" (these four), "The Man Profile" (role models row)
5. docs/BUILD_PLAN.md §4.3, §7 (vision_items with a Storage path, life_plans, personal_values, personal_code, role_models)
6. docs/reports/part-29-report.md and part-22-report.md (library role models)

## Scope
In scope: the four routes, image upload UI (mock storage keeps a local object URL in the mock store, with real Storage in Part 49), and the values catalogue.
Out of scope: AI suggestions for these tools.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 30.1 Vision Board
- `/app/tools/vision-board` is a responsive grid of VisionItems:
  - **image items:** upload JPG, PNG or WebP up to 5 MB, with client-side resizing to 1600 px and required alt text
  - **statement items:** "I am a man who…"
- Add, edit, delete and reorder with buttons, with a pillar tag on each.
- A "Present mode" full-screen slideshow, with no auto-advance unless the member chooses it, and respecting reduced motion.
- Empty state with 3 example statements to add.

### 30.2 Life Plan
`/app/tools/life-plan` is a LifePlanMatrix: rows for the six pillars and columns for 1 year, 5 years and 10 years. Each cell is a short Textarea with autosave and a saved indicator. On mobile it becomes tabs per horizon with a pillar accordion. A "Use my onboarding vision" button prefills the 1-year Mission cell from the onboarding vision.

### 30.3 Values Finder
`/app/tools/values` has three steps:
1. Pick 5 to 10 values from a catalogue of about 50 (`packages/core/src/constants/values.ts`), or add your own.
2. Rank the top 5 with Move up and Move down buttons (accessible, no drag needed).
3. Write your personal code in an editor, with a starter template generated from the ranked values ("I keep my word…").

It shows the code as a styled card, with "Use as Daily Code" (shown on the dashboard quote slot and, later, the widget).

### 30.4 Role Model Board
`/app/tools/role-models` shows RoleModelCards (name, traits as chips, "lessons from him", linked library profile). Add from the library presets (Combobox) or create your own. Edit, remove and reorder. Onboarding role models appear here automatically. Each card has a "What would he do?" button that opens the coach with a prefilled prompt (a link to `/app/coach?prompt=…`).

### 30.5 Tier
All five are Core and above. Free sees a LockedOverlay with an example.

### 30.6 Skill Tree
PLAN.md's Man Profile says "Skills to build → Skill tree and weekly practice missions".
- `content/skills/*.json` defines skills (public speaking, cooking, coding, a language, fighting, plus 5 more from the career paths), each with three levels (Novice, Competent, Proficient), the practice minutes per level and a bank of weekly practice missions. Validated by `SkillDefinitionSchema` in core.
- `/app/tools/skills` shows a SkillTree: one node per chosen skill (from `man_profile.skills`), its level, a ProgressRing of practice minutes toward the next level, and "Add skill" / "Remove skill" (which edit the Man Profile).
- Each Monday the member's weekly practice mission per skill is suggested on Today through the missions repository (source `skill`). Logging practice writes a `tracker_entries` row with type `skill` (add `skill` to the `tracker_type` enum in BUILD_PLAN §7 and the mock schema) and minutes as the value.
- Custom skills (free text from onboarding) get a generic three-level tree with general practice missions.
- Fighting shows the safety disclaimer.

## Acceptance criteria
1. Vision images require alt text before saving. Files over 5 MB or the wrong type are rejected with clear errors. Reordering works by keyboard (e2e).
2. Present mode has no auto-advance by default and honours reduced motion.
3. Life Plan autosaves each cell and shows the saved state. The mobile layout uses tabs and an accordion with no horizontal scroll.
4. The Values Finder enforces 5 to 10 picks and a top-5 ranking by buttons. The code editor's starter text uses the ranked values. "Use as Daily Code" shows on the dashboard.
5. Role models from onboarding appear on the board. "What would he do?" opens the coach with the prompt prefilled.
6. The Skill Tree shows every skill from the Man Profile with its level. Logging 30 minutes of practice moves the ring. A weekly practice mission appears on Today for each skill (unit test of the suggestion rule, plus e2e).
7. The Core lock works for Free on all five tools.
8. axe passes on all five routes, including the upload dialog and present mode, in both themes.

## Tests to write
- Unit: the values catalogue integrity, the starter code generation, the skill definitions schema, level thresholds and the weekly practice mission suggestion.
- Component: `VisionItemForm` (alt required, size and type checks) and `ValueRanker` (keyboard).
- E2E (`@part30`): build a vision board with one image and one statement; life plan autosave; values to code to Daily Code; role model to coach prompt; log skill practice and see the level ring move.
- Accessibility: all five routes.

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
Write a table in the report with one line for every task (30.1–30.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/tools/vision-board, /app/tools/life-plan, /app/tools/values, /app/tools/role-models, /app/tools/skills

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 30` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: try the image upload at 375 px with a large photo and confirm the resize and the preview behave.

### Report
Write `docs/reports/part-30-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-30/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 30.1–30.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (30.C1, 30.C2 and 30.C3 ticked).
- [ ] `docs/reports/part-30-report.md` is written (30.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 30: Tools: vision board, life plan, values and role models`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 31: Tools: calculators and templates** (`docs/prompts/part-31-tools-calculators-templates.md`). It depends on: 29. Do not start it until Gibson says "Continue", "Next part" or "Start Part 31".
