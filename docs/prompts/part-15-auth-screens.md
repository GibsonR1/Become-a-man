# Part 15: Auth screens (mock)

> **Stage:** C Front end on mock data · **Depends on:** 09 · **Checklist:** Part 15 in `docs/CHECKLIST.md`
> **PLAN.md:** Key flows (Sign-up: join free with email or Google or Apple); Safety (18+); Site map
> **BUILD_PLAN.md:** §4.2 auth routes, §6.7 items 6–7 (accessible authentication), §8 point 7 (mock auth)

## Goal
Build every auth screen on the mock AuthRepository:
- sign up: email and password, Google, and Apple behind a flag, plus birth year, an 18+ confirmation and terms consent
- log in
- forgot password, reset password and verify email
- log out

They have accessible forms, clear errors, and keep the chosen plan and Man Score result through sign-up. Part 44 swaps in Supabase Auth without changing these screens.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 15": the boxes you will tick
4. docs/PLAN.md → "Key flows" (Sign-up), "Safety, legal and risks" (minors)
5. docs/BUILD_PLAN.md §4.2, §6.7 (3.3.7 Redundant Entry, 3.3.8 Accessible Authentication), §8 point 7, §11 items 4–5, 10
6. docs/QUESTIONS.md Q11 (18+ for all), Q39 (Apple flag)
7. docs/reports/part-09-report.md

## Scope
In scope: the five auth routes, the auth feature components and server actions against the mock AuthRepository, the log-out action, and plan and quiz carry-over.
Out of scope: real Supabase Auth, OAuth and email sending (Part 44).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 15.1 Auth schemas
In `@bam/core`: `SignUpInput` (email, password of at least 10 characters with a strength hint but no composition rules, birthYear, `ageConfirmed: true`, `termsAccepted: true`), `LogInInput`, `ForgotPasswordInput` and `ResetPasswordInput`. Birth year must mean age 18 or over this year.

### 15.2 /signup
- AuthCard with OAuthButtons: "Continue with Google", and "Continue with Apple" rendered only when `AUTH_APPLE_ENABLED=true`.
- The email form: email (`autocomplete="email"`) and password (`autocomplete="new-password"`, show/hide, PasswordStrength meter with text). Paste is allowed, and nothing blocks password managers.
- Birth year as a select or numeric input, the 18+ checkbox, and the terms and privacy consent with links.
- Submitting calls a server action that validates, calls mock `auth.signUp`, and redirects to `/verify-email`, which in mock mode has a "Continue (mock)" button that verifies.
- Carry `?plan=` and `?interval=` from pricing, and the Man Score result in sessionStorage, through to onboarding.
- Errors: an email that is already used ("An account with this email exists. Log in instead." with a link), and generic failure through the error scenario.

### 15.3 /login
- Email, password, "Forgot password?", OAuth buttons and a link to sign up.
- Supports a `?next=` redirect that is validated to same-origin paths only.
- Wrong credentials show "Email or password is incorrect" without revealing which. Mock rate-limit feedback appears after 5 attempts.

### 15.4 Password recovery
`/forgot-password` always shows the same success message, to avoid revealing accounts. `/reset-password` takes the new password in a single field with show/hide (no "confirm password" field, WCAG 3.3.7), and on success logs the member in and goes to `/app`.

### 15.5 /verify-email and log out
- `/verify-email`: "Check your inbox", the address, Resend (with a 60-second cooldown shown as text) and "Wrong email? Sign up again".
- Log out is a server action from the avatar menu that clears the session and goes to `/`.

### 15.6 Auth guards and redirects
A signed-in user visiting `/login` or `/signup` is redirected to `/app`, or to `/onboarding/1` if not yet onboarded. Mock sign-up creates a new persona-like user in the store, with the `new` state.

## Acceptance criteria
1. Every input has a visible label, the correct `autocomplete`, and errors linked by `aria-describedby` and announced.
2. Sign-up rejects anyone under 18 (by birth year) and an unchecked 18+ box or terms box, with clear messages (e2e).
3. Paste works in password fields, and show/hide toggles with an updated label (e2e).
4. `?next=` accepts only same-origin relative paths; `?next=https://evil.com` falls back to `/app` (unit and e2e).
5. The forgot-password response is identical for known and unknown emails.
6. A plan chosen on pricing (`/signup?plan=core&interval=year`) survives sign-up, verify and onboarding, and is available to the upgrade step (stored in a cookie for Part 36 and Part 50).
7. The Apple button shows only when the flag is on (e2e with both env values).
8. Signed-in users are redirected away from the auth pages.
9. axe passes on all auth routes in both themes, including error states.

## Tests to write
- Unit: the auth schemas (age edge cases at the year boundary) and the safe redirect helper.
- Component: `SignUpForm.test.tsx` (validation and states) and `PasswordInput` (toggle).
- E2E (`@part15`): sign-up → verify (mock) → onboarding redirect; log in with wrong then right credentials; forgot password; log out; next-param safety; plan carry-over.
- Accessibility: every auth route, plus the error states.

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
Write a table in the report with one line for every task (15.1–15.6) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /signup, /login, /forgot-password, /reset-password, /verify-email

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 15` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: walk through WCAG 3.3.7 and 3.3.8 and record PASS or FAIL with evidence.

### Report
Write `docs/reports/part-15-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-15/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 15.1–15.6 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (15.C1, 15.C2 and 15.C3 ticked).
- [ ] `docs/reports/part-15-report.md` is written (15.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 15: Auth screens (mock)`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 16: Onboarding: Man Profile quiz and plan reveal** (`docs/prompts/part-16-onboarding-man-profile.md`). It depends on: 15. Do not start it until Gibson says "Continue", "Next part" or "Start Part 16".
