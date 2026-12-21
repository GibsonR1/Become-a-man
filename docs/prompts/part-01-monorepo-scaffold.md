# Part 01: Monorepo scaffold

> **Stage:** A Foundation · **Depends on:** none · **Checklist:** Part 01 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack and architecture; Claude Code build prompts (Starter CLAUDE.md, prompt 1 "Scaffold")
> **BUILD_PLAN.md:** §2 Tech stack, §3 Repository structure

## Goal
Create the Turborepo monorepo that every later part builds on: pnpm workspaces, a Next.js 16 App Router app in `apps/web`, empty but buildable `packages/ui`, `packages/core`, `packages/db` and `packages/config`, strict TypeScript, ESLint and Prettier. No product features. At the end, `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm build` all pass, and the dev server serves a plain holding page.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 01": the boxes you will tick
4. docs/BUILD_PLAN.md §2 (versions and the TypeScript 6.0 pin), §3 (folder tree and "where code goes" rules)
5. docs/PLAN.md → "Tech stack and architecture" and "Claude Code build prompts"
6. docs/QUESTIONS.md Q41 (TypeScript 6.0.3), Q42 (Node 24 LTS)
7. .claude/skills/README.md (skills available to you)

## Scope
In scope:
- Root workspace files, Turborepo pipeline, the four packages and `apps/web` with a holding page
- Strict TypeScript config bases, ESLint flat config, Prettier
- Root scripts: dev, build, typecheck, lint, format, format:check
- `.env.example` with the variables known so far, `.gitignore`, `.nvmrc`, README

Out of scope:
- Vitest, Playwright, axe, CI, verify, audit and screenshot scripts (Part 02)
- Tailwind theme tokens, fonts, shadcn components (Parts 03 to 07)
- Any product page, Supabase, Stripe or AI code

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 01.1 Create the root workspace
- Check the current versions first: `npm view <pkg> version` for turbo, next, react, typescript (stay on 6.0.x, see Q41), pnpm. Record them in the report.
- `package.json`:
  - `"private": true` and `"packageManager": "pnpm@12.30.1"` (or the newest 12.x)
  - `"engines": { "node": ">=22.13 <27" }`
  - scripts: `dev`, `build`, `typecheck`, `lint`, `format`, `format:check`, each a `turbo run` call except the two format scripts
- `pnpm-workspace.yaml` covering `apps/*` and `packages/*`.
- `turbo.json` with tasks `build` (outputs `.next/**`, `!.next/cache/**`, `dist/**`), `dev` (persistent, no cache), `typecheck`, `lint` and `test` (depends on `^build` only where needed).
- Other root files:
  - `.nvmrc` containing `24`
  - `.npmrc` with `auto-install-peers=true` and `strict-peer-dependencies=false`, and a comment explaining why
  - `.editorconfig`
  - `.gitignore`: node_modules, .next, dist, .turbo, coverage, playwright-report, test-results, `.env*` except `.env.example`, and `docs/reports/screenshots/**/full/`

### 01.2 Create packages/config
Create `packages/config` (package name `@bam/config`) with:
- **tsconfig bases:**
  - `base.json`: strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`, `target: ES2023`, `isolatedModules`, `skipLibCheck`
  - `nextjs.json`
  - `react-library.json`
  - `node-library.json`
- **ESLint flat config** (`eslint/base.js`, `eslint/next.js`, `eslint/react.js`):
  - typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`
  - `@typescript-eslint/no-explicit-any: error`
  - `no-console: error`
  - `eslint-plugin-jsx-a11y` strict for React configs
  - eslint-config-next core-web-vitals for Next
- **Prettier** config (`prettier/index.json`): printWidth 100, singleQuote false, trailingComma all. The Tailwind plugin is added in Part 03.

### 01.3 Create packages/core, packages/db and packages/ui
Each package gets:
- a `package.json` with `"name": "@bam/<pkg>"`, `"type": "module"`, `"exports"` pointing at `./src/index.ts` (source-first internal packages, compiled by Next via `transpilePackages`), `typecheck` and `lint` scripts
- a `tsconfig.json` that extends the right base
- `src/index.ts` with one real export so the package is not empty

