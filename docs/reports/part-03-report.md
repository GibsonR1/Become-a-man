# Part 03 report: Design tokens, fonts and theme

Date: 2026-12-19 · Stage B Design system · Result: **done, all three checks pass**

## Summary

The brand is now in code.

- **`packages/ui/src/tokens/tokens.ts`** holds every token from BUILD_PLAN §6, typed and `as const`:
  - colours for dark and light, including the pillar marks
  - font, type scale, space, radius, shadow, z-index, motion and breakpoints
  - `pillarIcon`, and a re-export of `THEME_STORAGE_KEY`
- **`pnpm --filter @bam/ui tokens`** generates `theme.css`:
  - CSS variables per theme, plus a Tailwind v4 `@theme inline` mapping.
  - The output is run through the repo's Prettier config, so it passes `format:check` as written.
  - A unit test fails if the file is stale.
- **apps/web:**
  - Tailwind 4.3.5 with `@tailwindcss/postcss`.
  - Base styles: body tokens, Oswald `h1`/`h2`, a 2 px focus outline with 2 px offset, bronze selection, and the reduced-motion rule from §6.4.
  - Oswald 500/600 and Inter through `next/font` (Latin, swap), plus a `.numeric` utility.
- **Theme switching:** `ThemeProvider` (next-themes, `data-theme`, dark default, system ignored) and `ThemeToggle`, both in `@bam/ui`.
  - `color-scheme` is set per theme in `theme.css`.
  - `<meta name="theme-color">` starts at dark `bg` and follows the theme. This closes the Part 01 follow-ups in 03.4.
- **Hooks:** `useMediaQuery` and `useReducedMotion` (server-safe default: reduced).
- **Brand:**
  - `Emblem` (a shield monogram; only "B" below 24 px) and `Wordmark`.
  - `app/icon.svg` uses the emblem's shield, replacing the Part 01 interim icon. A test keeps it in step.
  - `app/apple-icon.tsx` is generated with `next/og`.
  - **Logo is a replaceable draft (Q08).**
- **`/styleguide` v1:**
  - **Sections:** colours with live contrast ratios, typography, spacing, radius, shadows, motion demo, breakpoints, icons and brand.
  - **Navigation:** a table of contents and the theme toggle at the top.
  - **Access:** always on in development. In production it returns 404 unless `STYLEGUIDE_PUBLIC=true`, which the e2e and screenshot servers set.
  - **Registry:** registered for part 03.
- **`contrastRatio` in `@bam/core`**, unit tested against the BUILD_PLAN table.
- **ESLint rule:** raw hex and `rgb(` values in any `.tsx` file are errors.

### Decisions and corrections

1. **Four planning contrast values were off by 0.1.** I recomputed every ratio in BUILD_PLAN §6.1, and these were rounded up by mistake:
   - light `text-subtle` on surface: 5.4, not 5.5
   - light `steel-text` on raised: 6.5, not 6.6
   - dark `warning` on raised: 6.7, not 6.8
   - dark `border-input` on raised: 3.0, not 3.1
   The table is corrected, and every value still passes its minimum. `border-input` on dark `surface-raised` is 3.05:1, just above the 3:1 needed.
