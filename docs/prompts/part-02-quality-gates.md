# Part 02: Quality gates, testing and CI

> **Stage:** A Foundation · **Depends on:** 01 · **Checklist:** Part 02 in `docs/CHECKLIST.md`
> **PLAN.md:** Claude Code build prompts (prompt 1: ESLint, Prettier and a GitHub Actions check; "Add tests for core logic")
> **BUILD_PLAN.md:** §10 Testing strategy, §11 Security (secret scan, audit)

## Goal
Install and wire every tool the triple-check protocol needs, so every later part can run `pnpm verify` and get a trustworthy answer:
- Vitest with React Testing Library
- Playwright with axe-core
- the screenshot script
- the code-audit script and knip
- `pnpm verify`
- a GitHub Actions workflow that runs Check 1 on every push

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 02": the boxes you will tick
4. docs/BUILD_PLAN.md §10 (commands and rules), §2 (container note about Chromium at /opt/pw-browsers/chromium), §3 (scripts/ and e2e/ folders)
5. docs/reports/part-01-report.md
6. docs/QUESTIONS.md Q43 (screenshots: key set committed, full set gitignored)

## Scope
In scope:
- Vitest workspace (node and jsdom projects), RTL, jest-dom, user-event
- Playwright config, fixtures, axe helper, route registry
- `scripts/verify.mjs`, `scripts/audit-code.mjs`, `scripts/screenshots.mjs`, knip
- CI workflow with gitleaks and `pnpm audit`
- First real tests for `cn()` and `PILLAR_KEYS`, and a holding-page e2e plus an a11y test

Out of scope:
- Any UI design work
- Supabase tests (`pnpm db:test` arrives in Part 40)
- Mobile test tooling (Part 64)

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 02.1 Set up Vitest
- Install vitest 5.1.x, @vitejs/plugin-react, jsdom, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event and @vitest/coverage-v8, all at matching versions.
- Root `vitest.config.ts` uses `test.projects`:
  - `core` and `db` (node environment)
  - `ui` and `web` (jsdom, with setup file `packages/config/vitest/setup-dom.ts` that imports jest-dom and cleans up after each test)
- Scripts: `pnpm test` (vitest run), `pnpm test:watch` and `pnpm test:coverage`. Coverage thresholds: core 90% lines (enforced). UI is reported only.

### 02.2 Write the first unit and component tests
- `packages/ui/src/lib/cn.test.ts`: merges classes and resolves Tailwind conflicts.
- `packages/core/src/constants/pillars.test.ts`: exactly the six keys in plan order.
- `apps/web/app/page.test.tsx`: the holding page renders its `h1`.

### 02.3 Set up Playwright and axe
- Install @playwright/test 1.66.x and @axe-core/playwright 4.14.x.
- `e2e/playwright.config.ts`:
  - `webServer` runs `pnpm --filter web start` after a build, with `DATA_SOURCE=mock`; port 3100 for e2e
  - `baseURL` from env
  - project `chromium`
  - `launchOptions.executablePath = process.env.PW_CHROMIUM_PATH` when set (this container: `/opt/pw-browsers/chromium`)
  - trace off by default (pass `--trace off`), `retries: 0` locally and 1 in CI. A retry that passes still counts as a failure in our protocol, so CI is configured to fail on flaky tests (`failOnFlakyTests: true`).
- `e2e/utils/axe.ts` exports `expectNoA11yViolations(page, { include?, exclude? })` using AxeBuilder with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. On failure it prints each violation's id, help and target nodes.
- `e2e/utils/theme.ts` exports `setTheme(page, "dark" | "light")`. It sets the theme cookie or localStorage key that Part 03 will define. Write it against a constant exported from `@bam/core` (`THEME_STORAGE_KEY`), so Part 03 only sets the value.
- `e2e/utils/routes.ts` is the **route registry**: `{ path, part, personas?, scenarios?, auth: "public" | "member" | "admin" }[]`. Register `/` for part 01.
- `e2e/tests/smoke/home.spec.ts`, tagged `@part01 @part02`, checks that the holding page loads with no console errors. `e2e/tests/a11y/sweep.spec.ts`, tagged `@a11y`, visits every registry route in dark and light and runs `expectNoA11yViolations`.
- Scripts: `pnpm e2e` (playwright test --trace off) and `pnpm e2e:a11y` (`--grep @a11y`).

