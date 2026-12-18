# Part 66: Mobile learn, coach, journal and profile

> **Stage:** F Mobile and later · **Depends on:** 65 · **Checklist:** Part 66 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app first release (lessons with video, AI coach chat, journal, streaks and ranks)
> **BUILD_PLAN.md:** §3 apps/mobile

## Goal
Complete the first-release app:
- **Learn:** tracks, lesson reader, Mux video with captions, mark complete
- **Coach:** streaming chat with crisis and limit handling
- **Journal:** guided prompts
- **Profile:** rank, badges, streaks and settings links

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 66": the boxes you will tick
4. docs/PLAN.md → "Mobile app and widgets"
5. docs/reports/part-65-report.md, part-52-report.md (the coach route), part-55-report.md (Mux)

## Scope
In scope: the Learn, Coach, Journal and Profile screens; the Mux player for React Native (or expo-video with an HLS URL and signed token); coach streaming over fetch; the gated content rules shared with the web; deep links into lessons.
Out of scope: Brotherhood in the app (later; it's not in the first-release list), the simulator and detector in the app, and the tools beyond the journal.

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 66.1 Learn
- The track list and track screen with levels and locks.
- The lesson screen with the five sections, rendering MDX bodies served by an API route as sanitised HTML or JSON blocks; choose the simpler safe option and document it.
- Video through expo-video with captions. Mark complete and add mission through the server endpoints.

### 66.2 Coach
- The chat screen streams from `/api/coach/chat` with Bearer auth (server-sent event parsing in React Native through a fetch streaming polyfill, or the `react-native-sse` library; check the options).
- NextActionCard, CrisisPanel (`tel:` links work) and the limit state.

### 66.3 Journal
The guided prompts list and editor, with offline drafts. It syncs through the queue.

### 66.4 Profile
Rank, XP, badges, streaks and the stats. Settings link to the web for billing (the store rules apply in Part 67), and the in-app notification and privacy settings.

### 66.5 Gating
The same `can()` checks as the web, through `getEntitlements` on an API route. Locked content shows an upgrade sheet. The purchase flow comes in Part 67.

## Acceptance criteria
1. Lessons render all five sections with video and captions. Mark complete awards XP on the server.
2. Coach chat streams, shows the next action, and handles crisis (the panel with working `tel:` links) and limits, matching the web behaviour.
3. Journal entries save offline and sync.
4. Locked content never downloads bodies (the API returns 403 and the test asserts it).
5. RNTL accessibility checks pass for every screen. Web suites still pass.

## Tests to write
- Component: the lesson screen sections, the chat stream handling (a fake stream with tokens, crisis and limit) and the journal offline draft.
- Integration: the lesson body API gating with Bearer auth.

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
Write a table in the report with one line for every task (66.1–66.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 3: Expo web preview screenshots, plus the device checklist for Gibson in Part 70.

### Report
Write `docs/reports/part-66-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-66/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 66.1–66.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (66.C1, 66.C2 and 66.C3 ticked).
- [ ] `docs/reports/part-66-report.md` is written (66.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 66: Mobile learn, coach, journal and profile`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 67: Mobile push and RevenueCat purchases** (`docs/prompts/part-67-mobile-push-revenuecat.md`). It depends on: 66. Do not start it until Gibson says "Continue", "Next part" or "Start Part 67".
