# Part 65: Mobile auth, Today, logging and offline sync

> **Stage:** F Mobile and later · **Depends on:** 64 · **Checklist:** Part 65 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app first release (Today screen, habit and tracker logging, streaks and ranks, offline logging that syncs later); Key flows (Daily loop starts from a notification or widget)
> **BUILD_PLAN.md:** §3 apps/mobile, §8 repositories (shared), §11 (RLS on device)

## Goal
The core daily loop in the app:
- sign in (email and password, Google, Apple), sharing accounts with the web
- the Today screen (missions, habits, briefing, streak, Man Score mini)
- habit and tracker logging that works offline and syncs when back online
- the tab navigation (Today, Learn, Coach, Track, Profile)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 65": the boxes you will tick
4. docs/PLAN.md → "Mobile app and widgets" (first release list)
5. docs/BUILD_PLAN.md §8 (repositories), §11
6. docs/reports/part-64-report.md, part-46-report.md, part-47-report.md

## Scope
In scope:
- the auth screens (native)
- the Expo Router tabs
- the Today screen
- the track logging screens for habits and the quick-add for trackers
- an offline queue (expo-sqlite plus a TanStack Query persisted cache and a mutation queue with retry)
- the Supabase repositories reused from `@bam/db` with a device session

Out of scope: lessons, coach and journal (Part 66); push and purchases (Part 67).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 65.1 Auth
Email and password sign-in and sign-up through Supabase Auth. Google through `expo-auth-session`/`AuthSession`, or Supabase's native sign-in for Google. Apple through `expo-apple-authentication`: it is required on iOS if any third-party login is offered, so check the current App Store rule and record it. Deep link `becomeaman://auth/callback`. Sessions are stored in SecureStore. Onboarding redirects to the web onboarding through an in-app browser (the native onboarding is deferred; note it), or a minimal native version if quick. Decide and record.

### 65.2 Tabs and Today
- Expo Router tabs with icons and labels.
- The Today screen mirrors the web Today card plus the Man Score mini and the streak.
- Pull to refresh. Skeletons, empty and error states.

### 65.3 Offline logging
- Habit ticks, mission done/skip and tracker quick-add enqueue mutations locally (SQLite) with optimistic UI.
- A sync engine flushes the queue on reconnect (NetInfo) and app foreground, with idempotency keys so retries don't duplicate. It resolves conflicts by last write wins for ticks, and append for entries.
- A visible "Offline — changes will sync" banner, and a sync status in Profile.

### 65.4 Shared repositories
Use `@bam/db` Supabase repositories with the device client, so RLS applies the same way as on the web. XP awarding stays on the server: the client calls server endpoints for actions that award XP (Next.js API routes with Bearer auth from the session). Add those API endpoints in apps/web if they are missing, reusing the same server actions' logic.

## Acceptance criteria
1. A member can sign in with email (and Google and Apple where credentials exist) and sees the same data as on the web.
2. Today shows missions, habits, streak and Man Score. Ticks and mission actions update immediately.
3. In airplane mode (simulated by mocking NetInfo in tests), ticks and entries queue and sync once online without duplicates. Idempotency is proven by tests.
4. XP is awarded only through server endpoints, never by direct inserts.
5. Every screen has loading, empty and error states and passes the RNTL accessibility checks.
6. Web suites still pass.

## Tests to write
- Unit: the sync engine (queue, retry, idempotency keys, conflict rules).
- Component: the Today screen states and the offline banner.
- Integration: the mobile API endpoints in apps/web (Bearer auth, XP awarding).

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
Write a table in the report with one line for every task (65.1–65.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 3: the Expo web preview screenshots of Today and the logging screens at 375. Record the device checks for Gibson to do in Part 70.

### Report
Write `docs/reports/part-65-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-65/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 65.1–65.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (65.C1, 65.C2 and 65.C3 ticked).
- [ ] `docs/reports/part-65-report.md` is written (65.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 65: Mobile auth, Today, logging and offline sync`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 66: Mobile learn, coach, journal and profile** (`docs/prompts/part-66-mobile-learn-coach-journal-profile.md`). It depends on: 65. Do not start it until Gibson says "Continue", "Next part" or "Start Part 66".
