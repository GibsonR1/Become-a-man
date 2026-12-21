# Part 06 report: Progress and gamification patterns

Date: 2026-12-20 · Stage B Design system · Result: **done, all three checks pass**

## Summary

The progress patterns from BUILD_PLAN §5.3 are in `packages/ui/src/patterns`. Each is a presentational component fed by props, with component tests and a styleguide section showing every state.

| Component | What it does |
| --- | --- |
| HexagonChart | Custom SVG radar of the six pillars. Mind is at the top and the rest follow clockwise in plan order, with grid rings at 25/50/75/100. Bronze polygon at 25% fill with a bronze stroke, plus an optional dashed steel comparison with a legend. Each corner label shows the pillar icon, name and score. `highlightWeakest` adds the word "Weakest". Sizes: mini (64–96 px, no labels), md and lg. Accessibility: `role="img"`, `<title>` "Man Score by pillar", a `<desc>` naming the strongest and weakest pillar (ties named honestly), and a table that is sr-only until "View as table". The polygon grows in over 900 ms and stays still with reduced motion. Empty state: dashed outline plus "Complete onboarding to see your Man Score." |
| ProgressRing | 0–100, sm/md/lg, accent or steel, centre slot, check at 100%. `role="progressbar"` with min, max, now and value text. |
| StatTile | Label, value (tabular figures), delta with an arrow icon and words ("+3 this week", "−2 this month", "±0 this week"). `goodDirection` handles measures where down is good. Optional icon and `href` (the whole tile becomes a link). Loading skeleton with `aria-busy`. |
| RankBadge | Six distinct emblems on the academy shield: 1–3 chevrons, then 1–3 stars. The fill and outline grow from bronze toward gold. Sizes sm/md/lg and `showName`. States: earned, current ("Current rank"), and locked (greyscale, lock icon and the word "Locked", even when the name is hidden). |
| XPBar | Progress through the current rank toward the next, from a `thresholds` prop (nothing hard-coded). Text: "1,240 / 1,500 XP to Warrior". Within 10% of the next rank it is outlined and says "Almost there: 80 XP to Warrior rank." Handles the top rank. |
| StreakFlame | Count and best, with three states. Active: flame. At risk: warning triangle, "Log today to keep your streak". Broken: kindling icon, "Start a new streak today". Each state has its own icon and words. |
| BadgeMedal | Icon, title, and "Earned 3 Dec 2026" (dates formatted in UTC so server and browser agree), or "Locked" plus what it takes. `isNew` adds a glowing ring (static with reduced motion) and a "New" badge. |
| PillarChip | Colour dot, pillar icon and name. Either a static label, or a filter toggle with `aria-pressed`, selected (check) and disabled (`aria-disabled`, still focusable) states. |
| MetricChart (`LineChart30`, `BarChart30`) | Recharts 3.11.3. Colours come from token CSS variables. The goal is a dashed line, named in a key above the plot ("Goal: 7.5 h"). Bars are at most 24 px wide with 4 px rounded tops. Tooltips work by keyboard (focus the chart, then use the arrow keys). A screen-reader summary sits on the `<figure>`. "View data" (`<details>`) holds a table of every point. Loading, empty ("No entries in the last 30 days. Log your first one.") and compact error states. |

**Styleguide:** three new sections:
- **Progress:** hexagon (weakest marked, comparison, empty, mini at 64/80/96 px, large), rings and stat tiles.
- **Ranks, streaks and badges:** the rank ladder with current and locked ranks, sizes, XP bars including near rank-up and the top rank, the three streak states, badges, and pillar chips both static and as filters.
- **Charts:** line with goal, bar, empty, loading and error.

### Decisions

