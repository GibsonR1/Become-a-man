# Part 43: Schema: community, growth and operations

> **Stage:** D Backend and wiring · **Depends on:** 42 · **Checklist:** Part 43 in `docs/CHECKLIST.md`
> **PLAN.md:** Data model (Community row); Growth loops (referrals, lead magnets); Business model (high-ticket application); Safety (moderation reports)
> **BUILD_PLAN.md:** §7.4 rows posts … rate_limits; Storage post-media

## Goal
Create the last tables:
- community: posts, comments, reactions, squads, squad members, partnerships, reports, events
- growth and operations: leads, Forge applications, referrals, the admin audit log
- the `post-media` bucket

Tier-aware RLS uses `has_tier()`. All of it is tested. After this part, the whole BUILD_PLAN §7 schema exists.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 43": the boxes you will tick
4. docs/BUILD_PLAN.md §7.4 (the rows listed above)
5. docs/QUESTIONS.md Q09, Q50
6. docs/reports/part-42-report.md

## Scope
In scope: the migrations with RLS and tests for the tables listed in the Goal, the `post-media` bucket, and the moderation helper functions (`hide_content`, `suspend_member`, service-role only, writing the audit log).
Out of scope: wiring (Part 58 and Parts 71 to 73).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 43.1 Community migration
- `posts`: select for authenticated users when not hidden or deleted, and either not in a squad or in the member's squad. Insert own with `has_tier('core')` (squad posts need `has_tier('pro')` and membership). Update and delete own or `is_moderator()`. Length checks in the database.
- `comments` and `reactions` follow the post visibility with the same tier rules.
- `squads` and `squad_members`: read by members of the same squad, written by the server.
- `partnerships`: either partner can read and update the status; the server inserts. A check constraint `user_a < user_b`.
- `reports`: the reporter inserts, moderators read and update.
- `events`: PUBLIC-READ.
- Add a `community_suspended_until` column on profiles. A suspended member cannot insert posts, comments or reactions; this is in the policies.

### 43.2 Growth and operations migration
- `leads`: SERVER-ONLY, `email citext unique`.
- `forge_applications`: the server inserts; select own (by `user_id`) or admin; update admin.
- `referrals`: OWN-READ as referrer, SERVER-WRITE.
- `admin_audit_log`: select for admins, insert server-only.
- `rate_limits` already exists from Part 40.

### 43.3 Storage
`post-media` is readable by authenticated users. Writes go to the member's own folder, need `has_tier('core')`, and must be images under 5 MB (enforced by the bucket's `allowed_mime_types` and `file_size_limit`).

### 43.4 Moderation functions
`hide_content(target_type, target_id, actor)` and `suspend_member(user_id, until, actor)` are security definer and service-role only. Each writes `admin_audit_log`.

### 43.5 pgTAP tests
`30_community.test.sql`, `31_growth_ops.test.sql` and `32_storage_media.test.sql` cover:
- a free member cannot post but can read
- a core member can post
- a non-member cannot see a squad post
- a suspended member cannot post
- a moderator can hide
- other users cannot read reports
- leads are invisible to everyone but the service role
- a Forge applicant can read their own application but not others'

### 43.6 Final schema check
Regenerate the types and add the mappers. Run the advisors. Write `docs/reports/schema-overview.md`: every table, row count after seeding, its policies and the tests that prove them.

## Acceptance criteria
1. Every BUILD_PLAN §7.4 table exists. The `99_rls_enabled` test passes across the whole schema.
2. The tier-aware policies are proven: free reads but cannot write; core writes; squad privacy; suspension (pgTAP).
3. `leads` and `admin_audit_log` cannot be read by authenticated users. Moderation functions are denied to authenticated users and write audit rows when the service role calls them.
4. `post-media` rejects files that are not images or are larger than the limit (a test through the storage API or a documented manual check with evidence).
5. The advisors are clean. The types are fresh. The mappers are tested. `schema-overview.md` is written.

## Tests to write
- pgTAP: `30_community`, `31_growth_ops` and `32_storage_media`.
- Unit: the mappers.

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
Write a table in the report with one line for every task (43.1–43.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 2: compare BUILD_PLAN §7.4 line by line with the migrations, and list any difference with its reason.

### Report
Write `docs/reports/part-43-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-43/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 43.1–43.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (43.C1, 43.C2 and 43.C3 ticked).
- [ ] `docs/reports/part-43-report.md` is written (43.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 43: Schema: community, growth and operations`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 44: Real authentication** (`docs/prompts/part-44-real-auth.md`). It depends on: 41. Do not start it until Gibson says "Continue", "Next part" or "Start Part 44".
