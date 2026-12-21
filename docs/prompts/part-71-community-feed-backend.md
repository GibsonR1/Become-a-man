# Part 71: Community backend: feed and moderation

> **Stage:** F Mobile and later · **Depends on:** 63 · **Checklist:** Part 71 in `docs/CHECKLIST.md`
> **PLAN.md:** Engagement → Brotherhood (community feed); Safety (code of conduct, moderation); Business model (Free read-only, Core posts)
> **BUILD_PLAN.md:** §7 posts, comments, reactions, reports (Part 43 schema), §11 items 4–5

## Goal
Turn the Brotherhood feed on for real:
- the Supabase CommunityRepository (posts, comments, reactions, reports, image uploads to `post-media`)
- Realtime for new posts and comments
- server-side content checks
- rate limits
- moderation actions live
- the `brotherhood` flag switched to wired

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 71": the boxes you will tick
4. docs/PLAN.md → "Brotherhood", "Safety, legal and risks" (brand drift)
5. docs/BUILD_PLAN.md §7 (community tables), §11 items 4–5
6. docs/QUESTIONS.md Q09
7. docs/reports/part-33-report.md, part-38-report.md, part-43-report.md, part-58-report.md

## Scope
In scope:
- the repository implementation and the feed cursor pagination with an index on `(created_at, id)`
- Supabase Realtime subscriptions for the feed with RLS-respecting channels
- an automated content check (a `claude-haiku-5-5` classifier for hate, harassment and threats, plus a keyword list) that holds flagged posts for review and does not publish them silently; the author is told "Your post is being reviewed"
- rate limits: posts 10 per hour, comments 60 per hour, reports 20 per day
- moderation wiring
- the guidelines acceptance stored on the profile

Out of scope: challenges, squads and partners (Part 72).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 71.1 Repository and images
Implement the CommunityRepository and pass the contract suites. Images use signed uploads to `post-media` with the type and size checks.

### 71.2 Realtime
The feed subscribes to new posts visible to the member: postgres_changes on posts filtered client-side after an RLS-safe fetch, or Realtime broadcast from the server after insert. Choose the RLS-safe approach and document it. Show "3 new posts" instead of shifting content while the member is reading.

### 71.3 Content check
New posts and comments run through the classifier, which returns `{ action: "allow" | "hold", categories }`. Held items get `hidden_at` with a `pending_review` reason, and appear in the moderation queue at the top. Self-harm signals route to the crisis resources for the author, plus a moderator notification.

### 71.4 Moderation
The Part 38 queue is wired to real reports. Actions use `hide_content` and `suspend_member`, and notify the member through email or a notification with the guideline reference.

### 71.5 Turn it on
Set `brotherhood` to wired. Production navigation shows Brotherhood.

## Acceptance criteria
1. The contract suites pass for community on both sources.
2. Free reads, Core posts, and suspended members can't post. This holds both in RLS (pgTAP from Part 43) and in the UI (e2e in Supabase mode).
3. A post with hateful content is held and not visible to others until reviewed (integration with the fake classifier). The author sees the pending state.
4. Realtime shows a "new posts" pill without shifting content (e2e with two browser contexts).
5. The rate limits trigger at the thresholds (integration).
6. The moderation actions hide content and suspend members with audit and notifications (e2e).

## Tests to write
- Contract: community.
- Integration: the content check hold path, rate limits and moderation notifications.
- E2E (`@part71`, Supabase mode): post, comment, react and report; realtime pill with two users; held post flow.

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
Write a table in the report with one line for every task (71.1–71.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/brotherhood, /app/brotherhood/post/[id], /admin/moderation

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 71` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: brand-safety review of the classifier categories against PLAN.md's code of conduct.

### Report
Write `docs/reports/part-71-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-71/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 71.1–71.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (71.C1, 71.C2 and 71.C3 ticked).
- [ ] `docs/reports/part-71-report.md` is written (71.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 71: Community backend: feed and moderation`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 72: Community backend: challenges, squads, partners, events** (`docs/prompts/part-72-community-challenges-squads-partners.md`). It depends on: 71. Do not start it until Gibson says "Continue", "Next part" or "Start Part 72".