1. **New token `accent-graphic`** (dark #B8863B, light #A2772F). Chart marks, rank outlines and progress fills need 3:1 against the surface (WCAG 1.4.11). The bronze `accent` fill is only 2.9:1 on the light page. #A2772F was the plan's original light hover shade, so no new hue was invented. Contrast is 3.6 / 4.0 / 3.4 on light bg / surface / raised, and 5.9 / 5.3 / 4.7 on dark. It is recorded in BUILD_PLAN §6.1 and tested in `tokens.test.ts` and `chart-colors.test.ts`.
2. **Fixed in Part 05: `ProgressBar`'s accent tone** used the `accent` fill, which falls below 3:1 on the light page. It now uses `accent-graphic`. Its tests still pass.
3. **Chart colour roles live in one place** (`CHART_COLOR` in `chart-colors.ts`): series `accent-graphic`, comparison `steel`, reference line `text-muted`, grid `border` (decorative). The dataviz validator was run on series plus comparison in both modes:
   - CVD separation: ΔE 14.6–15.6. Normal-vision separation: ΔE 16.2–18.4. Contrast: 3:1 or more.
   - Its chroma check flags steel as near-grey. That is intended: steel is the de-emphasised context colour ("last week"), which the validator itself says doesn't belong in a categorical list.
   - The comparison is also dashed and named in a legend, so it never relies on hue.
4. **Rank names and pillar names are in `@bam/core`** (`RANK_KEYS`, `RANK_NAMES`, `PILLAR_NAMES`). This removed two duplicate pillar-name maps (holding page and styleguide). XP thresholds and rules stay with Part 08, as the prompt says. The styleguide passes the Q04 draft thresholds as props.
5. **The `motion` library moves to Part 07.** The hexagon draw and the badge glow are pure CSS keyframes (`motion.css`, `--duration-celebrate` with the standard easing). That way they play from the first paint with no hydration flash, and the reduced-motion rule turns them off. Nothing in Part 06 needs a spring, so installing `motion` here would leave an unused dependency (knip). Part 07's habit-tick spring installs it; this is noted on 07.2 in the checklist and in the Part 07 prompt. "Celebrate easing" in the prompt is read as the celebrate duration (900 ms) with the standard easing, since §6.4 defines no separate celebrate curve.
6. **MetricChart is imported from `@bam/ui/patterns/MetricChart`,** not the root barrel, so pages without a chart never load Recharts. It is a new subpath export in `packages/ui/package.json`.
7. **Hexagon labels are HTML positioned over the SVG,** so text keeps its real size at any width. On a 375 px phone the chart is about 150 px wide and no labels collide. An e2e test measures the label boxes at 375 px.
8. **Recharts' line-draw animation is left on `auto`,** which respects `prefers-reduced-motion`. An e2e test checks that the line is whole at once under reduced motion.
9. **Q04 and Q31:** Q04 rank names are used (thresholds only as styleguide props). Q31 is display only here: the hexagon shows whatever scores it is given.

### Bugs found and fixed during the checks

- **Goal label over the data:** the in-plot goal label crossed the sleep line. The goal is now named in a key above the plot.
- **Small hexagon on phones:** side labels used 96 px of padding each side. They are now two lines (name, then icon and score), which fits in 80 px, so the chart is larger.
- **Empty hexagon size:** the empty outline drew larger than the filled charts; it now keeps the same label room.
- **0% ring invisible in light mode:** the ring track used `surface-raised`, which nearly vanishes on the light page. It now uses `border`.
- **Mangled accessible name:** the table row header was "Connection(weakest)"; a separate space node fixes it.
- **Wrong demo copy:** the pages-read summary said 655 pages; the data sums to 630. Corrected and checked by script.
- **Flaky Part 05 a11y test, caught by CI:** the first push failed CI. The open-menu axe scan ran during the menu's fade-in on CI's slower runner, so axe measured in-between colours (4.33:1 on the destructive item; the settled colours pass). The dialog scans already waited for animations; the menu and popover scans now do too (`settled()` in `overlays.spec.ts`). The `@a11y` and `@part06` tests then passed 70/70 over five repeats with 4 workers, and CI passed on the follow-up commit.
- **Screenshot script left a server running** after a failed browser launch, and the next run then shot the old server's build. `scripts/screenshots.mjs` now launches the browser inside its cleanup block, refuses to run if its port already answers, and tolerates an already-exited server.

## Check 1: Automated (final run)

```
| Step             | Result | Time    |
| typecheck        | PASS   |    8.0s |
| lint             | PASS   |   15.6s |
| format           | PASS   |    2.4s |
| test             | PASS   |   20.1s |
| build            | PASS   |    3.3s |
| e2e (incl. a11y) | PASS   |   29.8s |
| audit:code       | PASS   |    1.3s |
verify: all checks passed
```

- **Tests:** 265/265 in 59 files: core 21, db 1, scripts 8, ui 220, web 15. Core coverage threshold (90% lines) holds.
- **e2e:** 34/34. That includes 6 new `@part06` tests (motion allowed, reduced motion, keyboard table toggle, keyboard chart tooltip, View data table, label collisions at 375) and `pnpm e2e:a11y` 8/8 (axe WCAG 2.2 AA on `/` and `/styleguide`, both themes).
- **Audit:** 193 files scanned with 0 problems; knip is clean.
- **Dependencies added:** `recharts` 3.11.3 and its peer `react-is` 19.3.1.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 06.1 HexagonChart | PASS | `patterns/HexagonChart.tsx`; `HexagonChart.test.tsx` (13 tests); styleguide Progress section |
| 06.2 ProgressRing and StatTile | PASS | `ProgressRing.tsx`, `StatTile.tsx`; `ProgressRing.test.tsx`, `StatTile.test.tsx` |
| 06.3 Ranks and XP | PASS | `RankBadge.tsx`, `XPBar.tsx`; `RankBadge.test.tsx`, `XPBar.test.tsx` (thresholds shuffled, custom, empty) |
| 06.4 Streaks and badges | PASS | `StreakFlame.tsx`, `BadgeMedal.tsx`, `PillarChip.tsx` with tests |
| 06.5 MetricChart | PASS | `MetricChart.tsx`; `MetricChart.test.tsx`; e2e keyboard tooltip and View data |
| 06.6 Styleguide sections | PASS | `ProgressSection.tsx`, `RanksSection.tsx`, `ChartsSection.tsx`; key screenshots `section-*` |
| AC1 six labelled axes in plan order, desc names weakest and strongest, 6-row table | PASS | `HexagonChart.test.tsx`: "draws six axes in plan order", "is an image named by its title…", "has a table with a row per pillar…" |
| AC2 mini at 64 px: no labels, no overflow | PASS | "draws the mini size with no labels…", "keeps the mini chart between 64 and 96 px"; 0 px horizontal overflow at 375/768/1280 |
| AC3 reduced motion: nothing animates | PASS | e2e "with reduced motion no chart or badge animates" (CSS animations and the Recharts line) |
| AC4 six distinct rank emblems with names; locked has a text label | PASS | `RankBadge.test.tsx`: signatures 1c0s…3c3s; "says Locked in words…" |
| AC5 status by text or icon as well as colour | PASS | StreakFlame (icon and message per state), StatTile (arrow and signed text), XPBar ("Almost there"), BadgeMedal ("Locked", "New"), hexagon ("Weakest") |
| AC6 chart loading, empty and error; View data shows all points | PASS | `MetricChart.test.tsx`; e2e "View data opens a table with all 30 days" |
| AC7 graphic contrast ≥ 3:1 in both themes | PASS | `chart-colors.test.ts` (series, comparison, reference and pillar marks on bg/surface/raised); `tokens.test.ts` (`accent-graphic`) |
| AC8 axe passes on /styleguide in both themes | PASS | `tests/a11y/sweep.spec.ts` (dark and light) |

**Search of changed files:** no `TODO`, `FIXME`, `XXX`, lorem, "coming soon", `as unknown as`, `@ts-ignore`, `console.log`, `.only` or `.skip`. The two `any` hits are the English word in comments (`screenshots.mjs`, `XPBar.tsx`). knip: clean. Nothing unfinished is hidden in code. The one deferral (`motion` to Part 07) is noted on 07.2 in the checklist.

## Check 3: Experience audit

Screenshots: `pnpm screenshots -- --part 06 --routes /styleguide` at 375, 768 and 1280 in dark and light, with `console.json` `[]`. The key set in `docs/reports/screenshots/part-06/key/` has the full styleguide at 375 dark and 1280 light, plus close-ups of the three new sections (`section-progress`, `section-ranks`, `section-charts`) in the same two combinations. I looked at every section image at all three widths in both themes.

- **Layout:** no horizontal overflow at 375, 768 or 1280 in either theme. Nothing clipped; spacing from tokens.
- **Keyboard:** a focus walk through the three new sections found 15 stops at 375 and 1280 in both themes: three table toggles, the stat tile link, six pillar filters, two chart surfaces, two View data toggles and Try again. Every stop has a visible 2 px outline, and every target is at least 24 px.
- **States:** hexagon empty, rings at 0/partial/complete, stat tile loading, XP near rank-up and top rank, all three streak states, locked and new badges, and chart loading/empty/error are all on the page.
- **Console:** no errors or warnings.
- **Copy:** brand voice, typographic apostrophes, no placeholders. Demo numbers checked against their data.
- **Reduced motion:** honoured (e2e), including the infinite badge glow, which becomes a static ring.
- **Web interface guidelines:**
  - tabular figures for numbers in tables and tiles
  - `aria-expanded` and `aria-controls` on the table toggle
  - no `transition: all`
  - decorative icons `aria-hidden`
  - links are real (`#progress-title`)
- **Regression:** the full suite passes after every fix.

### Part-specific check

The hexagon at mini, md and lg, in both themes at 375 and 1280: labels don't collide at 375 (e2e measures every label box), mini sizes stay inside 64–96 px, and the comparison legend and dashed polygon read clearly in both themes.

## Known limits and follow-ups

- **Hexagon on phones is about 150 px wide** because the corner labels need side room. That's legible, but Part 17's dashboard card should check it with real content and may choose `lg` with labels below 375 px. Added as a note on 17.2.
- **Recharts adds weight** to pages that show a chart (it is kept out of the root barrel). Part 59 (performance) should measure the chart route bundle. Added as a note on 59.2.
- **`motion` 15.x** is installed in Part 07 with the habit-tick spring (note on 07.2).
