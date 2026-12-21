# Part 09 report: App shells and navigation

Date: 2026-12-21 · Stage C Front end on mock data · Result: **done, all three checks pass**

## Summary

| Task | What was built |
| --- | --- |
| 09.1 Navigation config | `apps/web/features/navigation/nav.ts` is the one source for every menu: public site, legal, pillars, academy (Today, Learn, Library, Coach, Track, Tools, Brotherhood, Profile, plus Settings, Notifications and Upgrade) and admin. Each item has a key, label, typed `Route` href, icon, flag key, building part and optional minimum tier. `visibleNav()` filters by the flag registry, and `activeNavKey()` picks the longest matching href (`/app`, `/admin` and `/` match only exactly). The `useActiveNav()` hook feeds `aria-current="page"` in the sidebar, tab bar, More sheet and site header. `NextLinkProvider` wraps the app so `AppLink` navigates on the client (carried over from Part 07). |
| 09.2 Public layout | `app/(marketing)/layout.tsx` contains SkipLink, `SiteHeader`, `main#main` and `SiteFooter`. The header is sticky and holds the wordmark (home), six links from 1024 px, Log in from 768 px, and **Join free**. Join free goes to `/waitlist` unless `LAUNCH_MODE=open`, which sends it to `/signup` (Q45). Below 1024 px a menu button opens a right Sheet holding the same links. The footer has the newsletter `EmailCaptureForm` (success with no effect until Part 56), pillar, academy and legal lists, social links (shown only when configured in `siteConfig`) and copyright. The holding page moved into the group. Stub pages: academy, `academy/[pillar]`, programs, pricing, forge, about, blog, `legal/[slug]` and waitlist. |
| 09.3 AcademyShell | `components/shells/AcademyShell.tsx`. **Below 1024 px:** a sticky top bar (emblem, page title, search, a notifications bell with its unread count, avatar menu) and a fixed bottom tab bar (Today, Learn, Coach, Track, More: icons with visible labels, 56 px tall, safe-area padding). **More** opens a bottom Sheet: Library, Tools, Brotherhood, Profile, Settings, Upgrade (below Pro) and Log out. **From 1024 px:** a sidebar with every section, the member's RankBadge and a compact XPBar, and a collapse toggle saved in the `bam_sidebar` cookie. The top bar holds the search button (Ctrl K), the bell and the avatar menu. **Command palette** (`@bam/ui` `CommandPalette`, built on cmdk): searches section names and library titles, opens with Ctrl or Cmd K, and Enter navigates. Coach sits in the same place on every academy page (WCAG 3.2.6). The layout runs `requireOnboarded()`, which calls `requireUser()`, and streams the rank, unread count and library titles in as promises. |
| 09.4 Admin and other layouts | `AdminShell` has a sidebar on desktop and a left Sheet on mobile, with Overview, Members, Coupons, Content, Moderation, Forge and Repurpose (flag `repurpose`, Part 75). It shows "Signed in as …" and a link back to the academy, and the layout runs `requireAdmin()` (404 for everyone else). `AuthShell` is a centred card on a textured dark background with the wordmark. `OnboardingShell` has an emblem, an Exit button that asks first ("Leave your Man Profile?") and no navigation. Its layout runs `requireUser()` and sends members who have finished onboarding to `/app`. |
| 09.5 DevToolbar | `components/shells/DevToolbar.tsx` is a collapsible pill at the bottom left, sitting above the tab bar on mobile. It has Persona and Scenario selects that POST to `/api/dev/persona` and refresh the page, and a "Reset mock data" button that POSTs to `/api/dev/reset`. It works by keyboard, and status messages are announced. The root layout renders it only when `devRoutesEnabled()` (mock data, not a production build). axe always excludes `[data-devtoolbar]` (documented in `e2e/utils/axe.ts`). The e2e test now shows a persona switch in the shell: core shows "Account menu for James", pro shows "Account menu for Daniel". |
| 09.6 Global states | `app/error.tsx` (full-page ErrorState with Retry and the error reference), `app/global-error.tsx` (its own `<html>`), and `app/not-found.tsx` ("This page doesn't exist. Head back to your dashboard.", with links to the dashboard and home). Every academy and admin section has its own `loading.tsx` (skeleton inside the shell) and `error.tsx` (Retry calls Next 16's `retry()`, which re-fetches the server data). See decision 2 about `app/loading.tsx`. |
| 09.7 Section stubs and routes | `SectionStub` renders PageHeader plus an EmptyState naming the part that builds the section. It renders **only** when the data source is mock and the flag isn't wired; otherwise it returns `notFound()`. Each stub first runs a small "probe" read from the data source, so the `slow` and `error` scenarios exercise the real loading and error states. All 33 routes are in `e2e/utils/routes.ts` with personas: core for member routes, free for `/app` and `/app/upgrade`, new for onboarding, admin for admin. `/app` shows "Today". |

### Decisions

1. **Scenarios don't apply to reading the session.** The `slow` and `error` scenarios simulate slow or failing *data*. The session is a local cookie read in every mode. If it failed, the whole shell would vanish behind the global error page and the section error and loading states would never show (acceptance criterion 6). `createMockDataSource` now skips the scenario hook for `auth` only. The db and web unit tests were updated to say so.
2. **No root `app/loading.tsx` (change from the prompt, for Gibson to confirm).** Next 16 starts streaming, and fixes the status code at 200, as soon as a `loading.tsx` fallback renders (docs: `file-conventions/loading.md` → Status codes). A root `loading.tsx` wraps every layout below it, so the guards' `notFound()` and `redirect()` ran after streaming began. Non-admins got a 200 "not found" page instead of a 404, and redirects became client-side. The e2e guard test caught this. The skeletons now live one level down, inside each shell: every academy and admin section has its own `loading.tsx`, so the guards in the layouts run first and keep their real 404 and 307. Marketing pages are static and need no loading state.
3. **`retry()` instead of `reset()`.** Next 16.3 made `retry` the stable error-boundary prop: it re-fetches the server data and re-renders. `reset()` only re-renders the client state, so after a failed server render Retry did nothing (the e2e error-scenario test caught this).
4. **Server/client split in `@bam/ui`.** The production build refused two patterns: server components calling `buttonVariants()` from a client module, and server components passing functions (a Lucide icon) to the client `EmptyState`. `buttonVariants` moved to `primitives/button-variants.ts` (no "use client"), and `ErrorState` moved to its own client file, so `States.tsx` (EmptyState, LoadingState) is a plain module again. The public exports are unchanged.
5. **Logo links take their name from visible text** ("Become-A-Man" plus visually hidden ", home" or ", Today"). An `aria-label` that differs from the visible wordmark failed axe's `label-content-name-mismatch` (WCAG 2.5.3).
6. **`LAUNCH_MODE` is read when the page renders.** The marketing pages are static, so the value is fixed when the site is built: a change on Vercel takes effect at the next deploy. That's how Vercel environment variables behave anyway.
7. **New flags:** `auth`, `profile`, `settings` and `marketing` (phase 1) and `repurpose` (phase 4) joined the registry so each stub is gated by its own flag. None is wired yet.
8. **Log out:** `logOut()` is a server action. In mock mode it clears the persona cookie and goes home. With Supabase it throws a clear "built in Part 44" error. Supabase sign-out is real auth work, noted on checklist 44.6.
9. **The `error` scenario's console errors are expected.** React logs each failed server render in production as "Minified React error #441". The screenshot script now lists those under `expectedFromErrorScenario` for `error` shots only. Any other console error, in any shot, still fails the run.
10. **The sidebar cookie lives in a plain module** (`features/navigation/sidebar.ts`). A server component can't read constants from a `"use client"` module (see Check 3, issue 6).

## Check 1: Automated

`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify`, final run:

| Step | Result | Detail |
| --- | --- | --- |
| typecheck | PASS | every package, strict |
| lint | PASS | 0 warnings (`--max-warnings=0`) |
| format | PASS | Prettier clean |
| test | PASS | **939/939** in 116 files: core, db, contract, scripts, ui, web. New: `nav.test.ts`, `AcademyShell.test.tsx` (10), `DevToolbar.test.tsx` (3), `CommandPalette.test.tsx` (3); updated `error.test.tsx`, `not-found.test.tsx`, `session.test.ts`, `data-source.test.ts` |
| build | PASS | production build, all 33 registered routes |
| e2e (incl. a11y) | PASS | **138/138**. New `@part09` spec `tests/shells/shells.spec.ts` (25 tests). The a11y sweep covers every route in both themes, for each persona and scenario |
| audit:code | PASS | 471 files scanned, 0 problems. knip clean |

`pnpm test:contract` runs inside `pnpm test` (mock source). `pnpm db:test` is Stage D and has nothing to run yet.

Bugs the checks caught and that were fixed before this final run: the root `loading.tsx` hiding guard status codes (decision 2), Retry not re-fetching (decision 3), the logo links' accessible names (decision 5), the Part 01 smoke test counting header and footer list items (now scoped to `main`, still exactly the six pillars), and four exports that knip found unused.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 09.1 | PASS | `features/navigation/nav.ts`, `use-active-nav.ts`. `nav.test.ts`: every href has a page file and is in the route registry, keys unique, Join free by launch mode, `visibleNav` (mock shows all, supabase hides unwired), `activeNavKey` cases. `NextLinkProvider` in `app/layout.tsx`. |
| 09.2 | PASS | `(marketing)/layout.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`. e2e: "the mobile menu opens a sheet with the site links", "Join free goes to the waitlist…", "the sticky site header never covers the focused element on a long page". |
| 09.3 | PASS | `AcademyShell.tsx` and `AcademyShell.test.tsx` (10 tests: tab bar and active Coach, sidebar rank and XP, unread badge text, More sheet for Free and Pro, palette by button and Ctrl K, sidebar cookie, skip link). e2e at 375, 768, 1024 and 1280. |
| 09.4 | PASS | `AdminShell.tsx`, `AuthShell.tsx`, `OnboardingShell.tsx`. e2e "reaches the admin area", "has no navigation, and Exit asks first". |
| 09.5 | PASS | `DevToolbar.tsx`, `DevToolbar.test.tsx` (3 tests: opens by keyboard, persona switch posts and refreshes, reset). `e2e/utils/axe.ts` `ALWAYS_EXCLUDED`. e2e "shows the signed-in persona, and switching persona changes it". |
| 09.6 | PASS | `app/error.tsx` (+ `error.test.tsx`), `global-error.tsx`, `not-found.tsx` (+ test). 18 section `loading.tsx` and `error.tsx` pairs. Root loading moved down (decision 2). |
| 09.7 | PASS | `SectionStub.tsx`, 11 academy and 7 admin stub pages, `e2e/utils/routes.ts` (33 routes, every one swept by axe as its personas and scenarios). |
| AC1 | PASS | e2e "at 375/768 px: top bar and a five-item tab bar, no sidebar", "at 1024/1280 px: sidebar and no tab bar". |
| AC2 | PASS | One config (`nav.ts`). `aria-current="page"` asserted in the tab bar, the sidebar, the admin sidebar and unit tests. Site header: same `NavLink`. |
| AC3 | PASS | e2e "skip link is the first tab stop on / /app /admin /login and moves focus to main". The onboarding shell has the same SkipLink (unit-checked through the layout markup and the axe sweep). |
| AC4 | PASS | e2e "has one header, one labelled main nav, one main and one h1" at 375 and 1280. Marketing has one `contentinfo`. Each page has one h1 (stub PageHeader or the holding page). |
| AC5 | PASS | e2e guards: signed out → `/login`; new → `/onboarding/1`; core `/admin` → **404 status** and "Page not found"; admin reaches `/admin`; core `/onboarding/1` → `/app`. |
| AC6 | PASS | e2e "shows the section's loading skeleton, then the section" (slow) and "shows the error state, and Retry works once the data is back" (error), with the header still shown. |
| AC7 | PASS | e2e: Join free → `/waitlist` on the production build (no `LAUNCH_MODE`). Unit `nav.test.ts`: `joinItem("open")` → `/signup`, `"waitlist"` and unset → `/waitlist`. The layout passes `process.env.LAUNCH_MODE` straight in. |
| AC8 | PASS | e2e "the DevToolbar never renders in a production build" (0 `[data-devtoolbar]`). |
| AC9 | PASS | Every shell e2e asserts `scrollWidth - clientWidth === 0` at 375. Focus tests at 375×640 tab through `/app` (tab bar and header) and the whole home page to the last footer link: nothing is hidden behind a fixed bar. `scroll-padding` in `globals.css`. |
| AC10 | PASS | a11y sweep: every registry route, for each persona and scenario listed, in dark and light. Extra scans with the More sheet open and the command palette open. |

Searches over the 119 changed and new code files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon", `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`: **0 hits**.

Feature-flagged stubs (deliberate, listed here as required): the 9 marketing pages, `/login`, `/signup`, `/onboarding/[step]`, 11 academy pages and 7 admin pages each render "This section is built in Part NN" only in mock mode. In production they return 404 and are hidden from navigation. Each one's part is its own checklist item.

`pnpm knip`: clean once `DEV_PERSONAS`, `DEV_SCENARIOS`, `ShellUser` and `ShellProfile` were made module-private.

## Check 3: Experience audit

`pnpm screenshots -- --part 09 --routes /,/app,/app/coach,/admin,/login,/onboarding/1,/styleguide`: **66 PNG** (375, 768 and 1280 in dark and light, for each persona and scenario in the registry), **22 key JPEGs** in `docs/reports/screenshots/part-09/key/`. No unexpected console or network problems (`console.json`). The 12 console errors from the `error` scenario are listed separately as expected (decision 9).

Overlay and state shots (17 JPEGs, `key/state__*.jpg`, from a short Playwright script, both themes): the More sheet at 375, the command palette at 1280, the site menu and footer at 375, the admin menu at 375, the onboarding Exit dialog at 375, the error state at 768, the collapsed sidebar at 1280, and the safe-area tab bar.

I looked at every image. Issues found and fixed:

| # | Found | Fix |
| --- | --- | --- |
| 1 | Sidebar rank card said the rank twice, and the XP text squeezed the "Warrior rank" label onto two lines. | The card is now the badge beside the XP bar. `ProgressBar`'s label row wraps the value under the label in narrow places. |
| 2 | The footer divider ran wider than the columns above it. | The divider moved inside the padded container. |
| 3 | "Log in" was underlined in the header while the other links weren't. | `no-underline` on the header links. |
| 4 | The admin top bar at 375 wrapped "Signed in as Gibson" and "Back to the academy" onto two lines each. | "Signed in as" shows from 768 px. The back link stays on one line. |
| 5 | The command palette title touched the dialog edge, and cmdk's fuzzy match listed "The control split" for "me". | Normal dialog padding. Plain substring matching on names and keywords, with a unit test that fails under fuzzy matching. |
| 6 | **The collapsed sidebar wasn't remembered.** The layout imported `SIDEBAR_COOKIE` from the `"use client"` shell, so the server got a client reference instead of the string. | The constant moved to `features/navigation/sidebar.ts`. New e2e test: collapse, reload, still collapsed. |
| 7 | The onboarding Exit dialog promised "Your answers so far are kept on this device", which isn't built (Part 16 decides). | "You can come back and finish your profile any time." |

Other Check 3 items:
- **Keyboard:** the tab order follows the visual order in every shell. Focus is always visible. Escape closes the More sheet, site menu, admin menu, palette, avatar menu and Exit dialog, and focus returns to the trigger (Radix). No focus traps outside open dialogs. The skip link is first everywhere.
- **States:** loading (slow), error (error) and the section empty states, all shown in their shell. The not-found page is a real 404.
- **Copy:** brand voice throughout, with no lorem ipsum. Every placeholder section says plainly which part builds it, and only in mock mode.
- **Reduced motion:** Sheets, dialogs and the palette use the Part 05 overlays, which drop motion under `prefers-reduced-motion`.
- **Web design guidelines** (`.claude/skills/web-design-guidelines`): visible labels on all icon buttons, 44 px targets (tab bar 56 px), `aria-current` on active links, `viewport-fit=cover` with safe-area padding, `scroll-padding` for sticky bars, no layout shift from the streamed rank or unread count (fixed-size slots).

### Part-specific checks

- **Every shell at 375, 768 and 1280 in both themes:** public (`/`, `/styleguide`), academy (`/app`, `/app/coach` as free and core, default, slow and error), admin (`/admin`), auth (`/login`) and onboarding (`/onboarding/1`). All in `full/`.
- **The mobile More sheet open:** `key/state__more-sheet-375-{dark,light}.jpg`. Free shows Library, Tools, Brotherhood, Profile, Settings, Upgrade and Log out.
- **Safe-area padding on the bottom bar:** with a 34 px bottom inset emulated (Chromium `Emulation.setSafeAreaInsetsOverride`), the tab bar's computed `padding-bottom` is **34px** and the bar grows from 57 to 91 px (`key/state__safe-area-375-dark.jpg`). With no inset it is 0. `viewport-fit=cover` is set in the root viewport.

## Known limits and follow-ups

- **Supabase sign-out** (`logOut` outside mock mode) is built with real auth (checklist 44.6, note added).
- **Newsletter capture** in the footer reports success without sending until Part 56 wires Kit (checklist 56.3, note added).
- **Notification count and rank** come from the mock data source; the real ones arrive with Stage D wiring (Parts 39 and 40).
- **Root loading state** (decision 2): if Gibson prefers a root `app/loading.tsx` anyway, the guards would have to move into `proxy.ts` to keep real 404s. Recommended: keep the per-shell skeletons.
