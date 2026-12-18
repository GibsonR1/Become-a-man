# Part 44: Real authentication

> **Stage:** D Backend and wiring · **Depends on:** 41 · **Checklist:** Part 44 in `docs/CHECKLIST.md`
> **PLAN.md:** Key flows (Sign-up: email or Google or Apple); Tech stack (Supabase Auth: login with email, Google and Apple); Safety (minors)
> **BUILD_PLAN.md:** §4.2 auth routes, §8 point 7, §11 items 3, 5, 10

## Goal
Replace mock auth with Supabase Auth behind the same `AuthRepository`:
- email and password with verification and password reset
- Google OAuth
- Apple OAuth behind its flag
- the `auth/callback` route
- session refresh in `proxy.ts`
- 18+ data saved, rate limits, and admin and moderator roles read from `app_metadata`

The auth screens from Part 15 must not change except where the provider requires it.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 44": the boxes you will tick
4. docs/BUILD_PLAN.md §4.2, §8 point 7, §11
5. docs/QUESTIONS.md Q11, Q32, Q39
6. Skill: `.claude/skills/supabase` (auth section, getClaims guidance)
7. docs/reports/part-15-report.md and part-40-report.md and part-41-report.md

## Scope
In scope:
- `SupabaseAuthRepository`, the server actions switched to it, `app/auth/callback/route.ts`, `proxy.ts` route protection
- the Google provider setup docs (Gibson creates the OAuth client), the Apple flag
- auth rate limiting, the e2e strategy for auth on the local stack (Inbucket or Mailpit for emails)
- a script to set a user's role

Out of scope: wiring the other data repositories (Part 46).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 44.1 SupabaseAuthRepository
`packages/db/src/supabase/repositories/auth.ts` implements signUp (with `options.data` for the display name and `emailRedirectTo`), signIn, signOut, sendPasswordReset, updatePassword, resendVerification and `getSession` (built from claims verification), and maps errors to `DataError`.

After sign-up, the birth year and `age_confirmed_at` are written to `profiles` by a server action using the user's own session, which RLS allows for those columns. Do not put them in user_metadata for any decision.

### 44.2 Callback and proxy
- `app/auth/callback/route.ts` exchanges the code for a session (`exchangeCodeForSession`), handles `next` safely (same-origin only) and redirects new users to onboarding.
- `proxy.ts` refreshes the session and protects `/app/*`, `/onboarding/*` and `/admin/*` at the edge. The layout guards remain as the authoritative check.

### 44.3 OAuth providers
- Google: write `docs/setup/google-oauth.md` with the exact steps for Gibson: the Google Cloud console OAuth client, the authorised redirect URIs for local, preview and production, and where to put the client ID and secret (Supabase dashboard or `config.toml` env). Do not ask for secrets in chat. Use the environment's credential flow where needed.
- Apple: keep the button behind `AUTH_APPLE_ENABLED`, and write `docs/setup/apple-signin.md` for later.

### 44.4 Rate limits
Auth actions call `check_rate_limit("auth:<ip>", 10, 600)` through the admin client. When limited, show "Too many attempts. Try again in 10 minutes."

### 44.5 Roles
`scripts/set-role.ts --email x --role admin|moderator|member` uses the admin API to set `app_metadata.role`. `requireAdmin()` and `requireModerator()` read the role from the verified claims.

### 44.6 Switch auth to Supabase
With `DATA_SOURCE=supabase`, the auth repository is the Supabase one. The mock still works with `DATA_SOURCE=mock`.

The e2e auth suite runs against the local stack:
- sign up, read the verification email from the local mail catcher API, verify, onboard
- password reset through the email link
- log in and log out
- a `?next=` safety check

The `@part15` mock suites keep running too.

## Acceptance criteria
1. Email sign-up sends a verification email (local mail catcher). The link verifies and lands on `/onboarding/1` (e2e on Supabase mode).
2. Password reset works end to end through the emailed link.
3. Google OAuth works locally if Gibson has provided credentials. Otherwise the report records "blocked: Google OAuth client not yet created", with the setup doc ready. That item becomes a tracked follow-up, not a fake pass.
4. Server code never trusts `getSession()`; verification uses claims (code search plus review).
5. `/app` while signed out redirects to `/login?next=/app`. After login it returns to `/app`.
6. The admin role is set with the script and read from `app_metadata`. A user editing `user_metadata.role` gains nothing (pgTAP or e2e).
7. The rate limit triggers after 10 attempts in 10 minutes (e2e on Supabase mode).
8. All Part 15 acceptance criteria still pass in Supabase mode. axe passes on the auth routes.

## Tests to write
- Unit: the error mapping in SupabaseAuthRepository and the callback `next` handling.
- E2E (`@part44`, Supabase mode): sign up and verify through the mail catcher; reset; login and logout; rate limit; role access.
- pgTAP: the user_metadata role is ignored (extend `00_helpers`).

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
Write a table in the report with one line for every task (44.1–44.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /signup, /login, /forgot-password, /reset-password, /verify-email

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 44` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 1 runs the e2e suite in **both** data-source modes from now on: `pnpm e2e` (mock) and `pnpm e2e:supabase` (local stack). Add the second script here.

### Report
Write `docs/reports/part-44-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-44/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 44.1–44.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (44.C1, 44.C2 and 44.C3 ticked).
- [ ] `docs/reports/part-44-report.md` is written (44.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 44: Real authentication`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 45: Content pipeline (MDX to database)** (`docs/prompts/part-45-content-pipeline.md`). It depends on: 42. Do not start it until Gibson says "Continue", "Next part" or "Start Part 45".
