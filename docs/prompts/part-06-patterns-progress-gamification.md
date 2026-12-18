# Part 06: Progress and gamification patterns

> **Stage:** B Design system · **Depends on:** 05 · **Checklist:** Part 06 in `docs/CHECKLIST.md`
> **PLAN.md:** Core features (dashboard: Man Score hexagon, streaks, progress always visible), Engagement and gamification (ranks, badges), Brand (micro-interactions)
> **BUILD_PLAN.md:** §5.3 (HexagonChart, ProgressRing, StatTile, RankBadge, XPBar, StreakFlame, BadgeMedal, PillarChip, MetricChart), §6.4 Motion, §6.7 item 9

## Goal
Build the patterns that make progress visible:
- the Man Score **HexagonChart** (an accessible SVG radar of the six pillars)
- ProgressRing, StatTile
- RankBadge for all six ranks, XPBar, StreakFlame, BadgeMedal
- PillarChip
- the 30-day MetricChart (line and bar, with Recharts)

They are pure presentational components fed by props, shown on `/styleguide` in every state.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 06": the boxes you will tick
4. docs/BUILD_PLAN.md §5.3 rows for these components, §6.1 pillar marks, §6.4 motion and celebrate timing, §6.7 item 9 (charts need text and table alternatives)
5. docs/PLAN.md → "The dashboard", "Engagement and gamification"
6. docs/QUESTIONS.md Q04 (ranks and XP thresholds), Q31 (Man Score formula, display only here)
7. Skill: `dataviz` (read before writing chart code), `ui-ux-pro-max:ui-ux-pro-max`
8. docs/reports/part-05-report.md

## Scope
In scope: the components listed in the Goal, their styleguide sections and tests, and installing recharts 3.11.x and motion 15.x.
Out of scope: computing scores or XP (core logic is Part 08), data fetching, and the dashboard layout (Part 17).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 06.1 HexagonChart
- Custom SVG with no chart library. Props: `scores: Record<PillarKey, number>` (0 to 100), `compare?: Record<PillarKey, number>` (a second polygon, for example last week, dashed steel), `size: "mini" | "md" | "lg"`, `showLabels` and `highlightWeakest`.
- Draw 6 axes in plan order, starting at the top with Mind and going clockwise. Grid rings at 25, 50, 75 and 100. Bronze polygon fill at 25% opacity with a bronze stroke. Each label shows the pillar icon, name and score.
- Accessibility:
  - `role="img"`, a `<title>` "Man Score by pillar", and a `<desc>` summarising the strongest and weakest pillar
  - an sr-only `<table>` with every pillar score
  - a visible "View as table" toggle shows the same table
- The draw animation takes 900 ms with `celebrate` easing. It is off with reduced motion.
- Empty state: if `scores` is null, show a dashed outline and "Complete onboarding to see your Man Score."
- Mini size (64 to 96 px) has no labels and is used in cards and widgets later.

### 06.2 ProgressRing and StatTile
- **ProgressRing**: value 0 to 100, sizes sm, md and lg, tones accent and steel, a centre label slot, and a complete state with a check icon. It uses `role="progressbar"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and a label.
- **StatTile**: label, value (`tabular-nums`), delta with an arrow icon and a "+3 this week" text (never colour alone), optional icon and `href` (makes it a link), and a loading skeleton.

### 06.3 Ranks and XP
- **RankBadge**: one emblem per rank (Recruit, Initiate, Warrior, Builder, Leader, Patriarch). Each is an SVG built from the shield emblem with a rising number of chevrons or bars and a bronze-to-gold intensity. Sizes sm, md and lg, `showName`, and states current and locked (greyscale with a lock icon and text "Locked").
- **XPBar**: current XP and progress to the next rank threshold. Thresholds come from props, not hard-coded (the core constants arrive in Part 08). Shows "1,240 / 1,500 XP to Warrior" and highlights when within 10% of the next rank.

### 06.4 Streaks and badges
- **StreakFlame**: shows the current count and best, with states:
  - active (bronze flame)
  - at risk (amber, "Log today to keep your streak")
  - broken (muted, "Start a new streak today")
  Each state has an icon and text.
- **BadgeMedal**: icon, title, earned date or locked, and a `new` glow (static ring with reduced motion).
- **PillarChip**: pillar colour mark, icon and label. Static, or a toggle filter with `aria-pressed`. Selected and disabled states.

### 06.5 MetricChart
Recharts wrappers `LineChart30` and `BarChart30`:
- **Props:** `series: {date, value}[]`, `unit`, `goal?` (dashed reference line), `label` and `summary` (a sentence for screen readers).
- **Style:** theme-aware colours from tokens via CSS variables, tooltips that work by keyboard, and a responsive container.
- **Below the chart:** a "View data" disclosure with a table.
- **States:** loading (skeleton), empty ("No entries in the last 30 days. Log your first one.") and error (ErrorState compact).

### 06.6 Styleguide sections
Add a section per component in every state:
- the hexagon with example data
- the hexagon with a comparison polygon
- the empty hexagon
- the mini hexagon
- all six ranks
- each streak state
- the chart's empty, loading and error states

## Acceptance criteria
1. HexagonChart renders 6 labelled axes in plan order. Its `<desc>` names the weakest and strongest pillar, and the table alternative has 6 rows that match the props.
2. HexagonChart's mini size renders with no labels and no overflow at 64 px.
3. With reduced motion, no chart or badge animates (e2e emulation).
4. All six RankBadges render distinct emblems with names. The locked state has a text label, not just greyscale.
5. Every status (streak states, StatTile delta) is conveyed by text or icon as well as colour.
6. MetricChart's loading, empty and error states render. "View data" shows a table with all points.
7. Graphic contrast is at least 3:1 against the surface for strokes and fills in both themes. Check it with the contrast helper in a unit test for the chosen chart colours.
8. axe passes on `/styleguide` in both themes.

## Tests to write
- Component:
  - `HexagonChart.test.tsx`: axis order, desc text, table values, empty state, mini size
  - `ProgressRing.test.tsx`: aria values
  - `StatTile.test.tsx`: delta text
  - `RankBadge.test.tsx`: six ranks and locked
  - `XPBar.test.tsx`: thresholds and near-rank state
  - `StreakFlame.test.tsx`: three states with text
  - `MetricChart.test.tsx`: empty, error and the table toggle
- Unit: the contrast test for chart colours.
- E2E (`@part06`): reduced motion; hexagon "View as table" toggled by keyboard.
- Accessibility: the styleguide sweep.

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
Write a table in the report with one line for every task (06.1–06.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 06` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: look at the hexagon at mini, md and lg sizes in both themes at 375 and 1280. The labels must not collide at 375.

### Report
Write `docs/reports/part-06-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-06/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 06.1–06.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (06.C1, 06.C2 and 06.C3 ticked).
- [ ] `docs/reports/part-06-report.md` is written (06.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 06: Progress and gamification patterns`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 07: Content and interaction patterns** (`docs/prompts/part-07-patterns-content-interaction.md`). It depends on: 06. Do not start it until Gibson says "Continue", "Next part" or "Start Part 7".
