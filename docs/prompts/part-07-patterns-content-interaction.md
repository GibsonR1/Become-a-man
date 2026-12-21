# Part 07: Content and interaction patterns

> **Stage:** B Design system · **Depends on:** 06 · **Checklist:** Part 07 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum architecture (lesson cards, five parts), Core features (missions, habits, trackers), AI features (chat), Business model (pricing, locks), Brand (micro-interactions)
> **BUILD_PLAN.md:** §5.3 (LessonCard, TrackCard, ProgramCard, MissionCard, HabitTick, HabitGrid, TrackerRow, ChatBubble, Composer, NextActionCard, QuoteCard, PricingCard, Stepper, LockedOverlay, UpgradePrompt, UsageMeter, VideoPlayer, TimerDisplay, CalculatorResult, CrisisPanel, ShareCard), §5.4 sections

## Goal
Build the remaining patterns and the marketing page sections, so every Stage C screen can be assembled from finished parts:
- lesson, track and program cards
- mission and habit controls with satisfying tick animations
- tracker rows
- chat bubbles and composer
- pricing cards and locks
- the usage meter, video player shell, timers and the crisis panel
- the §5.4 sections: Hero, PillarGrid, FAQ, CTASection and the rest

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 07": the boxes you will tick
4. docs/BUILD_PLAN.md §5.3 (remaining rows), §5.4 sections, §6.4 motion (habit tick spring), §6.8 voice
5. docs/PLAN.md → "Curriculum architecture", "Core features, tools and templates", "Business model"
6. docs/QUESTIONS.md Q14 (tier labels), Q25 (crisis resources), Q26 (testimonials real only)
7. docs/reports/part-06-report.md

## Scope
In scope: every remaining component in BUILD_PLAN §5.3 and §5.4, styleguide sections and tests. Install `motion` 15.x here for the habit-tick spring (moved from Part 06, which used CSS keyframes only).
Out of scope: wiring to data, routes and shells. Real crisis copy is written by Gibson (Part 52); use the structure with the clearly labelled default text from `content/charter/crisis-message.md`, created here as a draft with a "Draft — Gibson to review" note in its frontmatter.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 07.1 Learning cards
- **LessonCard**: row, card and compact variants. Shows the lesson number, title, duration, level, pillar chip and state: not started, in progress (ring), complete (check) or locked (lock icon and "Core" badge).
- **TrackCard**: shows progress, a Free badge if it is a free preview, and the locked state.
- **ProgramCard**: shows duration, enrolled state with "Day 3 of 7", and locked.
- Each card is one link target. Inner buttons are not nested inside links.

### 07.2 Missions and habits
- **MissionCard** shows the title, pillar chip, source ("From lesson: …") and two actions, Done and Skip.
  - States: pending, done (check-draw animation with motion spring, strike-through and an "+30 XP" toast hook via an `onDone` callback), skipped (muted with an Undo button), overdue and empty (the list-level empty state lives in Part 17).
- **HabitTick** is a 44×44 toggle button with `aria-pressed` and the label "Mark '<habit>' done for <day>".
  - States: done, not done, disabled (a future day, with the reason in a tooltip), and saving (spinner).
  - The spring animation is off with reduced motion.
- **HabitGrid** is a week × habits grid of HabitTicks, as a semantic table with row and column headers. Arrow keys move between cells. Week and month views.

### 07.3 Tracker row and timers
- **TrackerRow**: date, metric, value with unit, notes preview, and edit and delete actions (delete asks for confirmation through Dialog alert). Editing and deleting states.
- **TimerDisplay**: large and compact, `tabular-nums`, running, paused and done states. The `aria-live` announcement happens only at the start, at halfway and at done, never every second.
- **CalculatorResult**: a labelled list of results, plus an empty state.

### 07.4 Chat patterns
- **ChatBubble**: member (right-aligned, surface-raised) and coach (left, with an emblem avatar). It has a streaming state with a blinking caret, which is static with reduced motion, and an error state with a Retry button.
  - System notice variant for "Limit reached" and similar messages.
  - Markdown subset rendering (bold, lists, links) through a safe renderer. Raw HTML is never rendered.
- **Composer**: an auto-grow textarea, Send button (Enter sends, Shift+Enter adds a new line), a disabled state with a reason, and "12 messages left this month".
- **NextActionCard**: "Your next action", the action text and an "Add to today" button with an added state.
- **CrisisPanel**: always high contrast with no motion, `role="alert"` heading. It shows the human-written message plus helpline cards (country, name, number as a `tel:` link, text option) from props, and a "Find a helpline in your country" link to findahelpline.com.

