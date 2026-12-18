# Part 04: Form and basic primitives

> **Stage:** B Design system · **Depends on:** 03 · **Checklist:** Part 04 in `docs/CHECKLIST.md`
> **PLAN.md:** Brand and design direction (design system: buttons, accessible rules)
> **BUILD_PLAN.md:** §5.1 Primitives, §6.7 Accessibility, §9 Forms

## Goal
Build the basic, form and inline primitives in `packages/ui` on shadcn/ui and Radix, restyled to our tokens, each with every variant and state from BUILD_PLAN §5.1, a component test, and a `/styleguide` section. These are the building blocks of every form and page.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 04": the boxes you will tick
4. docs/BUILD_PLAN.md §5.1 (the exact component list, props, variants and states), §6 (tokens), §6.7 (accessibility rules), §9 (forms)
5. docs/reports/part-03-report.md
6. Skills: `ui-ux-pro-max:ui-styling` (shadcn plus Tailwind), `.claude/skills/composition-patterns`, `.claude/skills/react-best-practices`

## Scope
In scope:
- Button, IconButton, TextLink, Input (incl. password show/hide), Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, RatingScale, FormField, Label, Badge, Avatar, Tooltip, Skeleton, Spinner, Kbd, VisuallyHidden, SkipLink
- shadcn init configured for the monorepo, with components placed in `packages/ui/src/primitives`
- styleguide sections for every component in every state

Out of scope:
- overlays and feedback (Part 05)
- patterns (Parts 06 and 07)
- any page

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 04.1 Initialise shadcn for the monorepo
- Run the shadcn CLI 4.24.x init in monorepo mode so components land in `packages/ui/src/primitives` and use `cn` from `packages/ui/src/lib/cn.ts`. Use the `radix-ui` package.
- Map shadcn's CSS variable names to **our** tokens: `--primary` maps to `--color-accent`, and so on. Do this in theme.css generation through tokens.ts aliases, so there is still one source.
- Remove default shadcn colours we don't use.

### 04.2 Button and IconButton
- **Button** variants are primary (bronze fill with `on-accent` text), secondary (steel-text outline), ghost, destructive and link. Sizes sm (36 px tall), md (44 px) and lg (52 px).
- Button props: `loading` (spinner, `aria-busy="true"`, keeps its width, ignores clicks), `leftIcon`, `rightIcon`, `asChild` (Radix Slot) and `fullWidth`.
- **IconButton** requires a `label`, shown in a Tooltip and used as `aria-label`. Its minimum target is 44×44.
- States: hover, focus-visible ring, active (pressed scale 0.98, none when reduced motion is on), disabled (`aria-disabled` plus no pointer events and reduced opacity that still meets 3:1 for the boundary).

### 04.3 Text inputs and FormField
- **Input** types: text, email, password (a show/hide toggle button with an accessible label that changes with state), number and search (clear button). Props: `invalid` (sets `aria-invalid`, red border and an error icon), `prefix` and `suffix` slots.
- **Textarea** with `autoGrow` and a `showCount` live count that is announced politely at 90% of `maxLength`.
- **FormField(label, hint, error, required, children)** wires `id`, `htmlFor`, `aria-describedby` (hint and error) and `aria-required`. The error text has a danger icon plus text and is announced through an `aria-live` region.
- **Label** shows "(required)" as text, not just an asterisk.

### 04.4 Choice controls
- **Select** (Radix), **Combobox** (cmdk-based with single and multi modes, multi shows removable chips, `onCreate` for "Add your own", plus empty and loading states), **Checkbox** (with indeterminate), **RadioGroup** (list and card-style options for onboarding), **Switch** and **Slider** (marks and value label).
- **RatingScale** is a 1 to 10 radiogroup of buttons with optional end labels ("Weak" and "Strong"). Arrow keys move the selection. Used in onboarding and the Man Score quiz.

### 04.5 Display primitives
- **Badge**: tones neutral, accent, success, warning, danger and steel, each in solid and soft.
- **Avatar**: image, initials fallback, sizes xs to xl, and an optional rank ring colour.
- **Tooltip**: opens on hover and focus, closes with Esc, and is never the only place essential information appears.
- **Skeleton** in text, circle, rect and card shapes. It is static when reduced motion is on.
- **Spinner** with an sr-only label.
- **Kbd**, **VisuallyHidden**, and **SkipLink** (hidden until focused, then visible at the top left with the focus ring).

### 04.6 Styleguide sections
For every component above, add a section showing each variant × state in a grid (default, hover via a forced-state class `data-force-state`, focus, disabled, loading, invalid). Each section has a short usage note: when to use it and when not to.

### 04.7 Export map
`packages/ui/src/index.ts` exports each component and its props type explicitly. Add `exports` subpaths `@bam/ui/primitives/*` for tree-shaking.

## Acceptance criteria
1. Every component in BUILD_PLAN §5.1 exists in `packages/ui/src/primitives`, is exported, and has a styleguide section showing every listed variant and state.
2. Every interactive primitive is reachable and operable by keyboard alone: Tab, Shift+Tab, Space/Enter, arrow keys for RadioGroup, RatingScale, Slider and Select, and Esc closes Tooltip and Select.
3. Every icon-only control has an accessible name. axe passes on `/styleguide` in dark and light, including invalid and disabled examples.
4. Button `loading` sets `aria-busy`, keeps the same width (no layout shift) and does not fire `onClick`.
5. FormField links the error to its control via `aria-describedby`, and the error is announced. RTL asserts `toHaveAccessibleDescription`.
6. Touch targets: primary controls are at least 44×44 px, and none is below 24×24. Prove it with an e2e bounding-box check on the styleguide samples.
7. Text and boundaries meet the §6.1 contrast in both themes. The input border uses `border-input`.
8. No raw colour values. The lint rule passes.

## Tests to write
- Component, one `*.test.tsx` per primitive. Each test renders every variant, checks the ARIA attributes, runs keyboard interaction with user-event, and checks callbacks. For example, `Button.test.tsx` checks that loading blocks clicks and sets aria-busy, `RatingScale.test.tsx` checks that arrow keys change the value, `Input.test.tsx` checks that the password toggle changes type and label, and `Combobox.test.tsx` checks filtering, multi chips removed by keyboard and the create option.
- E2E (`@part04`): keyboard walk-through of the styleguide form section, and the touch-target size check.
- Accessibility: the styleguide sweep (registry) in both themes.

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
Write a table in the report with one line for every task (04.1–04.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 04` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: tab through the whole styleguide at 375 px and 1280 px and confirm the focus ring is visible on every control and never hidden behind a sticky element.

### Report
Write `docs/reports/part-04-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-04/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 04.1–04.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (04.C1, 04.C2 and 04.C3 ticked).
- [ ] `docs/reports/part-04-report.md` is written (04.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 04: Form and basic primitives`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 05: Layout, overlay and feedback primitives** (`docs/prompts/part-05-primitives-overlays-feedback.md`). It depends on: 04. Do not start it until Gibson says "Continue", "Next part" or "Start Part 5".
