# Part 01 report: Monorepo scaffold

Date: 2026-12-19 · Stage A Foundation · Result: **done, all three checks pass**

## Summary

This part set up the Turborepo monorepo with pnpm workspaces:
- **`apps/web`:** a Next.js 16.5 App Router app with a semantic holding page, a not-found page and an error page.
- **`packages/core`, `packages/db`, `packages/ui`:** source-first internal packages, each with one real export (`PILLAR_KEYS`, `DATA_SOURCES`, `cn()`).
- **`packages/config`:** the shared strict tsconfig bases, ESLint flat configs (base, react, next) and the Prettier config.
- **Root:** `dev`, `build`, `typecheck`, `lint`, `format` and `format:check` scripts, plus `.env.example`, `.gitignore`, `.nvmrc`, `.npmrc`, `.editorconfig` and the README.

There are no product features.

### Versions (checked with `npm view` on 2026-12-19)

| Package | Version used | Note |
| --- | --- | --- |
| pnpm | 12.30.1 | via `packageManager` + corepack |
| turbo | 2.11.17 | |
| next | 16.5.3 | |
| react / react-dom | 19.3.1 | |
| typescript | 6.0.3 | 7.1.2 is latest; pinned below 6.1 (Q41) |
| eslint | 10.17.0 | see Q52 |
| typescript-eslint | 8.76.0 | |
| @next/eslint-plugin-next | 16.5.3 | |
| eslint-plugin-react / react-hooks / jsx-a11y | 7.37.5 / 7.1.1 / 6.10.2 | |
| prettier | 3.10.3 | |
| clsx / tailwind-merge | 2.1.1 / 3.7.3 | |
| @types/node / @types/react / @types/react-dom | 24.19.5 / 19.3.4 / 19.3.0 | |

Every version is pinned exactly.

### Decisions made in this part

1. **ESLint 10 with the React plugins (new Q52).** `eslint-plugin-react` and `eslint-plugin-jsx-a11y` declare peer support only up to ESLint 9, and ESLint 9 is end-of-life on npm.
   - A probe showed that ESLint 10 works except for React version auto-detection, which calls the removed `context.getFilename()`.
   - Fix: the React version is read from the linted package. The two rules that call removed APIs are turned off. Only those two plugins' peer ranges are widened, with pnpm `overrides` (`:peer`) in `pnpm-workspace.yaml`.
   - `pnpm peers check` now reports no issues.
2. **Next lint rules come from `@next/eslint-plugin-next` directly** (`recommended` + `core-web-vitals`). The prompt named `eslint-config-next`, which wraps the same rules but also installs `eslint-plugin-import`, and that plugin isn't verified on ESLint 10 (Q52). BUILD_PLAN §2 is updated.
3. **Cache Components left off (new Q53).** `create-next-app` 16.5 turns on `cacheComponents` and `partialPrefetching` by default. They are not in the build plan and would change how every later part reads cookies and data. Part 59 revisits them.
4. **Sentence case for headings and buttons (new Q54).** This differs from the Title Case suggestion in the web-design-guidelines skill, and matches the plan's copy.
5. **`apps/web/AGENTS.md` is committed.** Next 16.5's `next dev` writes an agent-rules block there pointing to version-matched docs in `node_modules/next/dist/docs/` (this is the documented `agentRules` option, default on).
   - I read Next's generator source before keeping it.
   - Upgrade nudges are off (`experimental.agentUpgrade: false`), because a version move is a planned change (BUILD_PLAN §2).
   - The file is excluded from Prettier so Next's own rewrites don't cause churn.
   - CLAUDE.md now points to the version-matched docs.
