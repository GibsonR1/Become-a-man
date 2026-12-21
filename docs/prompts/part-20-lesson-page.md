# Part 20: Lesson page (five parts)

> **Stage:** C Front end on mock data · **Depends on:** 19 · **Checklist:** Part 20 in `docs/CHECKLIST.md`
> **PLAN.md:** Curriculum architecture → "Every lesson has the same five parts" (Learn, Understand, Apply, Track, Reflect); Academy video production (captions)
> **BUILD_PLAN.md:** §4.3 lesson route, §5.3 VideoPlayer, MissionCard, §6.7 item 10 (captions)

## Goal
Build the lesson page with the five-part layout every lesson shares:
1. **Learn:** video or article
2. **Understand:** key ideas, a framework and library links
3. **Apply:** a mission to do within 24 to 72 hours, which can be added to Today
4. **Track:** the habit or metric the lesson adds
5. **Reflect:** a journal prompt with a mock AI debrief

Add Mark complete with XP, and next and previous lesson navigation. Lesson bodies render from MDX.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 20": the boxes you will tick
4. docs/PLAN.md → "Curriculum architecture" (five parts, 5–12 minute lessons), "Academy video production"
5. docs/BUILD_PLAN.md §4.3, §5.3 (VideoPlayer, MissionCard), §3 (content/tracks layout), §6.7 item 10
6. docs/reports/part-19-report.md and part-13-report.md (MDX loader)

## Scope
In scope:
- the lesson MDX format and frontmatter schema, and 3 sample lessons written fully (the first Foundation lesson of each MVP track)
- the lesson page, the five sections and section navigation
- the actions: add mission to Today, add tracker habit, save reflection, mark complete
- the mock debrief

Out of scope: real video (Part 55), the AI debrief (Part 53), and writing all lessons (Gibson writes these; Part 45 syncs them).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 20.1 Lesson MDX format
Frontmatter schema in core (`LessonFrontmatter`): slug, title, track, level, order, durationMin, tierRequired, instructor, video (`playbackId` or `src`, plus `captions`), mission (title, pillar, `windowHours` 24 to 72), track (habit name and schedule, or tracker metric), reflectPrompt, libraryLinks[] and disclaimer (`medical | fighting | none`).

The body uses MDX components `<Learn>`, `<Understand>`, `<KeyIdea>` and `<Framework>`. The loader validates that both `<Learn>` and `<Understand>` exist.

### 20.2 Write 3 sample lessons
- Discipline: "Make your bed, keep your word". It uses a cold-start framework.
- Mindset: "The voice in your head isn't the boss".
- Fitness: "Your first 20-minute training session".

Each body is 600 to 900 words in the brand voice, with a mission, a tracker and a reflect prompt. The video `src` points to a short local sample video with a WebVTT captions file in `apps/web/public/media/sample/` (generate a few seconds of dark frames with ffmpeg if available, or use a tiny CC0 clip; record its source).

Mark the files `status: draft` and note in the report: "Gibson to rewrite or approve".

### 20.3 Lesson layout
- A sticky section nav: a five-step mini-stepper with anchor links. On desktop it is a right rail; on mobile, a top segmented control.
- Breadcrumb, title, duration, level and pillar chip.
- The sections in order, each an `h2` with an id.
- Disclaimer callout when the frontmatter asks for one (medical or fitness: "General education, not medical advice. See a doctor before changing training, diet or supplements."; fighting: "Train with a qualified coach.").

### 20.4 The five sections
- **Learn:** VideoPlayer with captions and a transcript disclosure, or Prose for article-only lessons.
- **Understand:** the KeyIdea list, the Framework diagram card and the library links (LibraryCard mini).
- **Apply:** MissionCard with "Add to Today" (creates a mission for today with `source=lesson`). It shows the window ("Do this within 48 hours"). The added state persists.
- **Track:** a preview of the habit or metric with "Add to my trackers" (creates a habit or tracker template). The added state persists.
- **Reflect:** the prompt plus a Textarea, "Save reflection" (writes `lesson_progress.reflection` and a `lesson_reflection` journal entry), then a **mock debrief** ChatBubble with 3 sentences, following the coaching style, labelled "Coach debrief". In mock mode it is a canned response from the mock coach.

### 20.5 Completion and navigation
- "Mark complete" is enabled once the member has scrolled through Learn or saved a reflection. It writes `completed_at`, awards lesson XP (toast) and shows the next lesson CTA.
- Previous and next lesson links follow the track order. Locked next lessons show an UpgradePrompt.
- Visiting a lesson the tier does not allow returns a LockedOverlay page with an UpgradePrompt, and the body is never sent to the client. Prove it with a test that the HTML does not contain the body text.

## Acceptance criteria
1. All five sections render in order with `h2` headings and anchor navigation that works by keyboard. The section nav marks the current section with `aria-current`.
2. The video has a captions track and a transcript. The error state shows the fallback message.
3. "Add to Today", "Add to my trackers" and "Save reflection" each persist and show their done states after a reload (e2e).
4. Mark complete awards lesson XP exactly once (a repeat click does nothing) and reveals the next lesson CTA.
5. For a Free member, a Builder level lesson's HTML response does not contain the lesson body text (e2e fetches the page and checks).
6. Invalid lesson frontmatter or a missing `<Learn>` fails the content validation with a clear error (unit test fixture).
7. Disclaimers render for lessons that set them.
8. At 375 px the section nav is usable and there is no horizontal scroll. axe passes for an unlocked and a locked lesson in both themes.

## Tests to write
- Unit: the lesson frontmatter schema and the body section validation.
- Component: `LessonSectionNav` (aria-current, keyboard) and `ReflectSection` (save then debrief).
- E2E (`@part20`): the full lesson flow as core (watch, add mission, add tracker, reflect, complete, next); the free gating with the body absent from the HTML.
- Accessibility: unlocked and locked lesson pages.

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
Write a table in the report with one line for every task (20.1–20.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn/[pillar]/[track]/[lesson]

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 20` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm each of the five parts from PLAN.md maps to a section with evidence. Confirm lesson duration display matches the 5 to 12 minute guidance in the sample lessons.

### Report
Write `docs/reports/part-20-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-20/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 20.1–20.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (20.C1, 20.C2 and 20.C3 ticked).
- [ ] `docs/reports/part-20-report.md` is written (20.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 20: Lesson page (five parts)`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 21: Programs in the academy and My progress** (`docs/prompts/part-21-programs-in-app.md`). It depends on: 20. Do not start it until Gibson says "Continue", "Next part" or "Start Part 21".
