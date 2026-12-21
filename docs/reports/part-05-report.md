# Part 05 report: Layout, overlay and feedback primitives

Date: 2026-12-19 · Stage B Design system · Result: **done, all three checks pass**

## Summary

Every component in BUILD_PLAN §5.2 is in `packages/ui/src/primitives`, with component tests and styleguide sections.

| Group | Components |
| --- | --- |
| Surfaces and layout | Card (flat, raised, outlined, interactive with `asChild`, selected); Container (1200 / 1440 px, 16/24/32 px gutters); Stack and Grid (typed token `gap` and `cols`); Separator; PageHeader (h1, description, actions, breadcrumb) |
| Overlays | Dialog (focus trap, Esc, focus return; bottom of screen below 768 px); ConfirmDialog (alert variant, Cancel focused first); Sheet (right, left, bottom); DropdownMenu (groups, disabled, destructive, type-ahead); Popover |
| In place | Tabs (underline and pill, roving arrows, URL-ready `value`); Accordion (single and multiple, real headings); Pagination (real links, `aria-current`, disabled ends, gaps) |
| Feedback | `Toasts` + `notify` (success, info, error that persists until dismissed, XP in bronze), mounted once in the root layout; Alert (info, success, warning, danger, and crisis: `role="alert"`, high contrast, no motion, never dismissible); ProgressBar (labelled, value text, tones, indeterminate) |
| States | EmptyState (default and compact); ErrorState (default, compact and full-page; retry shows loading; house copy "We couldn’t load this. Check your connection and try again."); LoadingState (`role="status"`, `aria-busy`, sr-only label) |
| Tables | Table (caption, keyboard-scrollable region, scroll hint only when it overflows); DataTable (sortable headers with `aria-sort`, density, pagination, loading skeleton rows, empty, error with retry, `mobile="cards"`, `nowrap` columns) |

**Motion:** `packages/ui/src/styles/motion.css` holds the overlay enter and exit keyframes, built from the §6.4 durations and easings. Under `prefers-reduced-motion` the global rule from Part 03 cuts them to nothing, so overlays appear and disappear with no movement. That is within "fade of 120 ms or less only", and an e2e test checks it.

**Styleguide:**
- New sections for surfaces, overlays, tabs and more, feedback, and **States**: loading, empty and error side by side for a card, a list and a table, plus the ready table.
- Each section has a Use / Avoid note, and the copy guidelines for state components are written there.

### Decisions

1. **Close buttons come last in the DOM** (shown top right). Radix focuses the first focusable element on open, so dialogs focus their content first. Radix deliberately skips links when picking it, so a menu sheet that contains only links focuses Close. I kept that behaviour.
2. **The alert variant is a separate `ConfirmDialog`** on Radix AlertDialog: role `alertdialog`, Cancel focused first, and no close on an outside click.
3. **Toasts render through sonner in "unstyled" mode** with our token classes. sonner's region is a polite live region labelled "Notifications".
4. **Open-overlay accessibility scans cover the open overlay.** While a modal is open, Radix hides the rest of the page from assistive technology and traps focus. axe's `aria-hidden-focus` rule doesn't model focus traps and flags the hidden page. The page itself is swept in its closed state. The non-modal popover is scanned with the full page.
5. **Allowed `tabIndex` on `role="region"`** in the shared jsx-a11y config. Scrollable regions must be keyboard-reachable (axe `scrollable-region-focusable`, WCAG 2.1.1).
6. **`PageHeader` has a `level` prop** (default 1), so the styleguide demo doesn't create a second `h1`.

### Bugs found and fixed during the checks

- **Crisis links:** links inside the crisis alert would have been bronze on a light background (about 1.9:1). They now inherit the alert's text colour, bold and underlined.
- **No mono font:** `font-mono` doesn't exist, because Part 03 cleared Tailwind's default fonts. The XP toast uses tabular figures instead.
- **Breadcrumb links** were 22 px tall; they are now at least 24 px.
- **Dates in tables** wrapped onto two lines at 375 px; added `nowrap` columns.
- **Apostrophes:** straight apostrophes in the default error copy and demo copy are now typographic (’).
- **Test bugs:** two came from my own test assumptions — sonner's markup, and measuring a dialog mid-animation. A third (a stale locator after new buttons) was fixed by scoping it.

## Check 1: Automated (final run: clean caches, frozen install)

```
+------------------+--------+---------+
| Step             | Result | Time    |
+------------------+--------+---------+
| typecheck        | PASS   |    7.6s |
| lint             | PASS   |   11.3s |
| format           | PASS   |    1.6s |
| test             | PASS   |   14.1s |
| build            | PASS   |    7.2s |
| e2e (incl. a11y) | PASS   |   20.7s |
| audit:code       | PASS   |    0.8s |
+------------------+--------+---------+
```