6. **Interim `app/icon.svg`** (a plain "B" monogram). Without it, a fresh browser logs a `/favicon.ico` 404 in the console. Task 03.6 replaces it with the emblem; that is noted in the checklist and the Part 03 prompt.
7. **Holding page colours.** `viewport.colorScheme: "dark light"` lets the browser's default styles follow the visitor's dark or light setting until the tokens arrive in Part 03. Task 03.4 replaces it.
8. **Prettier ignores `docs/`, `.claude/` and `CLAUDE.md`.** These are hand-written planning documents and installed skills, kept exactly as written.
9. **`typecheck` in apps/web runs `next typegen && tsc --noEmit`.** This generates route types (for `typedRoutes`) and `next-env.d.ts`, which is gitignored as Next 16 recommends, so a fresh clone type-checks without a build first.
10. **Telemetry.** Turbo and Next telemetry were turned off in this container only (`turbo telemetry disable`, `next telemetry disable`), because the network blocks those hosts. Nothing in the repo changes.

Assumptions used: Q41 (TypeScript 6.0.3), Q42 (Node 24 in `.nvmrc`, engines `>=22.13 <27`; this container runs Node 22.23.5, which is in range).

## Check 1: Automated (final run, clean `.next` and turbo caches)

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm peers check` | "No peer dependency issues found" |
| `pnpm typecheck` | exit 0, 4/4 tasks (core, db, ui, web) |
| `pnpm lint` | exit 0, 7/7 tasks, `--max-warnings=0` |
| `pnpm format:check` | "All matched files use Prettier code style!" |
| `pnpm build` | exit 0, "Compiled successfully"; routes `/` (static), `/_not-found`, `/icon.svg` |
| Unit, component, e2e and axe | **N/A — installed in Part 02** (not a skip) |

A clean copy of the files to be committed (`git ls-files -co --exclude-standard`) was also installed and checked in a separate folder. Frozen install, peers check, typecheck, lint, format and build all passed there.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 01.1 | PASS | `package.json` (private, `packageManager: pnpm@12.30.1`, engines, scripts), `pnpm-workspace.yaml`, `turbo.json` (build outputs, persistent dev, typecheck, lint, test), `.nvmrc` = 24, `.npmrc` with comment, `.editorconfig`, `.gitignore` (incl. `.env*` except `.env.example`, `docs/reports/screenshots/**/full/`) |
| 01.2 | PASS | `packages/config/tsconfig/{base,nextjs,react-library,node-library}.json` (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, bundler, ES2023, `isolatedModules`, `skipLibCheck`); `eslint/{base,react,next}.js` (strictTypeChecked + stylisticTypeChecked, `no-explicit-any` error, `no-console` error, jsx-a11y strict, Next core-web-vitals rules; see decisions 1–2); `prettier/index.json` (100, double quotes, trailing commas) |
| 01.3 | PASS | `packages/{core,db,ui}` with `@bam/*` names, `type: module`, `exports` → `./src/index.ts`, typecheck/lint scripts, tsconfig extends; exports `PILLAR_KEYS` + `PillarKey`, `DATA_SOURCES`, `cn()` (clsx + tailwind-merge) |
| 01.4 | PASS | Scaffolded with `create-next-app@16.5.3` (TS, App Router, no Tailwind, no ESLint, no src dir) in the scratchpad, reshaped into `apps/web`; `next.config.ts` has `transpilePackages`, `reactStrictMode`, stable `typedRoutes` (checked in Next 16.5 types); `layout.tsx` (`lang="en"`, title template); holding `page.tsx`; `not-found.tsx`; `error.tsx` |
| 01.5 | PASS | `pnpm dev` → `next dev --port 3000`; `pnpm typecheck` → `tsc --noEmit` in every package; `.env.example` with the three variables, comments only; README updated |
| AC1 | PASS | Frozen install from a clean copy, exit 0; `pnpm peers check`: no issues |
| AC2 | PASS | Check 1 table |
| AC3 | PASS | `pnpm why typescript`: "Found 1 version of typescript"; `pnpm -r ls typescript`: 6.0.3 in all five packages |
| AC4 | PASS | `curl -s localhost:3000` → `<title>Become-A-Man</title>`, `<h1 translate="no">Become-A-Man</h1>` |
| AC5 | PASS | The page renders `{PILLAR_KEYS.length} pillars` ("6 pillars"). A throwaway file importing `cn` from `@bam/ui` and `DATA_SOURCES` from `@bam/db` inside apps/web passed `tsc --noEmit`, then was deleted |
| AC6 | PASS | The tree matches BUILD_PLAN §3 for everything created (`eslint.config.mjs` renamed to match; `.prettierrc.json`, `.prettierignore` at root) |
| AC7 | PASS | The only env file in git is `.env.example`; `.env*` is gitignored |
| AC8 | PASS | Throwaway file with `any` and `console.log` in apps/web: `@typescript-eslint/no-explicit-any` and `no-console` errors, eslint exit 1. The same in packages/core. Both files deleted |

**Search** of every changed code and config file for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon", `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only(` and `.skip(`. There are 3 hits, none of them a violation:
- `packages/config/eslint/base.js:31` is the `no-explicit-any` rule itself.
- `README.md:9` reads "any version".
- `apps/web/AGENTS.md:5` reads "any code", in Next's managed text.

**knip:** N/A until Part 02 installs it. Unfinished work is all tracked in `docs/CHECKLIST.md`: 03.4 and 03.6 now carry the Part 01 follow-ups.

## Check 3: Experience audit

Run with `pnpm dev` and Playwright on `/opt/pw-browsers/chromium`, with reduced motion emulated.

| Screen | 375 | 768 | 1280 | Dark | Light | Overflow | Console |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` holding page | ✓ | ✓ | ✓ | ✓ | ✓ | none | none |
| `/does-not-exist` (not-found) | ✓ | ✓ | ✓ | ✓ | ✓ | none | only the document's own correct 404 status (verified: the only 4xx response is the page URL) |
| Error boundary (throwaway route, production build) | ✓ | — | — | ✓ | — | none | — |

- **Key set** (committed): `docs/reports/screenshots/part-01/key/home__375__dark.jpg`, `home__1280__light.jpg`, `not-found__375__dark.jpg`, `not-found__1280__light.jpg`. The full set (13 PNGs, including `error-boundary__375__dark.png`) is in the gitignored `full/` folder.
- **Keyboard:**
  - The holding page has no focusable elements, which is expected: it has no links. In dev, the only tab stop is Next's dev overlay, which is absent in production (checked with `next start`).
  - The not-found link has a visible focus ring.
  - The error page's "Try again" button is the first tab stop, and its message has `role="alert"`.
- **Error state:** a throwaway route that throws, run in a production build, rendered "Something went wrong" with the message and button. The route was then deleted and the app rebuilt.
- **Fresh-browser console:** no errors or 4xx responses after adding the interim icon.
- **Copy:** the mission line is taken from PLAN.md; there is no placeholder text.
- **web-design-guidelines review:**
  - Fixed: the brand name in the `h1` now has `translate="no"`.
  - Moved to Part 03 (task 03.4): `theme-color` meta and `color-scheme` per theme.
  - Recorded as a convention (Q54): sentence case instead of Title Case.
  - Not applicable on a page with no navigation (skip link, hover states, 44 px targets); already planned in Parts 04, 05 and 09.
- **Regression:** Check 1 was re-run after every fix. The final run above covers all three checks with the final code.

## Part-specific checks

- Check 1 ran typecheck, lint, format:check and build only. Unit, e2e and axe are "N/A — installed in Part 02".
- The holding page was screenshotted with Playwright at 375 and 1280, and also at 768, in both schemes, with no console errors.

## Known limits and follow-ups

- **Browser default styling:** the holding page, not-found and error pages use browser defaults (default-size button, no brand fonts or colours). Parts 03 to 05 bring tokens and primitives, and 09.6 replaces the global states.
- **Interim icon:** `app/icon.svg` is interim; task 03.6 replaces it (noted in the checklist).
- **Colour scheme:** `viewport.colorScheme: "dark light"` is replaced in task 03.4 by `color-scheme` per theme plus `viewport.themeColor` (noted in the checklist).
- **Peer overrides:** the ESLint peer `overrides` should be removed once `eslint-plugin-react` and `eslint-plugin-jsx-a11y` declare ESLint 10 support (Q52).