The real exports:
- `@bam/core`: `PILLAR_KEYS` (the six pillars from PLAN.md) and the `PillarKey` type
- `@bam/db`: `DATA_SOURCES = ["mock", "supabase"] as const`
- `@bam/ui`: `cn()` in `src/lib/cn.ts`, using clsx + tailwind-merge (install both)

No placeholder exports. Each must be used or tested by Part 02.

### 01.4 Create apps/web (Next.js 16 App Router)
- Scaffold with `create-next-app` (TypeScript, App Router, ESLint off because we use ours, `src/` dir off, Turbopack default), then move it to match docs/BUILD_PLAN.md §3.
- `next.config.ts` sets `transpilePackages: ["@bam/ui", "@bam/core", "@bam/db"]`, `reactStrictMode: true` and `typedRoutes: true` if available in 16.5 (check the docs).
- `app/layout.tsx` sets `<html lang="en">`, metadata title template `"%s · Become-A-Man"` and default title "Become-A-Man".
- `app/page.tsx` is a minimal holding page: an `h1` "Become-A-Man" and one sentence from the mission in PLAN.md. It is semantic and has no styling beyond defaults. Part 09 and Part 10 replace it. It must not contain lorem ipsum or "coming soon".
- Add `app/not-found.tsx` and `app/error.tsx` as minimal, accessible pages.

### 01.5 Wire the root scripts and docs
- `pnpm dev` runs apps/web on port 3000.
- `pnpm typecheck` runs `tsc --noEmit` in every package.
- `.env.example` lists `NEXT_PUBLIC_SITE_URL`, `DATA_SOURCE` (comment: mock or supabase, default mock) and `LAUNCH_MODE` (waitlist or open). Comments only, no values.
- Update `README.md` with what the project is (one line), prerequisites (Node 24, corepack enable), install, dev and the commands table.

## Acceptance criteria
1. `pnpm install` from a clean clone succeeds with no peer-dependency errors.
2. `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm build` all exit 0.
3. `typescript` resolves to 6.0.x in every package (`pnpm why typescript`).
4. `pnpm dev` serves http://localhost:3000 with an `h1` "Become-A-Man" and the title "Become-A-Man".
5. Importing `cn` from `@bam/ui` and `PILLAR_KEYS` from `@bam/core` inside apps/web compiles. Prove it by using `PILLAR_KEYS.length` on the holding page, for example "Six pillars".
6. The folder tree matches docs/BUILD_PLAN.md §3 for everything created in this part.
7. No `.env` file is committed; `.env.example` exists.
8. An `any` type or a `console.log` added anywhere makes `pnpm lint` fail. Prove it with a throwaway local check, then revert.

## Tests to write
- No test runner yet; Part 02 adds Vitest. Instead, record in the report the outputs of `pnpm typecheck`, `pnpm lint` and `pnpm build`, plus the `curl -s localhost:3000` check for the `h1`.

Every test must test real behaviour. Use roles and labels for selectors, typed fakes for external services, and no live network calls in CI.

## Triple-check verification
Run all three checks. If any check fails, fix the cause and run **all three again** from Check 1. Never mark this part done with a failing, skipped or faked check, and never skip, weaken or delete a test to get green.

### Check 1: Automated
Run each command and paste the result summary into the report:
- `pnpm typecheck` (`tsc --noEmit` in every package)
- `pnpm lint` and `pnpm format:check`
- `pnpm build` (production build)
- Unit, component, e2e and axe: **N/A — installed in Part 02**. Record this as N/A in the report; it is not a skip.

### Check 2: Spec audit
Write a table in the report with one line for every task (01.1–01.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 01` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 1 for this part is typecheck, lint, format:check and build only. Unit, e2e and axe are **not applicable** because their tools arrive in Part 02. Write "N/A — installed in Part 02" in the report; that is not a skip.
- Check 3: screenshot the holding page by hand with Playwright at 375 and 1280 (use `/opt/pw-browsers/chromium` in this container) and confirm there are no console errors.

### Report
Write `docs/reports/part-01-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-01/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 01.1–01.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (01.C1, 01.C2 and 01.C3 ticked).
- [ ] `docs/reports/part-01-report.md` is written (01.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 01: Monorepo scaffold`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 02: Quality gates, testing and CI** (`docs/prompts/part-02-quality-gates.md`). It depends on: 01. Do not start it until Gibson says "Continue", "Next part" or "Start Part 2".
