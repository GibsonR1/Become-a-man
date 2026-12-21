# Become-A-Man

A men's training academy: a subscription website with an AI coach, trackers, tools, a library and a community, later a mobile app.

The product plan is in [`docs/PLAN.md`](docs/PLAN.md) and the build plan is in [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md). Work is done part by part; see [`docs/CHECKLIST.md`](docs/CHECKLIST.md) and [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Prerequisites

- Node.js 24 LTS (`.nvmrc`; any version from 22.13 below 27 works)
- pnpm through corepack: run `corepack enable` once, and the `packageManager` field selects pnpm 12

## Install and run

```bash
pnpm install
```

```bash
pnpm dev
```

The web app runs at http://localhost:3000. For environment variables, copy `.env.example` to `apps/web/.env.local` and fill in values. Never commit `.env` files.

## Commands

| Task                                        | Command                             |
| ------------------------------------------- | ----------------------------------- |
| Dev server                                  | `pnpm dev`                          |
| Typecheck (`tsc --noEmit` in every package) | `pnpm typecheck`                    |
| Lint                                        | `pnpm lint`                         |
| Format check / fix                          | `pnpm format:check` / `pnpm format` |
| Production build                            | `pnpm build`                        |

Tests, end-to-end checks, accessibility checks and the `pnpm verify` command arrive in Part 02.

## Layout

| Path              | What it holds                                                       |
| ----------------- | ------------------------------------------------------------------- |
| `apps/web`        | Next.js 16 App Router app (marketing site and the academy)          |
| `packages/core`   | Shared types, schemas and business logic (no React, no I/O)         |
| `packages/db`     | Data access behind repository interfaces (mock and Supabase)        |
| `packages/ui`     | Design system components and tokens                                 |
| `packages/config` | Shared TypeScript, ESLint and Prettier configuration                |
| `docs`            | Plan, build plan, checklist, part prompts, reports and progress log |