### 07.5 Commerce and gating patterns
- **PricingCard**: tier name (Q14 labels), price, monthly or yearly, feature list with check icons, highlighted variant (Core), "Current plan" state and CTA.
- **LockedOverlay**: blurs or obscures the content, which is also set to `inert` so it cannot be focused, and shows "<Tier> unlocks this" with an UpgradePrompt.
- **UpgradePrompt**: card, inline and dialog variants. Shows what the member gains (3 bullets from props) and an "Upgrade to Core" CTA.
- **UsageMeter**: bar or compact. Warning at 80% and above, with text. Reached state.

### 07.6 Media, stepper, quote and share
- **VideoPlayer**: a native `<video>` shell with a `<track kind="captions">`, poster, title and a transcript link slot. Loading, error ("Video unavailable. Read the lesson below.") and ended states. The props match what Mux will need later (`playbackId` or `src`).
- **Stepper/QuizStepper**: bar and dots. Shows "Step 3 of 12" as text plus `aria-valuenow`.
- **QuoteCard**: default and large, using `figure`, `blockquote` and `figcaption`.
- **ShareCard**: a preview of the rank-up or badge card in story (9:16) or square format, with a download button whose handler is passed in, and a generating state.

### 07.7 Page sections
- **Hero**: eyebrow, h1 in display-2xl, subtitle, primary and secondary CTAs, and emblem art.
- **PillarGrid**: six pillars with icon, name, one-line description and topics, linked by `hrefBase`.
- **HowItWorks** and **StoryBlock**.
- **TestimonialStrip**: renders nothing when `items` is empty, as Q26 requires.
- **PricingTeaser**, **PricingTable** with **BillingToggle** ("Yearly — 2 months free") and **ComparisonTable**, which is a semantic table with sticky row headers on mobile.
- **FAQ**, built on Accordion.
- **CTASection**, **LongformSection** and **EmailCaptureForm**: email, consent checkbox ("Send me the weekly letter. Unsubscribe any time."), submit with loading, success ("Check your inbox.") and error states, with the submit handler passed in.
- **LegalLayout** and **Prose**: typography for long-form text, max-width prose, styled headings and lists.

### 07.8 Styleguide sections
Add a section for each component in every state, with realistic sample content written in the brand voice and no lorem ipsum. Add a "Sections" page area showing each marketing section at full width.

## Acceptance criteria
1. Every remaining component in BUILD_PLAN §5.3 and every section in §5.4 exists, is exported, and is shown on `/styleguide` in every listed state.
2. MissionCard and HabitTick are fully keyboard operable and announce state changes. `aria-pressed` and labels are correct (component tests).
3. HabitGrid is a table with headers, and arrow keys move focus between cells (e2e).
4. LockedOverlay content is not focusable (`inert`), and the UpgradePrompt CTA is focusable.
5. ChatBubble never renders raw HTML. A message containing `<script>` renders as text (unit test).
6. CrisisPanel has `role="alert"`, `tel:` links, no animation and no dismiss control.
7. TestimonialStrip renders nothing when it gets an empty array.
8. EmailCaptureForm shows a field error for an invalid email, a loading state, and success and error messages announced politely.
9. At 375 px, every section and pattern on the styleguide has no horizontal scroll. ComparisonTable scrolls inside its own container.
10. axe passes on `/styleguide` in both themes.

## Tests to write
- Component, one test file per component. Key cases:
  - `MissionCard.test.tsx`: done, skip and undo
  - `HabitTick.test.tsx`: aria-pressed and disabled future day
  - `HabitGrid.test.tsx`: table semantics
  - `ChatBubble.test.tsx`: XSS safety and streaming caret
  - `Composer.test.tsx`: Enter vs Shift+Enter, and disabled with a reason
  - `LockedOverlay.test.tsx`: inert content
  - `PricingCard.test.tsx`: current plan
  - `EmailCaptureForm.test.tsx`: validation and states
  - `TestimonialStrip.test.tsx`: empty renders null
  - `CrisisPanel.test.tsx`: role, links and no dismiss
- E2E (`@part07`): HabitGrid arrow keys; mission done animation respects reduced motion; ComparisonTable at 375.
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
Write a table in the report with one line for every task (07.1–07.8) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 07` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: this is the last design-system part. Do a full styleguide review at 375, 768 and 1280 in both themes, and list in the report any inconsistency between components (spacing, radius, type) and the fix applied.

### Report
Write `docs/reports/part-07-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-07/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 07.1–07.8 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (07.C1, 07.C2 and 07.C3 ticked).
- [ ] `docs/reports/part-07-report.md` is written (07.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 07: Content and interaction patterns`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 08: Domain types and mock data layer** (`docs/prompts/part-08-domain-types-mock-data.md`). It depends on: 02. Do not start it until Gibson says "Continue", "Next part" or "Start Part 8".