2. **Light `accent-hover` changed from #A2772F to #C99A4E (accessibility fix).** A new token test found that dark `on-accent` text on the old light hover fill was 4.42:1, below 4.5:1. The plan had marked it "n/a", but it is the hover state of every primary button. #C99A4E gives 6.96:1 and is the same hover as the dark theme. BUILD_PLAN §6.1 is updated.
3. **`steel` is judged at 3:1, not 4.5:1.** The plan defines it as a chart fill, and dark steel on raised is 4.25:1, so graphics minimums apply (WCAG 1.4.11). `CONTRAST_MINIMUM` in tokens.ts records this for `steel` and `border-input`; the tests and the styleguide both use it.
4. **Spirit uses `Sunrise`.** `Flame` is reserved for streaks (StreakFlame, Part 06), so one icon never means two things. Recorded in `pillarIcon` and BUILD_PLAN §6.6.
5. **Variable naming.** Tokens are emitted as `--bam-color-*` and `--bam-shadow-*`, and mapped into Tailwind with `@theme inline`. This avoids self-referencing `--color-*` variables. Hand-written CSS uses `--bam-*`, because Tailwind only emits a `--color-*` variable when some class uses it, so relying on those could break silently. Noted in BUILD_PLAN §6.
6. **Tailwind defaults cleared.** Default colours, font sizes, font families, radii, shadows, easings and breakpoints are removed, so only token utilities exist (`text-sm`, `bg-red-500` and the like now do nothing).
7. **`cn()` knows our tokens.** I extended tailwind-merge with the token names. Without that, `cn("text-body", "text-text-muted")` dropped the font size, because tailwind-merge treated both as colours. Tests cover it.
8. **`@bam/ui/tokens` is a server-safe entry.** Server code (the layout, the apple icon, the styleguide's server sections) imports token data from there, not from the client component index.
9. **The theme toggle renders both icons** and CSS (`light:`/`dark:` variants keyed to `data-theme`) shows the right one. The first version picked the icon in JavaScript, which caused a React hydration mismatch (#418) in light mode; the screenshot script caught it.
10. **The toggle animates only background and border.** Tailwind's `transition-colors` also animated `outline-color`, so the focus ring faded in from the text colour. A focus indicator should appear at once.
11. **pnpm 12 build scripts.** `allowBuilds: { esbuild: false }` in `pnpm-workspace.yaml`. pnpm 12 fails installs when a dependency's install script hasn't been approved or declined. esbuild (via tsx) works from its platform binary package without the script, and denying it is the safer default. Without this setting, CI's frozen install would have failed.
12. **Prettier.** The root config is now `prettier.config.mjs`: the shared settings plus `tailwindStylesheet` for prettier-plugin-tailwindcss 0.8.1. That plugin is in the shared config's `plugins`.
13. **The interim home, not-found and error pages get token gutters and spacing.** Tailwind's reset removed the browser margins and list bullets, so they ran edge to edge. The error page's retry button is now a 44 px bronze button. Parts 09 and 10 still replace these pages.

Assumptions used: Q08 (palette and logo), Q54 (sentence case).

## Check 1: Automated (final run: clean caches, frozen install)

```
+------------------+--------+---------+
| Step             | Result | Time    |
+------------------+--------+---------+
| typecheck        | PASS   |    5.4s |
| lint             | PASS   |    8.2s |
| format           | PASS   |    1.2s |
| test             | PASS   |    4.0s |
| build            | PASS   |    5.1s |
| e2e (incl. a11y) | PASS   |    5.5s |
| audit:code       | PASS   |    0.7s |
+------------------+--------+---------+
verify: all checks passed
```

- **Install:** `pnpm install --frozen-lockfile` exits 0 (also from a clean copy of the committed files), and `pnpm peers check` finds no issues.
- **Typecheck:** 5/5 workspaces plus root tooling. **Lint:** 7/7 tasks plus root tooling, 0 warnings.
- **Tests:** 65/65 in 17 files: core 18, db 1, scripts 8, ui 23, web 15. Core coverage is 100% (threshold 90%).
- **e2e:** 16/16, including `pnpm e2e:a11y` 6/6: `/`, not-found and `/styleguide`, each in dark and light.
- **Audit:** 82 files scanned with 0 problems; knip is clean.
- **Dependencies:** `pnpm audit --prod --audit-level high` found no known vulnerabilities.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 03.1 | PASS | `packages/ui/src/tokens/tokens.ts`: `color.dark/light` (24 roles incl. pillar marks), `font`, `typeScale`, `space`, `radius`, `shadow.dark/light`, `zIndex`, `motion`, `breakpoints`, `pillarIcon` (Sunrise decision documented), `THEME_STORAGE_KEY` re-export; snapshot test `tokens.test.ts` |
| 03.2 | PASS | `packages/ui/scripts/build-tokens.ts` + `theme-css.ts` + `src/tokens/render-theme-css.ts`; `theme.css` with "Generated — edit tokens.ts" header; freshness test `scripts/theme-css.test.ts`; apps/web Tailwind 4.3.5, `postcss.config.mjs`, `globals.css` (imports, `@source`, base styles, focus ring, selection, reduced motion); prettier-plugin-tailwindcss in the shared config |
| 03.3 | PASS | `app/layout.tsx`: Oswald 500/600 + Inter, Latin, swap, `--font-oswald`/`--font-inter` mapped to `--font-display`/`--font-sans`; `@utility numeric` |
| 03.4 | PASS | `packages/ui/src/primitives/ThemeProvider.tsx`, `ThemeToggle.tsx`; e2e `theme.spec.ts` (persistence; no flash with JS blocked); slow-network screenshot `full/slow-network-light-first-paint__375.png` (light at first paint, before hydration); `color-scheme` per theme in `theme.css`; `viewport.themeColor` plus `ThemeColorSync` |
| 03.5 | PASS | `packages/ui/src/hooks/use-media-query.ts`, `use-reduced-motion.ts` (server default true); `use-reduced-motion.test.tsx` (3 tests) |
| 03.6 | PASS | `packages/ui/src/brand/{Emblem,Wordmark,emblem-geometry,pillar-icons}`; `apps/web/app/icon.svg` (sync test `app/icon.test.ts`); `app/apple-icon.tsx`; Q08 note above |
| 03.7 | PASS | `apps/web/app/styleguide/page.tsx` + `features/styleguide/*`; `contrastRatio` in `packages/core/src/color/contrast.ts` (11 tests); access gate `access.ts` (2 tests); table of contents + ThemeToggle; route registered for part 03 |
| 03.8 | PASS | `packages/config/eslint/react.js` `no-restricted-syntax` for `.tsx` (hex and `rgb(` in literals and template strings); throwaway file with `"#fff"` and `` `rgb(0 0 0)` `` → 2 errors; `href="#colours-title"` allowed; the rule also caught a hex literal in `ThemeToggle.test.tsx`, which now reads the token |
| AC1 | PASS | e2e "token utilities render the dark/light values": computed `bg-bg`, `bg-surface`, `text-text`, `text-text-muted`, `bg-accent`, `text-on-accent`, `text-accent-text`, `ring-focus-ring` equal the §6.1 values; the focus outline is `solid 2px <focus-ring> 2px` |
| AC2 | PASS | e2e: first visit `data-theme="dark"`; toggle → light, saved under `bam-theme`, survives reload; no-flash test (JS bundles blocked, button still unhydrated) shows a light background |
| AC3 | PASS | `ColorSection.test.tsx`: every text token's three ratios match the corrected BUILD_PLAN table to 1 decimal, in both themes; visual check of the screenshots |
| AC4 | PASS | e2e: with `reducedMotion: "reduce"` the block's offset is unchanged after Play; with no preference it moves more than 100 px |
| AC5 | PASS | e2e: `h1` font-family matches Oswald, body matches Inter, `document.fonts.check('600 40px "Oswald"')` is true |
| AC6 | PASS | e2e: `scrollWidth <= clientWidth` at 375 px on `/styleguide` |
| AC7 | PASS | a11y sweep: `/styleguide` dark and light, 0 violations |
| AC8 | PASS | throwaway lint above |
| AC9 | PASS | `scripts/theme-css.test.ts` passes; `theme.css` is committed and generated |

**Search:** `pnpm audit:code` scanned 82 files with 0 problems. The root files (`prettier.config.mjs`, `vitest.config.ts`, `tsconfig.json`) have no hits.

**knip:** clean. During this part I removed the now-unneeded `react` ignore (deleting `knip.jsonc`) and the ui copy of prettier-plugin-tailwindcss.

## Check 3: Experience audit

- **`pnpm screenshots -- --part 03 --routes /styleguide,/`** wrote 12 PNGs and 4 JPEGs, and `console.json` is `[]`.
  - Key set: `docs/reports/screenshots/part-03/key/styleguide__guest__default__375__dark.jpg`, `styleguide__guest__default__1280__light.jpg`, `home__guest__default__375__dark.jpg` and `home__guest__default__1280__light.jpg`.
  - Extra evidence in `full/`: focus screenshots (`focus-toggle__375__{dark,light}.png`, `focus-toc__375__{dark,light}.png`), the slow-network first paint, and not-found at 375 dark and 1280 light.
- **Viewed:**
  - The styleguide at 375 (header, colours, icons, brand) and at 1280 light (colours, typography).
  - Home at 375 dark, and not-found at 1280 light.
  - There is no overflow (also measured), and the 128 px wordmark wraps on phones.
- **Keyboard (375, both themes):**
  - Tab order: theme toggle, then the 9 table-of-contents links, then "Play the motion".
  - Each shows a 2 px focus outline in the focus-ring colour (dark `#D4A257`, light `#8A6224`).
  - The anchor links jump to their sections.
  - There are no overlays on this page.
- **Console:** no errors or warnings in either theme. Production found and fixed one: React hydration error #418 from the theme toggle in light mode (decision 9).
- **States:** the styleguide has no data states. Reduced motion is honoured, by the e2e test and the global CSS rule.
- **Copy:** plain and in the brand voice; no placeholder text.
- **web-design-guidelines review:**
  - Done: icon-only button has `aria-label`, decorative icons are `aria-hidden`, headings are in order, numbers use tabular figures, headings use `text-balance`, and `color-scheme` and `theme-color` are set (closing the Part 01 findings).
  - Changed: the focus outline no longer transitions (decision 10).
- **Regression:** the home page lost its spacing under Tailwind's reset, and was fixed (decision 13). The full suite is green in the final run.

## Part-specific check: swatches compared with BUILD_PLAN §6.1

Every swatch's hex value on the screenshots (375 dark, 1280 light) matches §6.1, with one intended difference: light `accent-hover` is now #C99A4E (decision 2), and the table records the change. There are no other mismatches.

## Known limits and follow-ups

- **Admin access:** the styleguide's admin access comes in Part 37 (already in task 37.4).
- **Draft logo:** the logo and emblem are a replaceable draft (Q08). Swapping them means editing `emblem-geometry.ts` and `app/icon.svg`; the sync test keeps the two aligned.
- **Wordmark size:** the wordmark's text size uses an inline `min(…px, 9vw)` style rather than a type-scale token, because the lockup scales with the emblem. This is intentional and limited to the brand lockup.
