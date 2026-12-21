# Become-A-Man

A men's training academy: a subscription website with an AI coach, trackers, tools, a library and a
community, then a mobile app with widgets and a high-ticket coaching offer. Owner: Gibson.

Read these instead of guessing. Do not copy them here.
- `docs/PLAN.md`: the product plan (source of truth for what to build)
- `docs/BUILD_PLAN.md`: stack, repo layout, routes, components, design system, data model, testing, security, build order
- `docs/CHECKLIST.md`: every part and task, with checkboxes and the PLAN.md coverage table
- `docs/QUESTIONS.md`: open questions and decisions, with the defaults assumed (Q01 onward)
- `docs/prompts/part-NN-<slug>.md`: one self-contained prompt per part
- `docs/PROGRESS.md`: dated log of what is done and what is next

## Stack (versions and reasons: BUILD_PLAN §2)
Turborepo + pnpm. Node 24 LTS. TypeScript 6.0.x strict (pinned below 6.1 for typescript-eslint, Q41).
- `apps/web`: Next.js 16 App Router, React 19, Tailwind CSS v4, shadcn/ui (Radix), next-themes
- `apps/mobile`: Expo SDK 58, Expo Router (from Part 64)
- `packages/ui`: design tokens and components · `packages/core`: shared types, Zod schemas, business logic
- `packages/db`: repository interfaces, the mock data source and Supabase repositories · `packages/config`: tsconfig, ESLint, Prettier
- Supabase (Postgres, Auth, Storage, RLS, pgvector), Stripe, Anthropic API, Mux, Resend + Kit, PostHog, Sentry, Vercel, EAS
- Root: `content/` (MDX lessons, programs, templates), `supabase/` (migrations, tests), `e2e/`, `scripts/`, `docs/`

## Commands (exist from Part 01/02 on)
| Task | Command |
| --- | --- |
| Dev server | `pnpm dev` (http://localhost:3000) |
| Unit and component tests | `pnpm test` |
| End-to-end | `pnpm e2e` (one part: `pnpm e2e -- --grep @partNN`) |
| Accessibility | `pnpm e2e:a11y` |
| Lint and format | `pnpm lint` · `pnpm format:check` (fix: `pnpm format`) |
| Typecheck | `pnpm typecheck` |
| Build | `pnpm build` |
| Code audit | `pnpm audit:code` · `pnpm knip` |
| Screenshots | `pnpm screenshots -- --part NN` |
| All of Check 1 | `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify` (in this cloud container) |
| Database (Stage D) | `pnpm db:start` · `pnpm db:test` · `pnpm db:types` · `pnpm test:contract` |

## Coding rules
- Follow `docs/PLAN.md`. If the plan looks wrong, say so and propose a change. Never change it silently.
- TypeScript strict, no `any`, no `@ts-ignore`. Shared types and Zod validation live in `packages/core`.
- Data goes through repository interfaces in `packages/db`. `DATA_SOURCE=mock` until a feature is wired in Stage D. Mock data is never used in production.
- Server actions return `ActionResult<T>`. Validate every input with Zod on the server.
- **Secrets only on the server. Never commit `.env` files.** Only `.env.example` (names, no values) is committed.
- Every member-owned table has `user_id` and RLS. Roles come from `app_metadata` only. Write a migration for every schema change.
- Check entitlements with `can(tier, feature)` on the server before any gated feature.
- Never skip, fake, weaken or delete a test to make it pass. No `.only` or `.skip`.
- No silent placeholders. Unfinished work goes into `docs/CHECKLIST.md`, not hidden in code. Feature-flagged stubs are listed in the report.
- Every new route goes into `e2e/utils/routes.ts`.
- Next.js 16.5 APIs differ from older versions: check the version-matched docs in `apps/web/node_modules/next/dist/docs/` before using an API you are unsure of.
- Keep commits small and named by part: `Part NN: <name>`.

## Design rules (spec: BUILD_PLAN §6)
- Dark mode first, light mode supported. Mobile first (375 px first). Breakpoints 375/768/1024/1280/1536.
- Use tokens from `packages/ui` only: no raw hex values or arbitrary colours.
- Every screen has loading, empty and error states. One primary action per screen.
- Accessible by default: semantic HTML, labels, visible focus, AA contrast or better, 44 px touch targets, keyboard support, reduced-motion support, captions on every video. WCAG 2.2 AA.
- Brand voice: strong, honest, brotherly, demanding, hopeful. Never bitter about women, mocking or hype-bro.
- Manipulation content is taught only for recognition and defense. The AI never coaches manipulation, never gives medical dosing, and routes crisis signs to helplines.

## The triple-check rule
No part is done until all three checks pass in one final run (full text in each part prompt):
1. **Automated:** typecheck, lint and format, Vitest and RTL, build, Playwright e2e, axe on every touched page, code audit (`pnpm verify`).
2. **Spec audit:** one line per task and criterion, PASS/FAIL with evidence. Search for TODO, FIXME, placeholders, `any`, `console.log` and unused files.
3. **Experience audit:** screenshots at 375, 768 and 1280 in dark and light. Check layout, overflow, links, keyboard, focus, states, console and copy. Full regression suite.

If any check fails: fix it and re-run all three. Never mark a part done with a failing or skipped check.
Write the report to `docs/reports/part-NN-report.md`.

## The "Continue" routine
When Gibson says "Continue", "Next part" or "Start Part NN":
1. Read this file, then `docs/PROGRESS.md` to find the part (or the one named).
2. Read `docs/prompts/part-NN-<slug>.md` and everything in its "Read first" list.
3. State the plan in a few lines, then build, task by task.
4. Run the triple-check until all three pass.
5. Write the report, tick the part's boxes in `docs/CHECKLIST.md`, add a dated entry to `docs/PROGRESS.md`,
   make one commit `Part NN: <name>`, push, summarise for Gibson, name the next part, and **stop**.

- If a part is too big for one session, split it into NNa and NNb in the checklist and tell Gibson.
- If you find a mistake in an earlier part, fix it, re-run that part's checks and log it in PROGRESS.md.
- Ask Gibson only when something blocks the work. Otherwise use the default in `docs/QUESTIONS.md` and note it.
- Outward-facing steps (production databases, DNS, live payment keys, store submissions) need Gibson's go-ahead at the time.

## Skills
Project skills are in `.claude/skills/` (see its README): supabase, supabase-postgres-best-practices,
react-best-practices, composition-patterns, web-design-guidelines, react-native-skills, deploy-to-vercel.
Also use claude-api (any Anthropic code), ui-ux-pro-max, taste-skill, dataviz, copywriting, security-review.
