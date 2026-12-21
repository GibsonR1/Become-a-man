# Part 64: Mobile scaffold and native tokens

> **Stage:** F Mobile and later · **Depends on:** 63 · **Checklist:** Part 64 in `docs/CHECKLIST.md`
> **PLAN.md:** Mobile app and widgets (build after the web app works, reusing the same database and shared code); Tech stack (Expo with Expo Router); Brand (design system feels the same on web and app)
> **BUILD_PLAN.md:** §2 mobile row, §3 apps/mobile, §6 tokens

## Goal
Create `apps/mobile`: an Expo SDK 58 app with Expo Router inside the monorepo, sharing `@bam/core` and `@bam/db`, with design tokens rendered natively (dark first), a component starter set, and testing and CI. The web build keeps passing.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 64": the boxes you will tick
4. docs/PLAN.md → "Mobile app and widgets"
5. docs/BUILD_PLAN.md §2 (mobile row), §3 (apps/mobile), §6 (tokens)
6. docs/QUESTIONS.md Q40 (NativeWind decision)
7. Skill: `.claude/skills/react-native-skills`
8. docs/reports/launch.md

## Scope
In scope:
- `create-expo-app` into `apps/mobile`, the Metro monorepo config, the TypeScript strict config
- `packages/ui/src/tokens/native.ts` (generated from tokens.ts)
- either NativeWind v5 or a StyleSheet theme, decided here (check NativeWind v5 stability: if it's stable with Tailwind v4, use it; otherwise use the StyleSheet theme) and recorded
- the core native components (Button, Card, Text, Input, ProgressRing, HabitTick, StreakFlame and HexagonChart through react-native-svg)
- jest-expo and React Native Testing Library
- the CI jobs for typecheck, lint, test and `expo export`

Out of scope: screens beyond a placeholder home (Part 65) and native builds (Part 70).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 64.1 Scaffold
- Use `npx create-expo-app@latest` with the SDK 58 template, then `npx expo install` for every Expo package so the versions match the SDK.
- Configure Metro for pnpm workspaces (watchFolders, nodeModulesPaths) and check `@bam/core` imports work. `@bam/db` gets a React Native-safe entry point: no Node-only imports, and `@supabase/supabase-js` with AsyncStorage or SecureStore session storage.

### 64.2 Native tokens and theme
- Generate `native.ts` from the same tokens.ts (colours for dark and light, spacing, radius and type scale converted to points).
- Fonts: Oswald and Inter through `expo-font`.
- Theme provider with dark default and a system or light option, persisted.

### 64.3 Component starter set
Build the components listed in Scope, with accessibility props (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`), 44 pt minimum targets and reduced motion through `AccessibilityInfo.isReduceMotionEnabled`.

### 64.4 Testing and CI
jest-expo with RNTL for component tests. CI jobs: typecheck, lint, test, and `npx expo export --platform web` plus `--platform ios --dump-sourcemap` as a bundle check. Running native simulators is out of scope for the cloud container; note that device testing happens in Part 70 through EAS and TestFlight, with Gibson's devices.

### 64.5 Expo web preview
`expo start --web` works for screenshots in Check 3, through Playwright at 375 and 768.

## Acceptance criteria
1. `pnpm --filter mobile typecheck`, `lint` and `test` pass, and `expo export` for web and iOS bundles succeeds.
2. `@bam/core` logic (for example `manScore`) runs in the app (a component test renders a computed score).
3. Native tokens are generated from tokens.ts, and a freshness test fails if they are stale.
4. The components meet the 44 pt targets and have accessibility props (tests). HexagonChart has an accessible summary label.
5. The web app build and all web suites still pass.
6. The NativeWind decision is recorded in PROGRESS.md and in QUESTIONS.md Q40.

## Tests to write
- Component (jest-expo): each starter component, including accessibility props, the theme switch and reduced motion.
- Unit: the native token freshness.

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
Write a table in the report with one line for every task (64.1–64.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
This part has no web routes of its own. Instead:
- Run the full e2e suite again (from Part 39 on, including the `@journey` suites) and confirm nothing regressed.
- Do the part-specific experience checks below.
- Regression: the full suite from Check 1 still passes after every fix.

### Part-specific checks
- Check 1 for mobile parts adds the mobile typecheck, lint, test and export to the web checks.
- Check 3: screenshot the Expo web preview at 375 and 768 in dark and light (a widget-free approximation of native).

### Report
Write `docs/reports/part-64-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-64/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 64.1–64.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (64.C1, 64.C2 and 64.C3 ticked).
- [ ] `docs/reports/part-64-report.md` is written (64.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 64: Mobile scaffold and native tokens`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 65: Mobile auth, Today, logging and offline sync** (`docs/prompts/part-65-mobile-auth-today-logging-offline.md`). It depends on: 64. Do not start it until Gibson says "Continue", "Next part" or "Start Part 65".
