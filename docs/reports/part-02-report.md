# Part 02 report: Quality gates, testing and CI

Date: 2026-12-19 · Stage A Foundation · Result: **done, all three checks pass**

## Summary

Every tool the triple-check needs is installed and wired. From now on, `pnpm verify` gives a trustworthy Check 1 answer.

In this cloud container a fresh session runs Check 1 with:

```bash
PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify
```

(This command is already in CLAUDE.md's commands table.)

### What was built

- **Vitest 5.1.2** (root `vitest.config.ts`, `test.projects`):
  - Projects: `core`, `db` and `scripts` (node), and `ui` and `web` (jsdom with `packages/config/vitest/setup-dom.ts`, which loads jest-dom and cleans up after each test).
  - Uses React Testing Library 16.3.3, user-event 14.6.15, jsdom 31.3.0 and coverage-v8.
  - `pnpm test` runs with coverage. Core coverage of at least 90% lines is enforced; ui and web coverage are reported only.
  - Also `pnpm test:watch` and `pnpm test:coverage` (text and HTML report).
- **Tests (23):**

  | Project | Tests | What they cover |
  | --- | --- | --- |
  | core | 5 | pillar keys, theme constants |
  | db | 1 | data sources |
  | ui | 3 | `cn()` |
  | web | 6 | holding page, not-found and error pages, including the retry button and digest |
  | scripts | 8 | the audit rules |

- **Playwright 1.66.1 + @axe-core/playwright 4.14.1** in a new `e2e/` workspace package (`@bam/e2e`, with its own tsconfig and lint):
  - **Config:**
    - The web server builds through turbo, then runs `next start` on port 3100 with `DATA_SOURCE=mock`.
    - `PW_CHROMIUM_PATH` sets the browser's `executablePath`, and the trace is off.
    - Retries are 0 locally and 1 in CI, with `failOnFlakyTests` in CI. `forbidOnly` is set.
  - **Helpers:**
    - `utils/axe.ts`: `expectNoA11yViolations` with WCAG 2.2 AA tags and a readable report.
    - `utils/theme.ts`: `setTheme`, which uses `THEME_STORAGE_KEY` from `@bam/core` and emulates `prefers-color-scheme`.
    - `utils/console.ts`.
    - `utils/mock-session.ts`: the persona and scenario cookie names from BUILD_PLAN §8.
    - `utils/routes.ts`: the route registry, with `/` registered for part 01.
  - **Specs:**
    - `tests/smoke/home.spec.ts` (`@part01 @part02`): the holding page has no console problems, and an unknown path returns 404 and links home.
    - `tests/a11y/sweep.spec.ts` (`@a11y`): every registry route in dark and light.
    - `tests/a11y/not-found.spec.ts` (`@a11y`).
- **Scripts:**
  - `scripts/run-e2e.mjs`: used by `pnpm e2e` and `pnpm e2e:a11y`.
  - `scripts/screenshots.mjs`: used by `pnpm screenshots -- --part NN`.
  - `scripts/audit-code.mjs` plus `scripts/lib/audit-rules.mjs`: `pnpm audit:code` runs these and then knip.
  - `scripts/verify.mjs`: `pnpm verify`.
- **knip 6.56.2** with `knip.jsonc`.
- **Root tooling is checked too:**
  - A root `tsconfig.json` uses `checkJs` for `scripts/*.mjs` and `vitest.config.ts`.
  - A root `eslint.config.mjs` uses the new `@bam/config/eslint/node`.
  - `pnpm typecheck` and `pnpm lint` cover these files as well as every workspace.
- **CI** (`.github/workflows/ci.yml`):
  - **Verify job:** pnpm (from `packageManager`), then Node from `.nvmrc` with the pnpm cache, a frozen install, Playwright Chromium and `pnpm verify`. It uploads the Playwright report, test results and full screenshots on failure.
  - **Security job:** gitleaks on the full history, then `pnpm audit --prod --audit-level high`.
  - Every action is pinned to a full commit SHA with its version in a comment:

    | Action | Version |
    | --- | --- |
    | actions/checkout | v7.0.1 |
    | pnpm/action-setup | v6.1.1 |
    | actions/setup-node | v7.2.0 |
    | actions/upload-artifact | v7.0.2 |
    | gitleaks/gitleaks-action | v3.0.0 |

  - SHAs were read with `git ls-remote` from the public repos; for annotated tags I used the peeled commit.

### Decisions

1. **Running e2e from the root.** `pnpm e2e` runs Playwright through `scripts/run-e2e.mjs`. pnpm 12 passes the literal `--` to scripts, so `pnpm e2e -- --grep @part17` used to make Playwright ignore the filter and run everything. The wrapper drops a leading `--`, so the form used in every part prompt works. The screenshot script does the same.
2. **The e2e web server never reuses a server already on its port.** During this part a stale `next-server` from an earlier run answered on port 3100 and served an old build. That briefly made the a11y result describe the wrong code. Each run now serves the build it just made.
3. **Fallback for parts with no routes.** When a part owns no routes, `pnpm screenshots -- --part NN` shoots every registered route as a regression set and says so. This is how `--part 02` produces the 6 shots of `/`.
4. **The a11y sweep fails loudly on member and admin routes** until persona support exists (Part 08), instead of skipping them.
5. **The audit rules are in their own unit-tested module.** Their source assembles each pattern from pieces so the audit doesn't flag itself.
6. **`@bam/core` gains `THEMES`, `DEFAULT_THEME` ("dark") and `THEME_STORAGE_KEY` ("bam-theme").** Part 03's theme provider uses the same key.
7. **knip clean-up:**
   - apps/web no longer lists `@bam/db` and `@bam/ui`; they come back when first imported.
   - `prettier` now lives only at the root.
   - `@types/react` was removed from `packages/ui` until it has components.
   - The ESLint configs export named configs only.
   - `react` in `packages/ui` is ignored in `knip.jsonc`, with the reason: it is the library's peer and is read by the ESLint React config.

### Fix to Part 01 (found by the new a11y sweep)

The not-found page's link failed axe colour contrast in dark mode.
- **Cause:** with only `<meta name="color-scheme">`, `html` and `body` had transparent backgrounds. Axe (and any tool without the browser's dark canvas) measured the link `#9e9eff` against white, about 2.4:1. On screen it was about 7:1 against the dark canvas.
- **Fix:** `apps/web/app/globals.css` gives `body` explicit `Canvas` and `CanvasText` system colours with `color-scheme: dark light`. These are not raw hex values. Task 03.2 replaces them with the tokens; that is noted in the checklist and the Part 03 prompt.
- **Result:** Part 01's checks (typecheck, lint, format, build, screenshots) were re-run within this part's final run and pass. Logged in PROGRESS.md.

## Check 1: Automated (final run: clean caches, frozen install)

```
+------------------+--------+---------+
| Step             | Result | Time    |
+------------------+--------+---------+
| typecheck        | PASS   |    3.2s |
| lint             | PASS   |    6.2s |
| format           | PASS   |    0.6s |
| test             | PASS   |    2.1s |
| build            | PASS   |    4.0s |
| e2e (incl. a11y) | PASS   |    4.1s |
| audit:code       | PASS   |    0.8s |
+------------------+--------+---------+
verify: all checks passed
```

- **Typecheck:** 5/5 workspace tasks, plus the root tooling `tsc`.
- **Lint:** 6/6 tasks (including the typecheck dependencies), plus the root tooling ESLint, with 0 warnings.
- **Tests:** 23/23 in 8 files. Coverage: core 100% (threshold 90%); all files 80% lines.
- **Build:** OK.
- **e2e:** 6/6. That includes `pnpm e2e:a11y` at 4/4: `/` and not-found, each in dark and light.
- **Audit:** 46 files scanned with 0 problems, and knip is clean.
- **Also run:** `pnpm peers check` found no issues, `pnpm audit --prod --audit-level high` found no known vulnerabilities, and actionlint 1.7.12 (checksum verified against the release) is clean.
- Database and contract tests are N/A until Stage D.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 02.1 | PASS | `vitest.config.ts` with `test.projects` (core, db, scripts: node; ui, web: jsdom with `packages/config/vitest/setup-dom.ts`); scripts `test`, `test:watch`, `test:coverage`; core lines threshold 90% |
| 02.2 | PASS | `packages/ui/src/lib/cn.test.ts`, `packages/core/src/constants/pillars.test.ts`, `apps/web/app/page.test.tsx` (plus `not-found.test.tsx`, `error.test.tsx`, `theme.test.ts`, `packages/db/src/index.test.ts`) |
| 02.3 | PASS | `e2e/playwright.config.ts`, `e2e/utils/{axe,theme,routes,console,mock-session}.ts`, `e2e/tests/smoke/home.spec.ts`, `e2e/tests/a11y/{sweep,not-found}.spec.ts`; scripts `e2e`, `e2e:a11y`. Webserver port 3100 with `DATA_SOURCE=mock`; `failOnFlakyTests` in CI |
| 02.4 | PASS | `scripts/screenshots.mjs` with flags `--part`, `--routes`, `--personas`, `--scenarios`, `--base-url`; widths 375/768/1280 × dark/light, height 900, `deviceScaleFactor: 1`; key set as JPEG q70; `console.json`; exits 1 on problems |
| 02.5 | PASS | `scripts/audit-code.mjs` + `scripts/lib/audit-rules.mjs` (8 rule tests), `knip.jsonc`; `pnpm knip`; `pnpm audit:code` runs both |
| 02.6 | PASS | `scripts/verify.mjs`: 7 steps in order, stops at the first failure (seen in the first run, which stopped at format with "not run" for the rest), summary table |
| 02.7 | PASS | `.github/workflows/ci.yml`: steps 1–7 as specified, SHA-pinned actions, actionlint clean |
| AC1 | PASS | 23 tests: core 5, db 1, ui 3, web 6, scripts 8 |
| AC2 | PASS | `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm e2e`: 6 passed |
| AC3 | PASS | Throwaway `it.only` in core and `console.log` in apps/web: `audit:code` printed `packages/core/src/throwaway-audit.test.ts:2 only` and `apps/web/app/throwaway-audit.ts:1 console-log`, exit 1. Files reverted, then exit 0 |
| AC4 | PASS | Summary table above; ordering and stop-on-failure seen in the first run |
| AC5 | PASS | `pnpm screenshots -- --part 02`: 6 PNG in `full/`, 2 JPEG in `key/`, `console.json` = `[]` |
| AC6 | PASS | `git check-ignore` matches `full/` (`.gitignore:24`); `key/` is not ignored |
| AC7 | PASS | actionlint 1.7.12: no findings; every `uses:` is a full SHA with a version comment |
| AC8 | PASS | Throwaway untested exported function in core: `ERROR: Coverage for lines (36.36%) does not meet "packages/core/src/**" threshold (90%)`, `pnpm test` exit 1. Reverted, then exit 0 |

**Search:** `pnpm audit:code` scanned apps/, packages/, e2e/ and scripts/ (46 files) with 0 problems. A manual grep of the root files it doesn't scan (`vitest.config.ts`, `eslint.config.mjs`, `knip.jsonc`, `tsconfig.json`, `ci.yml`, `package.json`) found no hits.

**knip:** clean after the clean-ups in decision 7. Nothing unfinished is hidden in code; the follow-ups are in the checklist (03.2, 03.4, 03.6).

## Check 3: Experience audit

This part adds no screens; route `/` was re-checked as a regression set.

- `pnpm screenshots -- --part 02`:
  - Key set: `docs/reports/screenshots/part-02/key/home__guest__default__375__dark.jpg` and `home__guest__default__1280__light.jpg`.
  - The full set of 6 PNGs is in `full/` (gitignored).
  - `console.json` is empty: no console errors, page errors or failed requests.
- I looked at the 375 dark, 768 dark and 1280 light images. The layout is unchanged from Part 01, with explicit system colours, no overflow and no clipped text.
- **Dev server:** `pnpm dev` serves the page with the stylesheet and `h1`; the server was stopped afterwards.
- **Keyboard and states:** unchanged from Part 01. The not-found link and the error retry are covered by the e2e and component tests.
- **web-design-guidelines:** no new UI. The Part 01 findings remain tracked in 03.4 and 03.6.
- **Regression:** the full suite is green in the final run.

## Part-specific checks

- Check 1 ran in full, with the exact pass counts above.
- The fresh-session command `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify` is written here and in CLAUDE.md's commands table.

## Known limits and follow-ups

- **CI not yet run:** it has not run on GitHub; the first push of this commit triggers it. gitleaks-action needs no license for a personal account. If the repo moves to an organisation, a `GITLEAKS_LICENSE` secret is needed (to be noted in Part 61's security review).
- **Persona support in the sweep:** the a11y sweep and the screenshot script set persona and scenario cookies, but member and admin routes need the mock session from Part 08 (task 08.7) before they can be registered.
- **Interim colours and icon:** `globals.css` system colours, `viewport.colorScheme` and the interim icon are replaced in tasks 03.2, 03.4 and 03.6 (all noted in the checklist).
