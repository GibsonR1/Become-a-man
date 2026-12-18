# Part 35: Profile and settings

> **Stage:** C Front end on mock data · **Depends on:** 32 · **Checklist:** Part 35 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map → Profile (Man Profile inputs, rank, badges, stats), Settings (account, notifications, privacy and AI memory); Guardrails (members see and delete AI memory); Safety (export and delete account)
> **BUILD_PLAN.md:** §4.3 profile and settings routes; §11 item 9 (privacy)

## Goal
Build the member's own space:
- **Profile:** rank, XP, badges, stats and a Man Profile summary, with editing of every Man Profile input
- **Settings:** account, time zone, units, theme, notification preferences, and privacy (AI memory view and delete, faith visibility, analytics consent, data export and delete account, both mock here and real in Part 61)

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 35": the boxes you will tick
4. docs/PLAN.md → Site map (Profile, Settings), "Guardrails for the AI" (memory), "Safety" (data privacy row)
5. docs/BUILD_PLAN.md §4.3, §11 item 9
6. docs/reports/part-16-report.md (ManProfileForm) and part-32-report.md

## Scope
In scope: the five routes, the settings actions, the AI memory list with delete and delete all, export (mock JSON download) and the delete-account flow (mock).
Out of scope: billing settings (Part 36) and real export and deletion (Part 61).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 35.1 /app/profile
- ProfileHeader: avatar (upload or change), display name, RankBadge, XPBar and member since.
- StatTiles: Man Score, longest streak, lessons completed, workouts, journal entries and books finished.
- Recent badges (link to the gallery) and a Man Profile summary card (coaching style, minutes per day, goals) with "Edit".

### 35.2 /app/profile/man-profile
The reusable ManProfileForm from Part 16, grouped into sections with Save per section. Changing the coaching style shows the sample line. Changing faith updates faith visibility, with an explanation.

### 35.3 Account and notification settings
- `/app/settings` (account): display name, email (change asks for the password and a mock verification), password change, time zone (Combobox with search, auto-detected suggestion), units (metric or imperial), currency, theme (Dark, Light or System), and sign out of all devices (mock).
- `/app/settings/notifications`: toggles for email streak reminders, the weekly review email, product news, mission push and streak push (shown as "Available in the app" until Part 67), the weekly review push, quiet hours, and the default habit reminder time.

### 35.4 Privacy settings
`/app/settings/privacy`:
- **AI memory:** a MemoryList of every fact the coach remembers, each with Delete, plus "Delete all memory" (confirm), with the explanation "Your coach uses these facts to personalise advice."
- **Faith content** visibility switch.
- **Analytics consent** switch, which Part 57 honours.
- **Download my data:** builds a JSON of all the member's mock data and downloads it.
- **Delete account:** a DangerZone. It explains what is deleted, requires typing "DELETE" and the password, offers "Pause instead?" (a link to the billing pause for paid members), and in mock mode removes the user from the store and signs out.

## Acceptance criteria
1. The profile stats match the mock data (unit test of the aggregation).
2. Editing each Man Profile section saves and is reflected in the coach header and dashboard (for example the coaching style label).
3. The time zone change updates the day boundaries; for example the Today date changes for a far time zone (e2e).
4. The AI memory list deletes single facts and all facts with confirmation. Deleted facts disappear after a reload.
5. Export downloads valid JSON containing the member's habits, entries, journal and profile, and nothing from other users (e2e checks the content).
6. Delete account requires "DELETE" and the password, signs out and redirects to `/` with a confirmation.
7. axe passes on all routes in both themes, including the danger dialog. No horizontal scroll at 375.

## Tests to write
- Unit: the profile stats aggregation and the export builder (ownership filter).
- Component: `MemoryList` and `DeleteAccountDialog`.
- E2E (`@part35`): edit the coaching style; time zone change; memory delete; export; delete account.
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
Write a table in the report with one line for every task (35.1–35.4) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/profile, /app/profile/man-profile, /app/settings, /app/settings/notifications, /app/settings/privacy

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 35` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: confirm every PLAN.md Settings item (account, billing link, notifications, privacy and AI memory) is reachable.

### Report
Write `docs/reports/part-35-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-35/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 35.1–35.4 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (35.C1, 35.C2 and 35.C3 ticked).
- [ ] `docs/reports/part-35-report.md` is written (35.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 35: Profile and settings`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 36: Billing UI, upgrade and tier gating** (`docs/prompts/part-36-billing-ui-gating.md`). It depends on: 35. Do not start it until Gibson says "Continue", "Next part" or "Start Part 36".
