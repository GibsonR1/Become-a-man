# Part 33: Brotherhood: feed

> **Stage:** C Front end on mock data · **Depends on:** 32 · **Checklist:** Part 33 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement → Brotherhood (community feed); Business model (Free: read-only feed; Core: feed); Safety (code of conduct, moderation)
> **BUILD_PLAN.md:** §4.3 brotherhood feed routes, §7 posts, comments, reactions, reports

## Goal
Build the community feed on mock data:
- posts with text and an optional image
- comments and "respect" reactions
- reporting
- accepting the community guidelines once
- tier rules (Free reads; Core and above post, comment and react)

The tone is brotherhood, not social media noise.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 33": the boxes you will tick
4. docs/PLAN.md → "Brotherhood", Business model (Community row), "Safety, legal and risks" (brand drift row)
5. docs/BUILD_PLAN.md §4.3, §7 (posts, comments, reactions, reports), §11 item 4 (length caps)
6. docs/QUESTIONS.md Q09 (feature flag until Part 71)
7. docs/reports/part-32-report.md

## Scope
In scope: the feed (paginated with "Load more"), the composer, post detail with comments, reactions, the report dialog, the guidelines acceptance gate, delete own post or comment, empty, loading and error states, and the "Sample" labels for seeded posts.
Out of scope: realtime, moderation actions (Part 38 UI, Part 71 backend), and squads (Part 34).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 33.1 Feed
- `/app/brotherhood` shows tabs for Feed, Challenges, Squads, Partner and Events (the last four in Part 34).
- The Feed has the composer at the top (Core and above), then PostCards: avatar with rank ring, name, rank, time, body (text only, linkified safely), image, the respect count and button, the comment count and a menu (Report, or Delete if it is the member's own post).
- "Load more" uses a cursor. Seeded posts show a "Sample" badge in mock mode.

### 33.2 Composer
A Textarea (2,000-character cap with a count), an optional image (Part 30 upload rules, alt text required), and a post type chip: Win, Question, Accountability or Lesson learned. Post uses optimistic insert. Free sees "Upgrade to Core to post" instead of the composer.

### 33.3 Post detail
`/app/brotherhood/post/[id]` shows the post plus its CommentList (1,000-character cap), adding comments for Core and above, deleting own comments, and reporting a comment.

### 33.4 Reports and guidelines
- **ReportDialog:** reasons (harassment, hate, disrespect toward women, spam, self-harm concern, other) plus an optional note. Submit shows "Thanks. A moderator will review this." A self-harm concern report also shows the CrisisPanel resources to the reporter.
- **Guidelines gate:** the first time a member opens Brotherhood, a Dialog shows the community guidelines summary (from `/legal/community-guidelines`) and "I agree". It is stored on the profile. It is required before posting, and reading is allowed without it.

### 33.5 Feature flag
The whole Brotherhood section is behind the `brotherhood` flag. It is visible in mock mode, and hidden in production until Part 71. Challenges get their own flag (`challenges`), wired earlier per Q09.

## Acceptance criteria
1. Free can read but cannot post, comment or react; it sees upgrade prompts. Core can do all three (e2e per persona).
2. Posting is optimistic and rolls back on the error scenario. The length caps are enforced on client and server, with announced errors.
3. Images require alt text. Text is rendered safely, so a `<script>` post shows as text (unit test).
4. Reporting a post or comment records a report in mock. A self-harm report shows crisis resources to the reporter.
5. The guidelines must be accepted before the first post. The choice persists.
6. Delete-own works with confirmation. The menu offers Delete only on the member's own content.
7. Seeded posts show the "Sample" badge.
8. axe passes on the feed (free and core), post detail, report dialog and guidelines dialog, in both themes. No horizontal scroll at 375.

## Tests to write
- Unit: the linkify safety and the cursor pagination in the mock repository.
- Component: `PostCard` (menu options by ownership) and `Composer` (caps, alt-required image).
- E2E (`@part33`): free read-only; core posts, comments, reacts and reports; guidelines gate; delete own.
- Accessibility: all states.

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
Write a table in the report with one line for every task (33.1–33.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/brotherhood, /app/brotherhood/post/[id]

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 33` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: review all seeded sample posts and copy against the brand voice and the community guidelines (no disrespect, no hype).

### Report
Write `docs/reports/part-33-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-33/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 33.1–33.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (33.C1, 33.C2 and 33.C3 ticked).
- [ ] `docs/reports/part-33-report.md` is written (33.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 33: Brotherhood: feed`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 34: Brotherhood: challenges, squads, partners and events** (`docs/prompts/part-34-brotherhood-challenges-squads-partners-events.md`). It depends on: 33. Do not start it until Gibson says "Continue", "Next part" or "Start Part 34".
