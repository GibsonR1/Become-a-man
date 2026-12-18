# Part 31: Tools: calculators and templates

> **Stage:** C Front end on mock data · **Depends on:** 29 · **Checklist:** Part 31 in `docs/CHECKLIST.md`
> **PLAN.md:** Tools → Calculators (calories and macros, savings and compound growth, hourly worth); Templates (downloadable and fillable in-app: weekly planner, morning routine, goal-setting sheet, workout program, meal plan, budget, CV and LinkedIn profile, sales script, first-date planning checklist, conflict conversation script, personal code of honor, 90-day transformation tracker)
> **BUILD_PLAN.md:** §4.3 calculators and templates routes, §7 template_entries

## Goal
Build the three calculators, with pure formulas in core and accessible forms, and all 12 fillable templates, which are saved in-app and printable or savable as PDF through a print stylesheet (Q34).

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 31": the boxes you will tick
4. docs/PLAN.md → "Tools" (calculators), "Templates" (all 12)
5. docs/BUILD_PLAN.md §4.3, §7 template_entries
6. docs/QUESTIONS.md Q34
7. docs/reports/part-29-report.md and part-13-report.md (resource print pages)

## Scope
In scope:
- the calculator formulas in core with tests, and the three calculator pages
- the template definitions as JSON (`content/templates/*.json`): field schemas, with sections, field types and help text
- a generic TemplateForm renderer, the template list, the save action and the print layout

Out of scope: server-side PDF generation (Deferred, Q34).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 31.1 Calculator formulas
`packages/core/src/calculators/`:
- **Calories and macros:** Mifflin-St Jeor BMR, an activity multiplier, a goal adjustment (cut, maintain or bulk), and macro splits for protein, fat and carbs, in metric or imperial
- **Compound growth:** principal, monthly contribution, annual rate, years and compounding monthly, giving a yearly table and the final value
- **Hourly worth:** annual income or a side hustle, hours worked, commute and prep hours, giving the true hourly rate

Unit test against known reference values.

### 31.2 Calculator pages
`/app/tools/calculators/[calc]`:
- a CalculatorForm with labelled inputs, units and inline validation
- the results in CalculatorResult (an `aria-live` summary)
- a chart for compound growth (BarChart by year with a table alternative)
- disclaimers: "Estimates for education. See a doctor or dietitian before major diet changes." and "Not financial advice."
- "Save to goal" or "Set as tracker goal" where relevant (calories become the body tracker goal; compound growth becomes a savings goal)

### 31.3 Template definitions
`content/templates/*.json` holds the 12 templates from PLAN.md, validated by `TemplateDefinitionSchema` in core. Field types are text, textarea, list, table (rows × columns), checkbox list, date and number. Each has real, useful structure. For example:
- the **first-date planning checklist** is about respect, plans and conversation
- the **conflict conversation script** uses a calm "I" statements structure
- the **90-day tracker** is a 13-week table

### 31.4 Templates list and form
- `/app/tools/templates` lists TemplateCards (title, pillar, "Last edited"), with a filter by pillar.
- `/app/tools/templates/[slug]`:
  - the generic **TemplateForm** renders from the definition, with autosave to `template_entries` and a saved state
  - "Print / Save as PDF" opens a print-optimised view (`@media print`: light theme forced, no navigation, page breaks per section)
  - "Start over" with confirmation
- Free sees the list but a lock on opening (templates are Core per PLAN.md). Exception: the 3 lead-magnet templates from Part 13 stay public as resources.

## Acceptance criteria
1. The calculator formulas match the reference values within rounding (unit tests: at least 3 cases each).
2. Calculator inputs validate and the results announce. Imperial and metric give equivalent results.
3. All 12 templates from PLAN.md exist and validate against the schema. The report lists them, each with its URL.
4. TemplateForm renders every field type, autosaves, and restores after a reload (e2e on 3 different templates including a table type).
5. The print view hides navigation, forces light colours and renders all filled data (e2e with `page.emulateMedia({ media: "print" })` and a screenshot).
6. Free sees the template lock. Core can fill and print.
7. axe passes on the calculators, the list and a template form in both themes.

## Tests to write
- Unit: the three calculators and the template schema validation of all 12 files.
- Component: `TemplateForm` (each field type) and `CalculatorForm` validation.
- E2E (`@part31`): each calculator happy path; fill and print 3 templates; free lock.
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
Write a table in the report with one line for every task (31.1–31.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/tools/calculators/calories-macros, /app/tools/calculators/compound-growth, /app/tools/calculators/hourly-worth, /app/tools/templates, /app/tools/templates/weekly-planner

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 31` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: the coverage line for each of the 12 templates and 3 calculators, with evidence.

### Report
Write `docs/reports/part-31-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-31/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 31.1–31.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (31.C1, 31.C2 and 31.C3 ticked).
- [ ] `docs/reports/part-31-report.md` is written (31.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 31: Tools: calculators and templates`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 32: Ranks, badges and share cards** (`docs/prompts/part-32-gamification-ranks-badges.md`). It depends on: 17. Do not start it until Gibson says "Continue", "Next part" or "Start Part 32".