### 02.4 Write the screenshot script
`scripts/screenshots.mjs --part NN [--routes a,b] [--personas x] [--scenarios y]`:
- reads the route registry
- for each route and each requested persona and scenario, takes full-page screenshots at widths 375, 768 and 1280 (height 900), in dark and light
- `deviceScaleFactor: 1`
- saves PNGs to `docs/reports/screenshots/part-NN/full/<route-slug>__<persona>__<scenario>__<width>__<theme>.png`
- saves the key set (375 dark and 1280 light) as JPEG at quality 70 to `docs/reports/screenshots/part-NN/key/`
- also records browser console errors to `console.json` in the same folder, and exits non-zero if there are any

Script: `pnpm screenshots`.

### 02.5 Write the code audit script and knip
`scripts/audit-code.mjs` scans `apps/`, `packages/`, `e2e/` and `scripts/` (excluding generated files and node_modules) and fails on:
- `TODO`, `FIXME` or `XXX`
- `lorem ipsum`
- `coming soon` in a `.tsx` file unless that line also has `data-flag=`
- `: any`, `as any` or `<any>`
- `console.log`
- `@ts-ignore` and `@ts-expect-error` without a reason
- `test.only`, `describe.only`, `it.only` and `.skip(`

It prints file:line for each hit.

Then:
- add knip with a config for the workspace
- script `pnpm knip`
- `pnpm audit:code` runs both

### 02.6 Write the verify script
`scripts/verify.mjs` runs, in order and stopping at the first failure:
1. typecheck
2. lint
3. format:check
4. test
5. build
6. e2e (which includes a11y)
7. audit:code

At the end it prints a summary table of each step, its result and its duration. Script: `pnpm verify`.

### 02.7 Add CI
`.github/workflows/ci.yml` runs on every push and pull request:
1. pnpm setup with cache and Node from `.nvmrc`
2. `pnpm install --frozen-lockfile`
3. `pnpm exec playwright install --with-deps chromium`
4. `pnpm verify`
5. upload `playwright-report` and `docs/reports/screenshots/**/full` as artifacts on failure
6. `gitleaks/gitleaks-action`
7. `pnpm audit --prod --audit-level high`

Use pinned action versions.

## Acceptance criteria
1. `pnpm test` runs at least 3 tests across the core, ui and web projects, and all pass.
2. `pnpm e2e` passes the smoke and a11y specs on `/` in this container with `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
3. Adding `test.only` or `console.log` anywhere makes `pnpm audit:code` fail with file:line. Prove it with a throwaway local change, then revert.
4. `pnpm verify` runs all 7 steps in order and prints the summary table.
5. `pnpm screenshots -- --part 02` writes 6 PNGs for `/` (3 widths × 2 themes) to `full/` and 2 JPEGs to `key/`.
6. `docs/reports/screenshots/**/full/` is gitignored; `key/` is not.
7. The CI workflow file passes `actionlint` (run it with `npx` if available, or check its syntax by hand) and uses pinned action versions.
8. Core coverage at or above 90% is enforced. Prove it by temporarily adding an untested exported function to core and watching coverage fail, then revert.

## Tests to write
- Unit: `cn.test.ts` and `pillars.test.ts`.
- Component: `page.test.tsx` for the holding page.
- E2E: `smoke/home.spec.ts`.
- Accessibility: `a11y/sweep.spec.ts`, which is driven by the route registry so every later part's routes get swept automatically.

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
Write a table in the report with one line for every task (02.1–02.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 02` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 1 must run in full from now on. Record the exact pass counts.
- In the report, write down the exact command a fresh session needs in this container: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify`. Also add it to CLAUDE.md's commands section.

### Report
Write `docs/reports/part-02-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-02/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 02.1–02.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (02.C1, 02.C2 and 02.C3 ticked).
- [ ] `docs/reports/part-02-report.md` is written (02.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 02: Quality gates, testing and CI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 03: Design tokens, fonts and theme** (`docs/prompts/part-03-design-tokens-theme.md`). It depends on: 02. Do not start it until Gibson says "Continue", "Next part" or "Start Part 3".
