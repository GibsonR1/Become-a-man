# Part 09: App shells and navigation

> **Stage:** C Front end on mock data · **Depends on:** 07, 08 · **Checklist:** Part 09 in `docs/CHECKLIST.md`
> **PLAN.md:** Site map and user flows (public site, logged-in academy, admin); Brand (mobile first, one primary action per screen)
> **BUILD_PLAN.md:** §4 Route map (layouts), §5.5 App shells, §6.5 Breakpoints, §6.7 (skip link, landmarks, consistent help)

## Goal
Build the three layouts every page sits in:
- the public **SiteHeader/SiteFooter** layout
- the logged-in **AcademyShell**: a sidebar on desktop, a top bar and a bottom tab bar on mobile
- the **AdminShell**

Also build the mock-mode **DevToolbar**, the route groups with guards, and global loading, error and not-found pages. After this part, every route in BUILD_PLAN §4 can be added as a thin page inside the right shell.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 09": the boxes you will tick
4. docs/BUILD_PLAN.md §4 (all route groups and tier legend), §5.5, §6.5, §6.7
5. docs/PLAN.md → "Site map and user flows"
6. docs/reports/part-07-report.md and part-08-report.md

## Scope
In scope:
- `app/(marketing)/layout.tsx`, `app/app/layout.tsx`, `app/admin/layout.tsx`, `app/(auth)/layout.tsx`, `app/onboarding/layout.tsx`
- the shells, navigation config, guards, DevToolbar, global states
- a stub page for each top-level academy section that shows a real EmptyState "This section is built in Part NN" **only in mock mode**, behind the flag registry. In production, unwired sections are hidden from the navigation and their routes return 404.

Out of scope: page content (later parts) and real auth (Part 44).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 09.1 Navigation config
`apps/web/features/navigation/nav.ts` holds typed navigation definitions for the public site, the academy and admin: label, href, icon, feature flag key and minimum tier for the badge display. All navigation renders from this one source. A `useActiveNav` helper sets `aria-current="page"`.

### 09.2 Public layout
- **SiteHeader**: the wordmark linking home, links (Academy, Programs, Pricing, Forge, About, Blog), Log in, and a primary "Join free" button whose href depends on `LAUNCH_MODE` (Q45). On mobile, a menu button opens a bottom or right Sheet. It is sticky but never hides focused elements; use scroll-padding.
- **SiteFooter**: pillars, academy links, legal links, social links, the newsletter EmailCaptureForm (its handler is a no-op success in mock mode, wired in Part 56) and copyright.
- Add a SkipLink as the first focusable element.

### 09.3 AcademyShell
- Below 1024 px:
  - **top bar:** emblem, page title, notifications bell with an unread count, avatar menu
  - **bottom tab bar:** Today, Learn, Coach, Track, More. These are 5 tabs with icons and visible labels, at least 44 px tall, with safe-area insets.
  - **More** opens a Sheet with Library, Tools, Brotherhood, Profile, Settings, Upgrade (if not Pro) and Log out.
- 1024 px and up:
  - a **sidebar** with every section, the user's RankBadge, XPBar mini and a collapsible state saved in a cookie
  - a **top bar** with search (opens a command palette powered by cmdk that searches navigation and library titles), notifications and the avatar menu
- The coach is always reachable in the same place (WCAG 3.2.6 consistent help).
- Server guard: `requireUser()` and `requireOnboarded()` run in the layout.

### 09.4 AdminShell and the other layouts
- **AdminShell** has sidebar navigation for Overview, Members, Coupons, Content, Moderation, Forge and Repurpose (flagged), with `requireAdmin()`.
- The **auth layout** is a centred card on a dark textured background with the emblem.
- The **onboarding layout** is minimal: progress area, no navigation and an "Exit" link that asks for confirmation.

### 09.5 DevToolbar
DevToolbar (`components/shells/DevToolbar.tsx`) renders only when `DATA_SOURCE=mock` and not in production. It is a collapsible pill in the bottom-left corner, above the tab bar, with persona and scenario selects that call `/api/dev/persona`, and a reset button. It is keyboard accessible and excluded from axe scans by the selector `[data-devtoolbar]` (documented).

### 09.6 Global states
- `app/loading.tsx` (skeleton of the right shell), `app/error.tsx` (ErrorState with retry), `app/global-error.tsx`, and `app/not-found.tsx` ("This page doesn't exist. Head back to your dashboard." with links).
- Each academy section has `loading.tsx` and `error.tsx`, so the `slow` and `error` scenarios render properly.

### 09.7 Section stubs and the route registry
- Create the top-level academy section pages (`/app/learn`, `/app/library`, `/app/coach`, `/app/track`, `/app/tools`, `/app/brotherhood`, `/app/profile`, `/app/settings`, `/app/notifications`) and admin section pages. Each shows a PageHeader plus an EmptyState that names the part that builds it, rendered only when the flag registry says the feature is not wired **and** the data source is mock.
- Register every route in `e2e/utils/routes.ts` with the right persona.
- `/app` (the dashboard) shows the PageHeader "Today" and the same stub until Part 17.

## Acceptance criteria
1. At 375 and 768 px the academy shows a top bar and a 5-item bottom tab bar. At 1024 px and up it shows a sidebar and no bottom bar (e2e at each width).
2. Navigation items come from one config. The active item has `aria-current="page"` in the sidebar, the tab bar and the header.
3. SkipLink is the first tab stop on every layout and moves focus to `main`.
4. Each layout has exactly one `header`, `nav` (labelled), `main` and `footer` where relevant. Each page has exactly one `h1`.
5. A signed-out visit to `/app` redirects to `/login`. A `new` persona visiting `/app` redirects to `/onboarding/1`. A non-admin visiting `/admin` gets a 404 (e2e with personas).
6. The `slow` scenario shows the section's loading skeleton. The `error` scenario shows ErrorState with a working Retry.
7. "Join free" points to `/waitlist` when `LAUNCH_MODE=waitlist` and to `/signup` when it is `open`.
8. The DevToolbar never renders in a production build (e2e on a production build).
9. No horizontal scroll at 375. Fixed bars do not cover focused elements (WCAG 2.4.11); test by tabbing to the last item on a long page.
10. axe passes on every route in this part, for each persona in the registry, in both themes.

## Tests to write
- Component: `nav.test.ts` (config integrity: every href is in the route registry), `AcademyShell.test.tsx` (renders sidebar or tab bar by breakpoint prop, unread badge text), `DevToolbar.test.tsx`.
- E2E (`@part09`): the responsive shell at 375, 768, 1024 and 1280; guards for each persona; LAUNCH_MODE; error and slow scenarios; command palette by keyboard.
- Accessibility: the registry sweep, with the bottom Sheet and command palette open.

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
Write a table in the report with one line for every task (09.1–09.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /, /app, /admin, /styleguide

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 09` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: screenshot every shell at 375, 768 and 1280 in both themes, with the mobile "More" sheet open, and check the safe-area padding on the bottom bar.

### Report
Write `docs/reports/part-09-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-09/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 09.1–09.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (09.C1, 09.C2 and 09.C3 ticked).
- [ ] `docs/reports/part-09-report.md` is written (09.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 09: App shells and navigation`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 10: Marketing: Home** (`docs/prompts/part-10-marketing-home.md`). It depends on: 09. Do not start it until Gibson says "Continue", "Next part" or "Start Part 10".