- **Tests:** 202/202 in 47 files: core 18, db 1, scripts 8, ui 160, web 15. Core coverage is 100%.
- **e2e:** 28/28. `pnpm e2e:a11y` is 8/8, including the open-overlay scans in both themes. The Part 04 and 05 e2e tests passed three more runs in a row.
- **Audit:** 165 files scanned with 0 problems; knip is clean.
- **Install and dependencies:** the frozen install and peers check are clean, and `pnpm audit` found no known vulnerabilities.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 05.1 | PASS | `Card.tsx`, `Layout.tsx` (Container, Stack, Grid), `Separator.tsx`, `PageHeader.tsx`; `Layout.test.tsx` (7) |
| 05.2 | PASS | `Dialog.tsx` (Dialog + ConfirmDialog), `Sheet.tsx`, `DropdownMenu.tsx`, `Popover.tsx`, `overlay-styles.ts`, `styles/motion.css`; tests: Dialog 3, Sheet 3, DropdownMenu 2, Popover 1 |
| 05.3 | PASS | `Tabs.tsx`, `Accordion.tsx`, `Pagination.tsx`; tests: Tabs 3, Accordion 2, Pagination 4 |
| 05.4 | PASS | `Toasts.tsx` (`Toasts`, `notify`), `Alert.tsx`, `ProgressBar.tsx`; tests: Toasts 6, Alert 6, ProgressBar 3 |
| 05.5 | PASS | `States.tsx` (EmptyState, ErrorState, LoadingState, `DEFAULT_ERROR_BODY`); `States.test.tsx` (6); copy guidelines in the styleguide States section |
| 05.6 | PASS | `Table.tsx`, `DataTable.tsx`; `DataTable.test.tsx` (6): sort/aria-sort, loading, empty, error + retry, pagination, cards |
| 05.7 | PASS | `features/styleguide/components/{SurfacesSection,OverlaysSection,FeedbackSection,StatesSection}.tsx` with interactive demos and the States section |
| AC1 | PASS | All §5.2 components exported from `@bam/ui` and shown on `/styleguide` |
| AC2 | PASS | e2e: focus moves into the dialog, 10 Tabs stay inside, Esc closes, focus returns to the trigger; ConfirmDialog focuses Cancel |
| AC3 | PASS | e2e at 375 px: bottom sheet and dialog ≤375 px wide, no internal overflow, close button ≥44×44 |
| AC4 | PASS | e2e: Tabs arrow keys; DropdownMenu type-ahead ("dup" → Duplicate), arrows, Esc returns focus |
| AC5 | PASS | e2e + component tests: each tone's text sits in a polite live region; the error toast stays after 6 s while the XP toast closes; dismiss works |
| AC6 | PASS | e2e: crisis is `role="alert"` with no buttons; every element inside has `animation-name: none` and `transition-duration: 0s` with motion enabled |
| AC7 | PASS | `DataTable.test.tsx`: skeleton rows + `aria-busy` while loading, EmptyState with no rows, ErrorState + retry, `aria-sort` none → ascending → descending |
| AC8 | PASS | e2e "axe passes with each overlay open" (dialog, confirm, bottom sheet, right sheet, menu, popover) in dark and light; closed-page sweep green |
| AC9 | PASS | e2e with reduced motion: the open sheet's `animation-duration` ≤0.12 s |

**Search:** `audit:code` found 0 problems in 165 files. knip is clean.

## Check 3: Experience audit

- **`pnpm screenshots -- --part 05 --routes /styleguide`:** 6 PNG and 2 JPEG, with `console.json` `[]`.
- **Part-specific key shots** (`docs/reports/screenshots/part-05/key/`):
  - open Dialog and open bottom Sheet at 375 and 1280, dark and light (8 shots)
  - the open ConfirmDialog at 375 dark and 1280 light
  - No overflow in any of them, and no console errors.
- **Viewed:**
  - Dialog (bottom of screen on phones, centred on desktop)
  - bottom sheet (handle and 44 px close)
  - the States grid at 1280 light and 375 dark
  - the tables (dates on one line; cards on phones)
  - alerts (crisis inverted, links legible) and progress bars
- **Focus walk** (375 dark, 1280 light): every tab stop has a visible indicator, none is obscured, and there are no console errors.
- **web-design-guidelines:**
  - Icon buttons and dismiss buttons are labelled.
  - `overscroll`: sheets scroll internally.
  - Destructive actions are confirmed (ConfirmDialog).
  - Errors say what to do next.
  - Typographic apostrophes are used in the UI copy.
  - The scroll hint shows only when the content actually overflows.
- **Regression:** Parts 01 to 04 e2e and the a11y sweeps are green.

## Known limits and follow-ups

- **Hidden page while a modal is open:** the rest of the page is hidden with `aria-hidden` (Radix) rather than `inert`. Focus can't leave the modal, but `inert` would be stronger. Part 60 (accessibility audit) should check screen-reader behaviour with modals on real devices. Added to the checklist as a note on 60.3.
- **Toast announcements are polite, including errors.** Errors are also shown inline by the forms that cause them (FormField).
