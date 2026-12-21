# Become-A-Man: build plan

Planning date: 2026-12-18. Source of truth for *what* the product is: `docs/PLAN.md`. This file says *how* it is built. Open questions and assumed defaults: `docs/QUESTIONS.md` (referenced below as Q01 to Q46). Task list: `docs/CHECKLIST.md`. One prompt per part: `docs/prompts/`.

---

## 1. Product summary

1. Become-A-Man is an online training academy that turns drifting men aged 18 to 35 (up to 45) into disciplined, capable, grounded men.
2. It covers the whole man through six pillars: Mind, Strength, Character, Connection, Mission, Spirit. Each pillar has tracks, and each track has three levels (Foundation, Builder, Master).
3. Every lesson follows five parts: Learn, Understand, Apply (a mission), Track (a habit or metric), Reflect (journal and AI debrief).
4. A Man Profile from onboarding personalizes what is shown first, the AI coach's tone and the suggested missions.
5. The dashboard shows a Man Score (0 to 100, as a hexagon chart), today's missions, habits, streaks and the next lessons.
6. A Claude-powered coach answers questions, writes plans, runs weekly reviews, role-play scenarios and a manipulation detector, with crisis guardrails.
7. Trackers, tools (journal, vision board, life plan, values, routines, calculators, focus timer) and fillable templates turn lessons into action.
8. Ranks, badges, challenges and the Brotherhood (feed, squads, partners) drive the habit loop.
9. The tiers are Free, Core ($19), Pro ($49), and Forge (high-ticket coaching, sold by application). Billing is Stripe on the web and RevenueCat in the app.
10. It ships web first (Next.js on Supabase). An Expo mobile app with home screen widgets follows. Social media feeds the funnel.

---

## 2. Tech stack

Versions were checked against the npm registry and nodejs.org on 2026-12-18. Pin exact versions in `package.json` when installing. Before installing in any part, re-run `npm view <pkg> version` and use the newest version **within the same major**. Moving to a new major is a planned change: note it in `docs/PROGRESS.md` and check the release notes first.

| Layer | Choice | Version | Why |
| --- | --- | --- | --- |
| Runtime | Node.js LTS | 24.x in `.nvmrc` and CI; engines `>=22.13 <27` | Supported by Vercel, EAS and Expo SDK 58 (Q42) |
| Package manager | pnpm (via `packageManager` field + corepack) | 12.30.1 | Fast, strict, first-class Turborepo support |
| Monorepo | Turborepo | 2.11.x | Task graph and caching across apps and packages (plan) |
| Language | TypeScript, strict | **6.0.3** (pinned below 6.1) | typescript-eslint 8.76 and eslint-config-next 16.5 do not yet support TS 7.x (Q41) |
| Web framework | Next.js App Router | 16.5.x | RSC, server actions, route handlers, SEO and the app in one project (plan) |
| UI runtime | React / React DOM | 19.3.x | Required by Next 16 |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`) | 4.3.x | Design tokens as CSS variables via `@theme`; fast (plan) |
| Components | shadcn/ui CLI (Radix primitives via `radix-ui`) | shadcn 4.24.x, radix-ui 1.9.x | Accessible primitives we own as source (plan) |
| Class helpers | class-variance-authority, clsx, tailwind-merge | 0.7.x, 2.1.x, 3.7.x | Variant APIs for components |
| Icons | lucide-react | 1.94.x | One consistent, tree-shakable icon set |
| Theme | next-themes | 0.4.6 | Dark default, light supported, no flash |
| Motion | motion (Framer Motion) | 15.x | Rank-up and tick micro-interactions; respects reduced motion |
| Toasts | sonner | 2.0.x | Accessible toasts (shadcn default) |
| Charts | Recharts for line and bar charts; custom SVG for the Man Score hexagon | 3.11.x | 30-day tracker charts; the hexagon needs custom accessible SVG |
| Drag and drop | @dnd-kit/core + @dnd-kit/sortable | 6.3.x / 10.0.x | Keyboard-accessible card reordering on the dashboard |
| Forms | React Hook Form + @hookform/resolvers | 7.93.x / 7.0.x | Complex client forms (onboarding, workout log) |
| Validation | Zod | 4.6.x | One schema per domain object, shared in `packages/core` |
| Content | MDX via next-mdx-remote (RSC `compileMDX`) + gray-matter + remark-gfm + rehype-slug | 6.0.x / 4.0.3 / 4.0.x / 6.0.x | Lessons, blog, library and legal pages as files at first (plan) |
| Database, auth, storage | Supabase (Postgres 17, Auth, Storage, RLS, Edge Functions, pgvector) | supabase-js 2.120.x, @supabase/ssr 0.12.x, CLI 3.7.x | Plan; the Supabase connector is already available |
| AI | Anthropic TypeScript SDK | @anthropic-ai/sdk 1.23.x | Coach, plans, reviews, simulator, detector (plan). Models in Q23 |
| Embeddings | Supabase built-in `gte-small` (384 dims) in an Edge Function + Postgres full-text search | n/a | Anthropic has no embeddings API; no new vendor (Q22) |
| Payments (web) | Stripe Billing, Checkout, Customer Portal | stripe 23.4.x, @stripe/stripe-js 10.5.x | Plan |
| Payments (app) | RevenueCat | react-native-purchases 12.4.x | One entitlement across the stores and Stripe (plan) |
| Video | Mux | @mux/mux-player-react 3.14.x, @mux/mux-node 15.5.x | Adaptive streaming, signed playback, captions (Q35) |
| Email | Resend + React Email | resend 6.49.x, @react-email/components 1.0.x | Transactional email (plan) |
| Newsletter | Kit (REST API v4 via fetch) | n/a | Lead magnets and weekly letter (Q35) |
| Analytics and flags | PostHog | posthog-js 1.467.x, posthog-node 6.13.x | Funnels, retention, feature flags (plan) |
| Errors | Sentry | @sentry/nextjs 11.28.x, @sentry/react-native 8.40.x | Plan |
| Unit and component tests | Vitest + React Testing Library + jest-dom + user-event + jsdom | 5.1.x, 16.3.x, 8.0.x, 14.6.x, 31.x | Fast tests on the Vite toolchain |
| End-to-end tests | Playwright | @playwright/test 1.66.x | Real-browser flows and screenshots |
| Accessibility tests | @axe-core/playwright | 4.14.x | WCAG 2.2 AA scan on every page |
| Database tests | pgTAP via `supabase test db` | n/a | Proves every RLS policy |
| Lint and format | ESLint 10 flat config + typescript-eslint 8.76 + @next/eslint-plugin-next 16.5 (core-web-vitals rules) + eslint-plugin-react 7.37 + eslint-plugin-react-hooks 7.1 + eslint-plugin-jsx-a11y 6.10 (strict); Prettier 3.10 + prettier-plugin-tailwindcss 0.8 | see left | Plan. ESLint 10 peer handling in Q52 |
| Dead code | knip | 6.56.x | Finds unused files and exports for Check 2 |
| Hosting | Vercel (web, cron), Supabase Cloud (database), EAS Build and Submit (apps) | n/a | Plan |
| Mobile (Stage F) | Expo SDK 58, Expo Router, React Native 0.89 (as pinned by `expo install`), expo-widgets, expo-notifications, TanStack Query 5 + persist client, expo-sqlite | expo 58.1.x | Plan |

**Container note for this environment:** Chromium is preinstalled at `/opt/pw-browsers/chromium`, with Playwright 1.63 system-wide. The project pins @playwright/test 1.66, so `e2e/playwright.config.ts` must read `PW_CHROMIUM_PATH` and pass it as `launchOptions.executablePath` when set. In this container, set `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`. CI runs `pnpm exec playwright install --with-deps chromium` instead. Never run `playwright install` locally in this container.

**Claude API rules (from the claude-api skill; repeat them in AI part prompts):**
- Use the official SDK only.
- Use the model IDs exactly as written in Q23. Never add date suffixes.
- Turn on adaptive thinking.
- Set `output_config.effort` explicitly. Opus 5.5 defaults to `medium`.
- Stream long responses.
- Do not use assistant prefill; it returns a 400 error.
- Do not use forced `tool_choice`; use structured outputs (`output_config.format`) instead.
- Always check `stop_reason` for `refusal`.
- Opt into server-side fallbacks (`fallbacks: "default"` with the `server-side-fallback-2026-07-01` beta) on Opus 5.5.
- Catch typed SDK errors.
- Load the `claude-api` skill before writing AI code.

---

## 3. Repository structure

```
/
├─ CLAUDE.md                     project memory (short)
├─ README.md
├─ package.json                  root scripts (dev, typecheck, lint, test, e2e, build, verify ...)
├─ pnpm-workspace.yaml           apps/*, packages/*
├─ turbo.json
├─ .nvmrc  .npmrc  .editorconfig  .gitignore  .prettierrc.json  .prettierignore
├─ .env.example                  every env var, no values (never commit .env*)
├─ .github/workflows/ci.yml      Check 1 on every push / PR
├─ .claude/skills/               project skills (see .claude/skills/README.md)
├─ scripts/
│  ├─ verify.mjs                 runs Check 1 in order, stops on first failure
│  ├─ audit-code.mjs             Check 2 scan: TODO, FIXME, placeholder text, any, console.log, @ts-ignore, .only, .skip
│  ├─ lib/audit-rules.mjs        the audit rules, unit tested (audit-rules.test.mjs)
│  ├─ run-e2e.mjs                runs Playwright from the root and forwards arguments (`pnpm e2e -- --grep @partNN`)
│  └─ screenshots.mjs            Check 3: screenshots of a part's routes at 375/768/1280 × dark/light
├─ apps/
│  ├─ web/                       Next.js 16 App Router
│  │  ├─ app/
│  │  │  ├─ layout.tsx  globals.css  not-found.tsx  error.tsx  global-error.tsx  loading.tsx
│  │  │  ├─ sitemap.ts  robots.ts  manifest.ts  opengraph-image.tsx  icon.svg
│  │  │  ├─ (marketing)/         public site: layout.tsx (SiteHeader/SiteFooter), page.tsx (Home)
│  │  │  │  ├─ academy/ [pillar]/ [pillar]/[track]/
│  │  │  │  ├─ programs/ [slug]/
│  │  │  │  ├─ pricing/  forge/ forge/apply/ forge/apply/thanks/
│  │  │  │  ├─ man-score/ man-score/quiz/ man-score/results/
│  │  │  │  ├─ blog/ blog/[slug]/  resources/ resources/[slug]/
│  │  │  │  ├─ about/  waitlist/  legal/[slug]/
│  │  │  ├─ (auth)/              login/ signup/ forgot-password/ reset-password/ verify-email/
│  │  │  ├─ auth/callback/route.ts
│  │  │  ├─ onboarding/          [step]/ plan/
│  │  │  ├─ app/                 logged-in academy (AcademyShell)
│  │  │  │  ├─ page.tsx          Dashboard
│  │  │  │  ├─ learn/ library/ coach/ track/ tools/ brotherhood/
│  │  │  │  ├─ profile/ notifications/ settings/ upgrade/ check-in/
│  │  │  ├─ admin/               AdminShell (admin role only)
│  │  │  ├─ styleguide/          design-system showcase (dev + admin only in production)
│  │  │  └─ api/                 coach/ library/ stripe/ webhooks/ cron/ og/ newsletter/ account/ dev/
│  │  ├─ features/               one folder per feature: components/, actions.ts, queries.ts, *.test.tsx
│  │  │  ├─ marketing/ auth/ onboarding/ dashboard/ learn/ programs/ library/ coach/
│  │  │  ├─ track/ tools/ templates/ gamification/ brotherhood/ profile/ settings/
│  │  │  ├─ billing/ notifications/ admin/
│  │  ├─ components/shells/      SiteHeader, SiteFooter, AcademyShell, AdminShell, DevToolbar
│  │  ├─ lib/
│  │  │  ├─ env.ts               typed env (Zod), split into server and public parts
│  │  │  ├─ data-source.ts       getDataSource(): mock | supabase (server-only)
│  │  │  ├─ session.ts           getSession() / requireUser() / requireAdmin()
│  │  │  ├─ actions.ts           ActionResult helpers
│  │  │  ├─ supabase/ stripe/ ai/ analytics/ email/ mux/ rate-limit.ts
│  │  ├─ proxy.ts                session refresh + route protection (Next 16 name for middleware)
│  │  ├─ public/                 fonts are served by next/font; images, emblem.svg
│  │  ├─ next.config.ts  postcss.config.mjs  vitest.config.ts  tsconfig.json  eslint.config.mjs
│  │  └─ vercel.json             cron schedule (Stage D)
│  └─ mobile/                    Stage F: Expo Router app
│     ├─ app/ (tabs)/today.tsx learn/ coach/ track/ profile/  (auth)/  _layout.tsx
│     ├─ components/ lib/ (supabase, offline queue, purchases, notifications) widgets/
│     ├─ app.config.ts  eas.json  tsconfig.json
├─ packages/
│  ├─ config/                    shared tsconfig bases, eslint config, prettier config, vitest presets
│  ├─ ui/                        design system (web)
│  │  └─ src/
│  │     ├─ tokens/              tokens.ts (source of truth), theme.css (generated CSS vars + @theme), native.ts (Stage F)
│  │     ├─ primitives/          Button.tsx, Input.tsx, Dialog.tsx ... + *.test.tsx
│  │     ├─ patterns/            ProgressRing.tsx, HexagonChart.tsx, LessonCard.tsx ...
│  │     ├─ sections/            Hero.tsx, PillarGrid.tsx, PricingTable.tsx, FAQ.tsx ...
│  │     ├─ hooks/               use-reduced-motion.ts, use-media-query.ts
│  │     ├─ lib/cn.ts
│  │     └─ index.ts             explicit exports (no barrel re-export of everything)
│  ├─ core/                      shared logic + types (no React, no I/O)
│  │  └─ src/
│  │     ├─ constants/           pillars.ts, tiers.ts, ranks.ts, site.ts, trackers.ts, templates.ts
│  │     ├─ schemas/             zod schemas per domain: profile.ts, man-profile.ts, habit.ts, tracker.ts ...
│  │     ├─ entitlements/        features.ts, limits.ts, can.ts
│  │     ├─ scoring/             pillar-score.ts, man-score.ts
│  │     ├─ xp/                  rules.ts, rank.ts
│  │     ├─ streaks/  dates/     time-zone-aware day logic
│  │     ├─ flags/               feature registry + wired status
│  │     ├─ ai/                  charter.ts (loads content/charter), prompt builders, crisis rules, crisis-resources.ts, schemas for AI JSON output
│  │     ├─ content/             frontmatter schemas for MDX
│  │     └─ index.ts
│  └─ db/                        data access behind interfaces
│     └─ src/
│        ├─ repositories/        interfaces: ProfileRepo, HabitRepo, TrackerRepo ... + DataSource type
│        ├─ mock/                seed/ (personas, curriculum, entries), store.ts, mock-data-source.ts, scenarios.ts
│        ├─ supabase/            clients.ts, repositories/*.ts (real implementations), mappers.ts
│        └─ types/database.types.ts   generated by `pnpm db:types`
├─ content/
│  ├─ pillars.json
│  ├─ tracks/<track-slug>/track.mdx                   frontmatter: pillar, title, summary, order, freePreview
│  ├─ tracks/<track-slug>/<level>/<NN>-<lesson>.mdx   five-part lesson (Learn/Understand/Apply/Track/Reflect)
│  ├─ programs/<slug>.mdx  library/<type>/<slug>.mdx  blog/<slug>.mdx  resources/<slug>.mdx
│  ├─ legal/<slug>.mdx  templates/<slug>.json  scenarios/<slug>.md  testimonials/  badges.json
│  └─ charter/coach-charter.md  charter/crisis-message.md (human-written)
├─ supabase/
│  ├─ config.toml  seed.sql
│  ├─ migrations/<timestamp>_<name>.sql
│  ├─ tests/<area>.test.sql      pgTAP RLS tests
│  └─ functions/embed/index.ts   gte-small embeddings
├─ e2e/                         workspace package @bam/e2e (own tsconfig and lint)
│  ├─ playwright.config.ts
│  ├─ fixtures/                  persona + scenario cookies, test helpers
│  ├─ utils/                     axe.ts (expectNoA11yViolations), theme.ts (setTheme), console.ts, mock-session.ts (persona and scenario cookies), routes.ts (route registry per part)
│  └─ tests/<area>/*.spec.ts     tagged @partNN and @a11y
└─ docs/
   ├─ PLAN.md  BUILD_PLAN.md  QUESTIONS.md  CHECKLIST.md  PROGRESS.md
   ├─ prompts/part-NN-<slug>.md
   └─ reports/part-NN-report.md  reports/screenshots/part-NN/{key,full}/
```

Rules for where code goes:
- Pure logic and types go in `packages/core`. It has no React, no I/O and no `process.env`.
- Data access goes in `packages/db`. Components never import Supabase directly.
- Reusable UI goes in `packages/ui`. It knows nothing about data or routes.
- Screens and feature compositions go in `apps/web/features/*`.
- Route files in `apps/web/app` stay thin: they load data and render a feature component.

---

## 4. Route map

Tier legend: **P** public (no login), **A** any logged-in member, **F** Free and above, **C** Core and above, **Pr** Pro and above, **Fo** Forge, **Ad** admin, **Mod** moderator or admin. "Teaser" means lower tiers can see the page but its content shows a `LockedOverlay` with an `UpgradePrompt`. Gating is always enforced on the server. The UI only reflects it.

### 4.1 Public site (`app/(marketing)`)

| Route | Purpose | Tier | Main components | Part |
| --- | --- | --- | --- | --- |
| `/` | Home: manifesto hero, six pillars, how it works, member-zero story, testimonials (real only), pricing teaser, join CTA | P | Hero, PillarGrid, HowItWorks, StoryBlock, TestimonialStrip, PricingTeaser, CTASection | 10 |
| `/academy` | Academy overview: pillars and all tracks | P | PageHeader, PillarGrid, TrackPreviewList | 11 |
| `/academy/[pillar]` | Pillar page: topics, why it matters, tracks | P | PillarHero, TrackCard list, CTASection | 11 |
| `/academy/[pillar]/[track]` | Track preview: levels, lesson titles, free Foundation badge | P | TrackHeader, LevelAccordion, LessonCard (preview), CTASection | 11 |
| `/programs` | Programs index | P | ProgramCard grid | 11 |
| `/programs/[slug]` | Program landing page (7-Day Reset, 30-Day Reset, Discipline Bootcamp, Confidence and Approach, Career Launch, Marriage-Ready Man, Redemption Road) | P | ProgramHero, DayOutline, FAQ, CTASection | 11 |
| `/pricing` | Tier comparison, FAQ, guarantee, monthly/yearly toggle | P | PricingTable, BillingToggle, ComparisonTable, FAQ, GuaranteeCallout | 12 |
| `/forge` | Long-form high-ticket sales page | P | LongformSection, Outcome list, ProcessSteps, FAQ, ApplyCTA | 12 |
| `/forge/apply`, `/forge/apply/thanks` | Application form (multi-step) and confirmation | P | Stepper, FormField set, ConfirmationPanel | 12 (UI), 73 (backend) |
| `/man-score` | Man Score quiz landing page (lead magnet) | P | Hero, HexagonChart (sample), CTASection | 14 |
| `/man-score/quiz` | 12-question pillar self-assessment | P | QuizStepper, RatingScale | 14 |
| `/man-score/results` | Score, hexagon, weakest pillar, email capture, join CTA | P | HexagonChart, ScoreSummary, EmailCaptureForm | 14 |
| `/waitlist` | Pre-launch email capture (`LAUNCH_MODE=waitlist`) | P | EmailCaptureForm, Counter | 14 |
| `/blog`, `/blog/[slug]` | Articles from MDX | P | ArticleCard grid, ArticleLayout, Prose | 13 |
| `/resources`, `/resources/[slug]` | Free templates and guides in exchange for an email | P | ResourceCard, EmailCaptureForm | 13 |
| `/about` | Gibson's story, the movement, the code, social links | P | StoryBlock, CodeList, SocialLinks | 13 |
| `/legal/[slug]` | terms, privacy, refunds, community-guidelines, disclaimer (medical and fitness), ai-disclaimer, cookies | P | LegalLayout, Prose, DraftBanner | 13 (shell), 62 (text) |

### 4.2 Auth and onboarding

| Route | Purpose | Tier | Main components | Part |
| --- | --- | --- | --- | --- |
| `/signup` | Email + password, Google, Apple (flagged), birth year + 18+ confirmation, terms consent | P | AuthCard, OAuthButtons, FormField, PasswordStrength | 15, 44 |
| `/login` | Log in | P | AuthCard, OAuthButtons | 15, 44 |
| `/forgot-password`, `/reset-password` | Password recovery | P | AuthCard | 15, 44 |
| `/verify-email` | "Check your inbox" + resend | P | AuthCard | 15, 44 |
| `/auth/callback` | OAuth and email-link code exchange (route handler) | P | none | 44 |
| `/onboarding/[step]` | Man Profile quiz, one question per screen (about 12 steps) | A (not yet onboarded) | OnboardingStepper, ProgressBar, option grids, RatingScale | 16 |
| `/onboarding/plan` | Personal plan reveal: starting Man Score, weakest pillar, first week | A | HexagonChart, PlanPreview, CTA | 16, 53 |

### 4.3 Logged-in academy (`app/app`, AcademyShell)

| Route | Purpose | Tier | Main components | Part |
| --- | --- | --- | --- | --- |
| `/app` | Dashboard: Man Score, Today, habits, briefing, streaks, continue learning, rank; custom layout | F | DashboardGrid, ManScoreCard, TodayCard, HabitsCard, BriefingCard, StreaksCard, ContinueLearningCard, RankCard | 17, 18 |
| `/app/check-in` | Evening check-in (mood, energy, wins, tomorrow's intention) | F | CheckInForm | 18 |
| `/app/learn` | Learn home: active tracks, pillars, programs, progress | F | PillarGrid, TrackCard, ProgressRing | 19 |
| `/app/learn/[pillar]` | Pillar's tracks with progress | F | TrackCard list | 19 |
| `/app/learn/[pillar]/[track]` | Levels and lessons, progress, locks | F (teaser above Foundation for Free) | LevelAccordion, LessonCard, LockedOverlay | 19 |
| `/app/learn/[pillar]/[track]/[lesson]` | Five-part lesson, mark complete, next lesson | F for free Foundation lessons, else C | LessonLayout, VideoPlayer, MissionCard, TrackerPreview, ReflectForm | 20 |
| `/app/learn/programs` | Programs list + enrolled | F (7-Day Reset), C (all) | ProgramCard | 21 |
| `/app/learn/programs/[slug]` | Program detail + enroll | F/C | ProgramHeader, DayList | 21 |
| `/app/learn/programs/[slug]/day/[n]` | Program day: lessons + missions | F/C | DayView, MissionCard | 21 |
| `/app/learn/progress` | My progress across tracks and programs | F | ProgressTable, ProgressRing | 21 |
| `/app/library` | Library index: search, filter by type and pillar | F (some items), C (all) | SearchInput, FilterChips, LibraryCard | 22 |
| `/app/library/[type]/[slug]` | summary, framework, role-model, quote, passage, glossary item | F/C | LibraryItemLayout, Prose | 22 |
| `/app/library/ask` | Ask the Library (AI answers with links) | C | AskForm, AnswerCard with citations | 22, 54 |
| `/app/coach` | Coach home: threads, usage meter, quick prompts | F (10/week) | ThreadList, UsageMeter, PromptChips | 23 |
| `/app/coach/[threadId]` | Chat with streaming, next-action card, crisis screen | F | ChatThread, ChatBubble, Composer, NextActionCard, CrisisPanel, LimitReachedPanel | 23, 52 |
| `/app/coach/simulator`, `/app/coach/simulator/[scenario]` | Scenario role-play + score | Pr | ScenarioCard, ChatThread, ScoreCard | 24, 54 |
| `/app/coach/detector` | Manipulation Detector (paste text, see tactics) | C | DetectorForm, TacticList, HonestResponseCard | 24, 54 |
| `/app/coach/review`, `/app/coach/review/[week]` | Weekly Review: pillar scores, win, weakness, next focus | C | HexagonChart, ReviewSummary, FocusAccept | 25, 53 |
| `/app/coach/briefing` | Today's daily briefing in full | F | BriefingView | 25, 53 |
| `/app/coach/insights` | Journal Insights patterns | Pr | InsightCard list | 25, 53 |
| `/app/coach/plan` | Personal plan (30/60/90 days), re-plan | C (Free: 7-day plan) | PlanTimeline, WeekFocus, ReplanDialog | 25, 53 |
| `/app/track` | Tracker hub: today's logging, streaks, quick add | F | TrackerTile grid | 26 |
| `/app/track/habits` | Habit tracker: list, create, edit, week grid, streaks | F | HabitList, HabitForm, HabitGrid | 26 |
| `/app/track/workouts`, `/app/track/workouts/new`, `/app/track/workouts/[id]` | Workout log, PRs | C | WorkoutList, WorkoutForm (sets/reps/weight), PRBadge | 27 |
| `/app/track/body` | Weight, sleep, steps, water, mood, energy | C | MetricForm, LineChart30 | 27 |
| `/app/track/discipline` | Urges resisted, no-phone hours, cold showers, early wakes | C | CounterRow, LineChart30 | 27 |
| `/app/track/goals`, `/app/track/goals/[id]` | Goals + milestones + percent | C | GoalCard, MilestoneList | 28 |
| `/app/track/money` | Income, savings, side-hustle revenue | C | MoneyForm, BarChart30 | 28 |
| `/app/track/reading` | Books, pages, takeaways | C | BookList, ReadingForm | 28 |
| `/app/track/social` | Conversations, approaches, networking contacts | C | CounterRow, LineChart30 | 28 |
| `/app/track/faith` | Prayer, scripture, service, place of worship | C, shown only if faith is on | CounterRow, LineChart30 | 28 |
| `/app/tools` | Tools hub | F | ToolTile grid | 29 |
| `/app/tools/journal`, `/app/tools/journal/new`, `/app/tools/journal/[id]` | Guided journal (morning, evening, gratitude, confession and redemption, free) | F | JournalList, PromptPicker, JournalEditor, MoodPicker | 29 |
| `/app/tools/focus` | Focus timer with lock-in mode | C | FocusTimer, LockInOverlay | 29 |
| `/app/tools/routines`, `/app/tools/routines/[id]/run` | Routine builder + runner with timers | C | RoutineEditor, RoutineRunner | 29 |
| `/app/tools/vision-board` | Vision Board (images + statements) | C | VisionGrid, VisionItemForm | 30 |
| `/app/tools/life-plan` | 1/5/10-year vision per pillar | C | LifePlanMatrix | 30 |
| `/app/tools/values` | Values Finder + personal code | C | ValueSorter, CodeEditor | 30 |
| `/app/tools/role-models` | Role Model Board | C | RoleModelCard, RoleModelForm | 30 |
| `/app/tools/skills` | Skill Tree: chosen skills, levels, weekly practice missions | C | SkillTree, SkillNode, PracticeLogForm | 30 |
| `/app/tools/calculators/[calc]` | calories-macros, compound-growth, hourly-worth | C | CalculatorForm, ResultPanel | 31 |
| `/app/tools/templates`, `/app/tools/templates/[slug]` | 12 fillable templates + print/PDF | C | TemplateCard, TemplateForm, PrintLayout | 31 |
| `/app/profile` | Rank, XP, badges, stats, Man Profile summary | F | ProfileHeader, RankBadge, BadgeGrid, StatTile | 35 |
| `/app/profile/man-profile` | Edit Man Profile inputs | F | ManProfileForm | 35 |
| `/app/profile/ranks`, `/app/profile/badges` | Rank ladder + XP rules; badge gallery | F | RankLadder, BadgeMedal grid | 32 |
| `/app/brotherhood` | Community feed | F read-only, C post | Feed, PostCard, Composer, ReportDialog | 33, 71 |
| `/app/brotherhood/post/[id]` | Post + comments | F/C | PostCard, CommentList | 33, 71 |
| `/app/brotherhood/challenges`, `/app/brotherhood/challenges/[slug]` | Monthly challenges + leaderboard | C | ChallengeCard, Leaderboard | 34, 72 |
| `/app/brotherhood/squads`, `/app/brotherhood/squads/[id]` | Squads (5 to 8 men) | Pr | SquadCard, SquadFeed | 34, 72 |
| `/app/brotherhood/partner` | Accountability partner | Pr | PartnerCard, MatchPreferences | 34, 72 |
| `/app/brotherhood/events` | Events + monthly live Q&A | Pr (Q&A), others by event | EventCard | 34, 72 |
| `/app/notifications` | Notification centre | A | NotificationList | 39 |
| `/app/settings` | Account (name, email, password, time zone) | A | SettingsNav, FormField | 35 |
| `/app/settings/notifications` | Email and push preferences | A | ToggleList | 35 |
| `/app/settings/privacy` | AI memory (view and delete), data export, delete account, faith visibility, analytics consent | A | MemoryList, DangerZone | 35, 61 |
| `/app/settings/billing` | Current plan, change plan, manage in portal, invoices | A | PlanSummary, InvoiceList | 36, 50 |
| `/app/settings/billing/cancel` | Win-back flow: pause, cheaper plan, cancel | C | CancelFlow | 36, 51 |
| `/app/upgrade` | Plan picker + what you gain (reached from any lock) | A | PricingTable, GainList | 36, 50 |

### 4.4 Admin (`app/admin`, AdminShell; `admin` role, moderation also open to `moderator`)

| Route | Purpose | Tier | Main components | Part |
| --- | --- | --- | --- | --- |
| `/admin` | Overview: members, MRR, active rate, AI spend, funnel | Ad | StatTile grid, LineChart30, FunnelChart | 37, 58 |
| `/admin/members`, `/admin/members/[id]` | Members list, search, detail (tier, activity, no private journal text) | Ad | DataTable, MemberDetail | 37, 58 |
| `/admin/coupons` | Coupons and promotion codes | Ad | DataTable, CouponForm | 37, 58 |
| `/admin/content` and `/admin/content/{tracks,lessons,programs,library}/[id]` | Content manager: list, preview, publish, tier, video (Q17) | Ad | DataTable, ContentEditor, MDXPreview, SyncStatus | 38, 55, 58 |
| `/admin/moderation` | Reports queue: hide, warn, ban | Mod | ReportQueue, ModerationActions | 38, 71 |
| `/admin/forge` | Forge applications pipeline | Ad | KanbanBoard, ApplicationDetail | 38, 73 |
| `/admin/repurpose` | Content repurposing tool | Ad | RepurposeForm, OutputTabs | 75 |

### 4.5 Developer and system routes

| Route | Purpose | Access | Part |
| --- | --- | --- | --- |
| `/styleguide` | Every component in every state | dev; admin only in production | 03 to 07 |
| `/api/dev/reset`, `/api/dev/persona` | Reset mock store, switch persona | only when `DATA_SOURCE=mock` and not production | 08 |
| `/api/coach/chat` | Streaming coach (POST) | A, rate-limited, metered | 52 |
| `/api/coach/simulator`, `/api/coach/detector`, `/api/library/ask` | AI routes | per tier | 54 |
| `/api/stripe/checkout`, `/api/stripe/portal` | Create sessions | A | 50 |
| `/api/webhooks/stripe`, `/api/webhooks/revenuecat`, `/api/webhooks/mux` | Signed webhooks | provider signature | 50, 67, 55 |
| `/api/cron/daily-briefing`, `/api/cron/weekly-review`, `/api/cron/streak-reminders`, `/api/cron/win-back` | Vercel Cron | `CRON_SECRET` | 53, 56 |
| `/api/og/[kind]` | Share images (rank-up, badge, Man Score) 1080×1920 and 1200×630 | P | 32, 59 |
| `/api/newsletter/subscribe` | Lead capture → `leads` + Kit | P, rate-limited | 56 |
| `/api/account/export`, `/api/account/delete` | Privacy rights | A | 61 |

---

## 5. Component inventory

Every component:
- is typed with exported prop types
- is accessible: semantic element, name and role, keyboard support, visible focus
- supports dark and light themes
- respects `prefers-reduced-motion`
- appears on `/styleguide` in every variant and state listed
- has a component test

Shared states used below: **default, hover, focus-visible, active, disabled, loading, error, empty**.

### 5.1 Primitives (`packages/ui/src/primitives`)

| Component | Purpose | Key props | Variants | States |
| --- | --- | --- | --- | --- |
| Button | Primary action | `variant`, `size`, `loading`, `asChild`, `leftIcon`, `rightIcon` | primary (bronze), secondary (steel outline), ghost, destructive, link; sm, md, lg; full-width | default, hover, focus, active, disabled, loading (spinner + `aria-busy`) |
| IconButton | Icon-only action | `label` (required), `icon`, `variant`, `size` | as Button | as Button; tooltip shows label |
| Link (TextLink) | Inline and nav links | `href`, `external` | inline, nav, subtle | default, hover, focus, visited (inline only) |
| Input | Text input | `type`, `invalid`, `prefix`, `suffix` | text, email, password (show/hide), number, search | default, focus, disabled, invalid, readonly |
| Textarea | Multi-line input | `autoGrow`, `maxLength`, `showCount` | default | as Input + character count |
| Select | Choose one (Radix) | `options`, `placeholder` | default | open, closed, disabled, invalid |
| Combobox | Searchable select (role models, skills) | `options`, `multiple`, `onCreate` | single, multi with chips | empty results, loading |
| Checkbox | Boolean | `checked`, `indeterminate` | default | checked, unchecked, indeterminate, disabled, invalid |
| RadioGroup | One of a few | `options`, `orientation` | list, card-style options | selected, disabled |
| Switch | On/off setting | `checked` | default | on, off, disabled |
| Slider | Numeric range (1 to 10 self-rating) | `min`, `max`, `step`, `marks` | default | focus, disabled |
| RatingScale | 1 to 10 buttons as a radiogroup | `value`, `labels` | compact, large | selected |
| FormField | Label + control + hint + error wiring | `label`, `hint`, `error`, `required` | stacked, inline | error shows `aria-describedby` |
| Label | Accessible label | `required` | default | n/a |
| Badge | Small status label | `tone` | neutral, accent, success, warning, danger, steel; solid, soft | n/a |
| Avatar | Member image or initials | `src`, `name`, `size` | xs to xl, with rank ring | loading, fallback initials |
| Tooltip | Supplementary label | `content`, `side` | default | open on hover and focus |
| Skeleton | Loading placeholder | `shape` | text, circle, rect, card | animated (static when reduced motion) |
| Spinner | Inline loading | `size`, `label` | sm, md, lg | n/a |
| Kbd | Keyboard hint | `keys` | default | n/a |
| VisuallyHidden | Screen-reader-only text | `children` | n/a | n/a |
| SkipLink | Skip to main content | `href` | n/a | visible on focus |

### 5.2 Layout, overlay and feedback primitives (`packages/ui/src/primitives`)

| Component | Purpose | Key props | Variants | States |
| --- | --- | --- | --- | --- |
| Card | Surface container | `as`, `interactive`, `padding` | flat, raised, outlined, interactive | hover/focus when interactive, selected |
| Dialog | Modal (Radix) | `title`, `description`, `open`, `onOpenChange` | default, alert (confirm destructive) | open, closed; focus trap; Esc closes |
| Sheet | Side or bottom drawer | `side` | right, left, bottom (mobile) | open, closed |
| DropdownMenu | Menu of actions | `items` | default | open, item disabled |
| Popover | Floating panel | `trigger` | default | open |
| Tabs | Switch views | `items`, `value` | underline, pill | selected, disabled |
| Accordion | Expand/collapse sections | `type` (single/multiple) | default | open, closed |
| Toast (sonner `Toaster` + `toast()`) | Transient feedback | `tone`, `action` | success, error, info, xp (bronze) | auto-dismiss, persistent for errors |
| Alert (Callout) | Inline message | `tone`, `title` | info, success, warning, danger, crisis (special high-contrast) | dismissible |
| ProgressBar | Linear progress | `value`, `max`, `label` | accent, steel, status | indeterminate |
| Separator | Divider | `orientation` | n/a | n/a |
| Table / DataTable | Tabular data (admin, logs) | `columns`, `rows`, `sort`, `pagination` | compact, comfortable | loading, empty, error |
| Pagination | Page through lists | `page`, `pageCount` | default | first/last disabled |
| EmptyState | Nothing yet | `icon`, `title`, `body`, `action` | default, compact | n/a |
| ErrorState | Failed to load | `title`, `body`, `onRetry` | default, compact, full-page | retrying |
| LoadingState | Section loading wrapper | `label`, `skeleton` | n/a | n/a |
| Container / Stack / Grid | Layout helpers | `gap`, `cols`, `as` | n/a | n/a |
| PageHeader | Page title, description, actions, breadcrumb | `title`, `description`, `actions` | default, compact | n/a |

### 5.3 Patterns (`packages/ui/src/patterns`)

| Component | Purpose | Key props | Variants | States |
| --- | --- | --- | --- | --- |
| HexagonChart | Man Score radar of six pillars; accessible SVG with a data table fallback | `scores` (6 × 0–100), `compare?`, `size`, `showLabels` | full, mini (widget/card), comparison (two polygons) | empty (no data yet), animated draw (static when reduced motion) |
| ProgressRing | Circular progress | `value`, `size`, `label`, `tone` | sm, md, lg; accent, steel | 0%, partial, complete (check) |
| StatTile | Number + label + delta | `label`, `value`, `delta`, `icon`, `href` | default, compact | loading, positive, negative, neutral |
| RankBadge | Rank emblem + name | `rank`, `size`, `showName` | 6 ranks × sm/md/lg | current, locked (ladder) |
| XPBar | XP toward next rank | `xp`, `rank` | default, compact | near rank-up highlight |
| StreakFlame | Streak count + flame | `current`, `best`, `atRisk` | sm, md | active, at risk (amber), broken (muted) |
| BadgeMedal | Badge icon + title | `badge`, `earnedAt` | earned, locked, new (glow) | n/a |
| PillarChip | Pillar label with colour mark + icon | `pillar`, `selected`, `onClick` | static, filter (toggle) | selected, disabled |
| LessonCard | Lesson in lists | `lesson`, `progress`, `locked`, `level` | row, card, compact | not started, in progress, complete, locked |
| TrackCard | Track summary | `track`, `progress` | default, compact | free badge, locked |
| ProgramCard | Program summary | `program`, `enrolled`, `day` | default | enrolled, locked |
| MissionCard | A mission with complete/skip | `mission`, `onDone`, `onSkip` | default, compact (Today list) | pending, done (tick animation), skipped, overdue, empty |
| HabitTick | One-tap habit check | `habit`, `done`, `onToggle` | row, grid cell | done, not done, disabled (future day), saving |
| HabitGrid | Week × habits tick grid | `habits`, `logs`, `weekStart` | week, month | empty |
| TrackerRow | Log row for a tracker entry | `entry`, `unit`, `onEdit`, `onDelete` | default | editing, deleting |
| MetricChart (LineChart30 / BarChart30) | 30-day chart + accessible table | `series`, `unit`, `goal` | line, bar | empty, loading, error |
| ChatBubble | Coach or member message | `role`, `content`, `streaming`, `timestamp` | member, coach, system notice | streaming caret, error with retry |
| Composer | Chat input + send | `onSend`, `disabled`, `remaining` | default | sending, disabled (limit) |
| NextActionCard | The coach's "one concrete next action" | `action`, `onAddToToday` | default | added |
| QuoteCard | Quote + attribution | `quote`, `author`, `source` | default, large (Daily Code) | n/a |
| PricingCard | One tier | `tier`, `price`, `interval`, `features`, `highlighted`, `cta` | default, highlighted (Core) | current plan |
| Stepper / QuizStepper | Multi-step flow progress | `steps`, `current` | bar, dots | complete, current, upcoming |
| LockedOverlay | Covers gated content | `requiredTier`, `reason` | inline, full | n/a |
| UpgradePrompt | Explains what the member gains + CTA | `requiredTier`, `feature`, `variant` | card, inline, dialog | n/a |
| UsageMeter | AI messages used of limit | `used`, `limit`, `period` | bar, compact | warning (≥80%), reached |
| VideoPlayer | Lesson video (native in mock; Mux player later) with captions | `src`/`playbackId`, `poster`, `captions`, `title` | default | loading, error, ended |
| TimerDisplay | Focus and routine timers | `seconds`, `running` | large, compact | running, paused, done |
| CalculatorResult | Calculator output panel | `items` | default | empty |
| CrisisPanel | Helpline resources + human-written message | `resources`, `message` | default | n/a (always high-contrast, no motion) |
| ShareCard | Rank-up or badge share preview + download | `kind`, `data` | story (9:16), square | generating |

### 5.4 Page sections (`packages/ui/src/sections`)

| Component | Purpose | Key props | Used on |
| --- | --- | --- | --- |
| Hero | Manifesto headline, subhead, CTA(s), emblem art | `title`, `subtitle`, `primaryCta`, `secondaryCta` | Home, pillar pages, Man Score |
| PillarGrid | Six pillars with icons and topics | `pillars`, `hrefBase` | Home, Academy, Learn |
| HowItWorks | 3 to 4 steps | `steps` | Home |
| StoryBlock | Long text + image | `title`, `body`, `image` | Home, About |
| TestimonialStrip | Real testimonials only (hidden if none) | `items` | Home, Pricing |
| PricingTeaser / PricingTable / ComparisonTable | Pricing displays | `tiers`, `interval` | Home, Pricing, Upgrade |
| BillingToggle | Monthly/yearly switch | `value` | Pricing, Upgrade |
| FAQ | Accordion of questions | `items` | Pricing, Forge, Programs |
| CTASection | Closing call to action | `title`, `cta` | most public pages |
| SiteHeader / SiteFooter | Public navigation (in `apps/web/components/shells`) | `links` | public layout |
| LongformSection | Sales-page text blocks | `eyebrow`, `title`, `body` | Forge |
| EmailCaptureForm | Email + consent + submit | `source`, `ctaLabel` | Waitlist, Resources, Man Score results |
| LegalLayout / Prose | Long-form typography | `children` | Legal, Blog, Library, Lessons |

### 5.5 App shells (`apps/web/components/shells`)

- **AcademyShell.** Desktop (1024 px and up) has a left sidebar with Dashboard, Learn, Library, Coach, Track, Tools, Brotherhood and Profile, plus a top bar with search, notifications and the avatar menu. Mobile (below 1024 px) has a top bar and a **bottom tab bar** with 5 tabs (Today, Learn, Coach, Track, More); "More" opens a Sheet.
- **AdminShell.** Sidebar navigation and a DataTable-first layout.
- **SiteHeader.** On mobile, the menu opens a Sheet.
- **DevToolbar.** Mock mode only: switch persona and scenario, and reset the store.

---

## 6. Design system spec

Source of truth: `packages/ui/src/tokens/tokens.ts`. A build script (`pnpm --filter @bam/ui tokens`) generates `theme.css`, which holds the CSS variables (`--bam-color-*`, `--bam-shadow-*`) for `:root, [data-theme="dark"]` (the default) and `[data-theme="light"]`, plus the Tailwind `@theme inline` mapping (Tailwind's default colours, font sizes, fonts, radii, shadows, easings and breakpoints are cleared, so only tokens exist as utilities). Hand-written CSS uses the `--bam-*` variables, because Tailwind emits its own `--color-*` variables only for classes in use. Server code reads token values from `@bam/ui/tokens`. Components use only semantic tokens, never raw hex values. A lint rule forbids raw hex values in `.tsx` files.

### 6.1 Colour tokens

Contrast ratios are against bg / surface / raised, rounded to 1 decimal (four planning values were corrected in Part 03 after recomputation; `border-input` on dark `surface-raised` is 3.05:1, just above the 3:1 minimum).

| Token | Dark (default) | Contrast (dark) | Light | Contrast (light) | Use |
| --- | --- | --- | --- | --- | --- |
| `bg` | #0E0F11 | n/a | #F6F3EE | n/a | page background |
| `surface` | #1A1C20 | n/a | #FFFFFF | n/a | cards, panels |
| `surface-raised` | #23262B | n/a | #EFEBE4 | n/a | popovers, hovered cards, inputs |
| `text` | #EDE8DF | 15.7 / 14.0 / 12.4 | #16181B | 16.1 / 17.8 / 15.0 | body text |
| `text-muted` | #A39D93 | 7.1 / 6.3 / 5.6 | #55514B | 7.1 / 7.9 / 6.6 | secondary text |
| `text-subtle` | #938D84 | 5.8 / 5.2 / 4.6 | #6E6961 | 4.9 / 5.4 / 4.6 | hints, timestamps |
| `accent` (fill) | #B8863B | 6.0 on bg | #B8863B | n/a | primary button fill, progress, ranks |
| `on-accent` | #0E0F11 | 5.95 on accent | #16181B | 5.5 on accent | text on bronze fills |
| `accent-text` | #D4A257 | 8.3 / 7.4 / 6.6 | #8A6224 | 4.9 / 5.5 / 4.6 | bronze text and links, focus ring |
| `accent-hover` | #C99A4E | 7.5 with on-accent | #C99A4E | 7.0 with on-accent | hover fill (light was #A2772F, which gave on-accent text only 4.4:1; corrected in Part 03) |
| `accent-graphic` | #B8863B | 5.9 / 5.3 / 4.7 | #A2772F | 3.6 / 4.0 / 3.4 | bronze for chart marks, rank emblems and progress fills (3:1 minimum, WCAG 1.4.11); added in Part 06 because the accent fill is only 2.9:1 on the light page |
| `steel` (chart fill) | #6E8BA3 | 5.4 / 4.8 / 4.3 | #4A6378 | 5.7 / 6.3 / 5.3 | charts, secondary graphics |
| `steel-text` | #8FA9BE | 7.8 / 7.0 / 6.2 | #3E5567 | 7.0 / 7.8 / 6.5 | secondary actions text |
| `success` | #6FAF7F | 7.4 / 6.6 / 5.9 | #2F6B3E | 5.8 / 6.4 / 5.4 | streak kept, done |
| `warning` | #D9A441 | 8.5 / 7.6 / 6.7 | #8A5A00 | 5.4 / 5.9 / 5.0 | streak at risk |
| `danger` | #E0756C | 6.3 / 5.6 / 5.0 | #A33A32 | 5.9 / 6.5 / 5.5 | missed, destructive, errors |
| `border` | #33373D | decorative | #D8D2C8 | decorative | card dividers (not the only cue) |
| `border-input` | #6B7079 | 3.9 / 3.4 / 3.0 | #857E73 | 3.6 / 4.0 / 3.4 | form control boundaries (≥3:1, WCAG 1.4.11) |
| `focus-ring` | #D4A257 | 8.3 on bg | #8A6224 | 4.9 on bg | 2 px ring + 2 px offset |
| Pillar marks | mind #8FA9BE, strength #E0756C, character #D4A257, connection #6FAF7F, mission #C9B48A, spirit #B39DDB | ≥4.5 on surface | darker set (#3E5567, #A33A32, #8A6224, #2F6B3E, #6E5C2E, #5E4B8B) | ≥4.5 | chips, chart series; always paired with icon + label |

Rules:
- Colour is never the only signal. Status always has an icon or a text label as well.
- Steel #4A6378 from the plan is used as a fill only in light mode (Q08).
- Text on bronze fills uses `on-accent` (dark text), never white.

### 6.2 Typography

- **Display font:** Oswald (condensed, uppercase headlines, letter-spacing 0.02em). Loaded with `next/font/google`, weights 500 and 600.
- **Body font:** Inter, variable, loaded with `next/font/google`.
- **Numbers:** Inter with `font-variant-numeric: tabular-nums` for scores and timers.
- **Base size:** 16 px. Body line-height 1.6, headings 1.15.
- **Scale (fluid with `clamp`):**

| Token | Mobile (375 px) → Desktop (1280 px) | Font | Weight |
| --- | --- | --- | --- |
| display-2xl | 44 → 72 px | Oswald | 600 |
| display-xl | 36 → 56 px | Oswald | 600 |
| h1 | 30 → 40 px | Oswald | 600 |
| h2 | 24 → 32 px | Oswald | 500 |
| h3 | 20 → 24 px | Inter | 600 |
| h4 | 18 → 20 px | Inter | 600 |
| body-lg | 18 px | Inter | 400 |
| body | 16 px | Inter | 400 |
| body-sm | 14 px | Inter | 400 |
| caption | 12 px (only for non-essential text) | Inter | 500 |
| overline | 12 px uppercase, tracking 0.12em | Inter | 600 |

- Line length is at most 70 characters for prose (`max-w-prose`).
- Text must still work at 200% zoom.

### 6.3 Spacing, radius, shadows, z-index

- **Spacing:** 4 px base: 0, 1 (4), 2 (8), 3 (12), 4 (16), 5 (20), 6 (24), 8 (32), 10 (40), 12 (48), 16 (64), 20 (80), 24 (96).
- **Page gutters:** 16 px (mobile), 24 px (768 px and up), 32 px (1280 px and up).
- **Container max width:** 1200 px for content, 1440 px for the app shell.
- **Card padding:** 16 px (mobile), 24 px (desktop).
- **Section spacing on marketing pages:** 64 px (mobile), 96 px (desktop).
- **Radius:** `sm` 4 px (badges, inputs), `md` 8 px (buttons, cards), `lg` 12 px (dialogs, large cards), `full` (avatars, pills). Corners stay sharp to keep the disciplined feel; nothing goes above 12 px except pills.
- **Shadows:** dark mode uses borders and `surface-raised` instead of shadows (`shadow-none`); popovers get `0 8px 24px rgb(0 0 0 / 0.5)`. Light mode uses `sm` `0 1px 2px rgb(22 24 27 / 0.06)`, `md` `0 4px 12px rgb(22 24 27 / 0.08)` and `lg` `0 12px 32px rgb(22 24 27 / 0.12)`.
- **Z-index:** base 0, sticky 10, header 20, dropdown 30, sheet 40, dialog 50, toast 60.

### 6.4 Motion

- **Durations:** `fast` 120 ms (hover, press), `base` 200 ms (open and close), `slow` 320 ms (page and section), `celebrate` 900 ms (rank-up, badge).
- **Easing:** `standard` cubic-bezier(0.2, 0, 0, 1), `exit` cubic-bezier(0.4, 0, 1, 1), `spring` for the habit tick (motion spring, stiffness 500, damping 30).
- **Micro-interactions from the plan:** a habit tick (scale plus check-draw), a mission done (strike plus fade), an XP toast, a rank-up full-screen celebration, and a badge glow.
- **Reduced motion:** `prefers-reduced-motion: reduce` turns off all transforms and animations except opacity fades of 120 ms or less. Use the `useReducedMotion()` hook from `packages/ui/hooks`. Nothing flashes more than 3 times per second.

### 6.5 Breakpoints (mobile first)

| Name | Min width | Layout behaviour |
| --- | --- | --- |
| base | 0 (designed and tested at 375) | single column, bottom tab bar, sheets from the bottom |
| `md` | 768 | two-column grids, cards side by side |
| `lg` | 1024 | academy sidebar appears, bottom bar hidden |
| `xl` | 1280 | dashboard 3-column grid, marketing 12-column |
| `2xl` | 1536 | max-width containers centred; no new layout |

Tailwind v4 `@theme` sets `--breakpoint-md: 48rem; --breakpoint-lg: 64rem; --breakpoint-xl: 80rem; --breakpoint-2xl: 96rem`. No horizontal scroll at 375 px is an acceptance criterion on every page.

### 6.6 Icons

- **Icon set:** lucide-react only. Stroke 1.75, sizes 16 / 20 / 24.
- **Pillar icons:** Mind `Brain`, Strength `Dumbbell`, Character `Shield`, Connection `Users`, Mission `Target`, Spirit `Sunrise`. Flame is reserved for streaks (decided in Part 03, recorded in `pillarIcon` in tokens.ts).
- Decorative icons get `aria-hidden`. Icon-only buttons require a `label`.

### 6.7 Accessibility rules (WCAG 2.2 AA)

1. Use semantic HTML first: landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, and headings in order.
2. Text contrast is at least 4.5:1 (3:1 for large text). UI component boundaries and focus indicators are at least 3:1.
3. Focus is always visible. Use `:focus-visible` with a 2 px `focus-ring` and a 2 px offset. Focus must never be hidden by sticky headers (2.4.11 Focus Not Obscured).
4. Everything works by keyboard. Dialogs trap focus and return it when closed. Drag and drop always has keyboard and button alternatives (2.5.7 Dragging Movements).
5. Touch and pointer targets are at least 24×24 CSS px (2.5.8); 44×44 is our default for primary controls.
6. Every form control has a label. Errors are announced (`aria-live="polite"`), linked with `aria-describedby`, and say how to fix the problem. Use `autocomplete` attributes, and don't ask for the same information twice (3.3.7 Redundant Entry).
7. Authentication has no cognitive tests. Paste and password managers are allowed (3.3.8 Accessible Authentication).
8. Help (the coach and support links) is in the same place on every page (3.2.6 Consistent Help).
9. Charts have a text summary and a data table alternative. The hexagon has a `<title>` and `<desc>` and an sr-only table.
10. Videos have captions (a WebVTT track) and a transcript link.
11. Respect reduced motion. Nothing auto-plays with sound.
12. Language: `<html lang="en">`. Page titles are unique ("Habits · Become-A-Man").
13. Status messages (toasts, XP gained, saved) use live regions.
14. axe-core must report zero violations at WCAG 2.2 A and AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` tags) on every page, in both themes.

### 6.8 Voice and copy

- The voice is strong, honest, brotherly and demanding, and also hopeful. Never bitter about women, mocking or hype-bro.
- Use short sentences, plain words, second person ("you").
- Empty states tell the member what to do next ("No habits yet. Add the one habit you'll keep this week.").
- Errors say what happened and what to do, and never blame the member.
- Manipulation content is framed only as recognition and defence ("Spotting manipulation").
- Use the `copywriting` and `taste-skill:taste-copywriting` skills for marketing copy.

---

## 7. Data model

Postgres in Supabase. All tables live in `public` unless noted. Primary keys are `uuid default gen_random_uuid()` unless noted. Every table has `created_at timestamptz default now()`, and tables that can change also have `updated_at` (kept current by the `set_updated_at` trigger). Foreign keys to `auth.users(id)` use `on delete cascade`, so deleting an account removes all of that member's data.

### 7.1 Enums

```
tier: free | core | pro | forge
subscription_status: trialing | active | past_due | paused | canceled | incomplete
billing_source: stripe | app_store | play_store | manual
billing_interval: month | year
pillar_key: mind | strength | character | connection | mission | spirit
level_key: foundation | builder | master
content_status: draft | published | archived
faith_choice: christian | muslim | jewish | other | none | prefer_not
coaching_style: drill_sergeant | older_brother | mentor | stoic
career_path: trade | corporate | entrepreneur | military | creative | athlete | student | other
mission_status: pending | done | skipped
mission_source: lesson | program | ai | custom
tracker_type: workout | body | discipline | money | reading | social | faith | skill
journal_kind: morning | evening | gratitude | confession | free | lesson_reflection | check_in
library_type: summary | framework | quote | role_model | passage | glossary
message_role: user | assistant
thread_kind: coach | simulator | detector | library
app_role: member | moderator | admin
report_status: open | actioned | dismissed
application_status: new | reviewing | call_booked | accepted | declined | withdrawn
```

### 7.2 Helper SQL functions (all `stable`; `security definer` ones set `search_path = ''`)

- `is_admin() returns boolean`: reads `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`. It never reads `user_metadata`.
- `is_moderator() returns boolean`: true for the moderator or admin role.
- `current_tier() returns tier` (security definer): the tier from `subscriptions` for `auth.uid()` where the status is in (trialing, active, past_due); otherwise `free`.
- `has_tier(min tier) returns boolean`: compares the enum order free < core < pro < forge.
- `award_xp(user uuid, amount int, reason text, source uuid)` (security definer, executable by `service_role` only): inserts into `xp_events`, updates `profiles.xp`, and returns the new rank.
- `increment_ai_usage(user uuid, tokens_in int, tokens_out int)` (service_role only).
- `check_rate_limit(key text, max int, window_seconds int) returns boolean` (service_role only).
- `match_library(query_embedding vector(384), query_text text, match_count int)` (security definer): hybrid search that only returns items the caller's tier may see.

### 7.3 Standard RLS patterns

RLS is enabled on **every** table. Policy names describe the rule. Every policy uses `(select auth.uid())`, never a bare `auth.uid()`, so Postgres evaluates it once per query instead of once per row.

- **OWN:** for select, insert, update and delete, `to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)`. `user_id` is indexed.
- **PUBLIC-READ:** `for select to anon, authenticated using (status = 'published')`. Writes are allowed only for admins: `using (is_admin()) with check (is_admin())`.
- **SERVER-ONLY:** RLS is on with no policies for `anon` or `authenticated`. Only the service role, which bypasses RLS from server code, can read or write.
- **OWN-READ, SERVER-WRITE:** select uses the OWN rule. Insert, update and delete go through the service role only.
- Views use `with (security_invoker = true)`.
- UPDATE policies always have both `using` and `with check`.

### 7.4 Tables

| Table | Columns (type) | Relations | RLS |
| --- | --- | --- | --- |
| **profiles** | id uuid pk (= auth.users.id), display_name text, avatar_path text, timezone text default 'UTC', birth_year int, age_confirmed_at timestamptz, xp int default 0, rank_key text default 'recruit', referral_code text unique, onboarding_completed_at timestamptz, faith_visible bool default false, analytics_consent bool default false, created_at, updated_at | 1:1 auth.users; created by `on_auth_user_created` trigger | OWN (on `id`); member cannot update `xp`, `rank_key` (column privileges revoked; changed by `award_xp`) |
| **public_profiles** (view, security_invoker) | id, display_name, avatar_path, rank_key | over profiles | readable by authenticated for community features via a dedicated policy `profiles_public_read` limited to these columns through the view |
| **man_profile** | user_id uuid pk fk, age_range text, work_status text, relationship_status text, is_father bool, self_assessment jsonb ({mind..spirit:1–10}), goals jsonb ({body, income, relationship, vision_1y}), faith faith_choice, role_models text[], ideal_partner jsonb ({values[], lifestyle, faith, family_plans}), career_path career_path, skills_to_build text[], coaching_style coaching_style, minutes_per_day int check in (10,20,45,60), updated_at | 1:1 profiles | OWN |
| **pillar_scores** | id, user_id fk, week_start date, pillar pillar_key, score int check 0–100, source text (self/activity/review), unique(user_id, week_start, pillar) | profiles | OWN-READ, SERVER-WRITE |
| **dashboard_layouts** | user_id pk fk, cards jsonb ([{id, visible, pinned, order}]), updated_at | profiles | OWN |
| **notification_preferences** | user_id pk fk, email_streak bool, email_weekly bool, email_product bool, push_missions bool, push_streak bool, push_weekly bool, quiet_start time, quiet_end time | profiles | OWN |
| **notifications** | id, user_id fk, type text, title text, body text, href text, read_at timestamptz, created_at | profiles | OWN select + update(read_at); insert server-only |
| **subscriptions** | id, user_id fk unique, tier tier, status subscription_status, source billing_source, provider_customer_id text, provider_subscription_id text unique, price_id text, interval billing_interval, trial_ends_at, current_period_end, cancel_at_period_end bool, paused_until, updated_at | profiles | OWN-READ, SERVER-WRITE (Stripe and RevenueCat webhooks) |
| **stripe_events** | id text pk (Stripe event id), type text, processed_at timestamptz | none | SERVER-ONLY |
| **ai_usage** | user_id fk, period_start date, messages_used int, tokens_in bigint, tokens_out bigint, pk(user_id, period_start) | profiles | OWN-READ, SERVER-WRITE via `increment_ai_usage` |
| **pillars** | id, key pillar_key unique, slug text unique, title, description, sort int, icon text | none | PUBLIC-READ (no status: all readable) |
| **tracks** | id, pillar_id fk, slug unique, title, summary, sort, free_preview bool, cover_path text, status content_status | pillars | PUBLIC-READ |
| **levels** | id, track_id fk, key level_key, title, sort, tier_required tier, unique(track_id, key) | tracks | PUBLIC-READ |
| **lessons** | id, level_id fk, slug, title, sort, tier_required tier, duration_min int, instructor text, video_playback_id text, captions_path text, content_path text (MDX file), mission_text text, tracker_template jsonb, reflect_prompt text, xp int default 20, status content_status, content_hash text, unique(level_id, slug) | levels | PUBLIC-READ (metadata only; the lesson body is MDX served after a server entitlement check) |
| **programs** | id, slug unique, title, summary, duration_days int, tier_required tier, early_access_until timestamptz null (Pro-only before this date), status content_status, owner_user_id uuid null (AI-generated personal plan), source text (catalog/generated) | profiles (optional) | published catalog: PUBLIC-READ; generated: OWN on owner_user_id |
| **program_days** | id, program_id fk, day_number int, title, focus_pillar pillar_key, lesson_ids uuid[], missions jsonb ([{title, pillar, tracker?}]), unique(program_id, day_number) | programs | inherits program visibility via `exists` subquery |
| **lesson_progress** | user_id fk, lesson_id fk, started_at, completed_at, reflection text, debrief text, pk(user_id, lesson_id) | lessons | OWN |
| **program_enrollments** | id, user_id fk, program_id fk, started_on date, current_day int, status text (active/paused/completed/abandoned), unique(user_id, program_id) | programs | OWN |
| **missions** | id, user_id fk, date date, title, pillar pillar_key, source mission_source, source_id uuid, status mission_status default pending, completed_at, notes; index (user_id, date) | profiles | OWN |
| **habits** | id, user_id fk, name, pillar pillar_key, schedule jsonb ({type: daily/weekly/days, days[], times_per_week}), sort int, archived_at | profiles | OWN |
| **habit_logs** | id, habit_id fk, user_id fk, date date, done bool, unique(habit_id, date) | habits | OWN (with check that habit belongs to user) |
| **tracker_entries** | id, user_id fk, type tracker_type, metric text, value numeric, unit text, date date, data jsonb (e.g. workout sets), notes text; index (user_id, type, date) | profiles | OWN |
| **goals** | id, user_id fk, title, pillar, target_date date, percent int 0–100, status text (active/done/dropped) | profiles | OWN |
| **goal_milestones** | id, goal_id fk, user_id fk, title, sort, done_at | goals | OWN |
| **journal_entries** | id, user_id fk, kind journal_kind, prompt text, body text, mood int 1–5, energy int 1–5, lesson_id uuid null | profiles | OWN (never readable by admins via the API) |
| **vision_items** | id, user_id fk, kind text (image/statement), image_path text (Storage `vision/{user_id}/…`), statement text, pillar, sort | profiles | OWN; Storage bucket policy restricts to the member's own folder |
| **personal_values** | id, user_id fk, value text, rank int, unique(user_id, value) | profiles | OWN |
| **personal_code** | user_id pk fk, body text, updated_at | profiles | OWN |
| **role_models** | id, user_id uuid null (null = curated preset), name, traits text[], lessons text, library_item_id uuid null | library_items | presets: read for authenticated; own: OWN |
| **life_plans** | id, user_id fk, horizon text (1y/5y/10y), pillar pillar_key, vision text, unique(user_id, horizon, pillar) | profiles | OWN |
| **routines** | id, user_id fk, kind text (morning/night/custom), name, steps jsonb ([{title, minutes}]) | profiles | OWN |
| **template_entries** | id, user_id fk, template_slug text, data jsonb, updated_at | profiles | OWN |
| **focus_sessions** | id, user_id fk, started_at, planned_minutes int, actual_minutes int, completed bool, lock_in bool | profiles | OWN |
| **library_items** | id, type library_type, slug, title, summary, body text (markdown), pillars pillar_key[], topics text[], tier_required tier, faith faith_choice null, source text, status content_status, unique(type, slug) | none | PUBLIC-READ metadata for published; body gated by tier through the server (column-level: body selected only via server) |
| **library_embeddings** | id, item_id fk, chunk_index int, content text, embedding vector(384), fts tsvector; HNSW index on embedding, GIN on fts | library_items | SERVER-ONLY (search via `match_library`) |
| **coach_threads** | id, user_id fk, kind thread_kind, title, scenario_slug text, updated_at | profiles | OWN |
| **coach_messages** | id, thread_id fk, user_id fk, role message_role, content text, tokens_in int, tokens_out int, crisis_flag bool default false | coach_threads | OWN select + delete; insert server-only |
| **ai_memory** | id, user_id fk, fact text, source_message_id uuid null | profiles | OWN select + delete; insert/update server-only |
| **weekly_reviews** | id, user_id fk, week_start date, scores jsonb, win text, weakness text, next_focus text, accepted_at, unique(user_id, week_start) | profiles | OWN select + update(accepted_at); insert server-only |
| **daily_briefings** | id, user_id fk, date date, content jsonb ({missions[], lesson_id, quote, streak}), unique(user_id, date) | profiles | OWN-READ, SERVER-WRITE |
| **crisis_events** | id, user_id fk, thread_id uuid, created_at (no message content) | profiles | SERVER-ONLY (admin count only) |
| **badges** | id, slug unique, title, description, icon, rule jsonb, sort | none | PUBLIC-READ |
| **user_badges** | user_id fk, badge_id fk, earned_at, pk(user_id, badge_id) | badges | OWN-READ, SERVER-WRITE |
| **xp_events** | id, user_id fk, amount int, reason text, source_id uuid, created_at | profiles | OWN-READ, SERVER-WRITE via `award_xp` |
| **challenges** | id, slug unique, title, description, metric text, unit text, starts_on date, ends_on date, tier_required tier, status content_status | none | PUBLIC-READ |
| **challenge_entries** | id, challenge_id fk, user_id fk, value numeric, updated_at, unique(challenge_id, user_id) | challenges | insert/update OWN when `has_tier(challenge.tier_required)`; select: participants of the same challenge (leaderboard) |
| **posts** | id, user_id fk, squad_id uuid null, body text check length ≤ 2000, media_path text, hidden_at, deleted_at | profiles, squads | select: authenticated, not hidden/deleted, and (squad_id is null or member of squad); insert: OWN and `has_tier('core')` (squad posts `has_tier('pro')` and member); update/delete: OWN or `is_moderator()` |
| **comments** | id, post_id fk, user_id fk, body text ≤ 1000, hidden_at, deleted_at | posts | select follows post visibility; insert OWN + `has_tier('core')`; update/delete OWN or moderator |
| **reactions** | post_id fk, user_id fk, kind text default 'respect', pk(post_id, user_id) | posts | select follows post; insert/delete OWN + `has_tier('core')` |
| **squads** | id, name, goal text, pillar, capacity int default 8 check 5–8 | none | select: members of the squad or moderators; write: server-only |
| **squad_members** | squad_id fk, user_id fk, role text, joined_at, pk(squad_id, user_id) | squads | select: same-squad members; write: server-only |
| **partnerships** | id, user_a fk, user_b fk, status text, matched_on jsonb, check user_a < user_b | profiles | select: either partner; update(status): either partner; insert server-only |
| **reports** | id, reporter_id fk, target_type text, target_id uuid, reason text, status report_status, resolved_by uuid, resolved_at | profiles | insert OWN (reporter); select/update `is_moderator()` |
| **events** | id, title, description, starts_at, ends_at, url text, tier_required tier, status content_status | none | PUBLIC-READ (join link revealed server-side by tier) |
| **leads** | id, email citext unique, source text (waitlist/man_score/resource:slug/newsletter), quiz_result jsonb, consent bool, kit_synced_at, created_at | none | SERVER-ONLY |
| **forge_applications** | id, user_id uuid null, name, email citext, answers jsonb, status application_status, notes text, created_at, updated_at | profiles (optional) | insert via server action only; select OWN (by user_id) + `is_admin()`; update `is_admin()` |
| **referrals** | id, referrer_id fk, referred_user_id fk unique, status text (pending/qualified/rewarded), rewarded_at | profiles | OWN-READ (as referrer), SERVER-WRITE |
| **admin_audit_log** | id, actor_id uuid, action text, target_type text, target_id text, data jsonb, created_at | none | select `is_admin()`; insert server-only |
| **rate_limits** | key text, window_start timestamptz, count int, pk(key, window_start) | none | SERVER-ONLY |

Storage buckets:
- `avatars`: public read; write to own folder only.
- `vision`: private; own folder only.
- `post-media`: authenticated read; write to own folder only, Core and above.
- `content`: public read; admin write.

Indexes: every `user_id`, plus `(user_id, date)` on missions, habit_logs and tracker_entries. The lesson foreign keys are indexed too. Run Supabase `get_advisors` (security and performance) after every migration part and fix all warnings.

---

## 8. Mock data layer

The goal is that the whole front end runs and is tested on typed mock data, behind the **same interfaces** the real Supabase code will implement later. When Stage D swaps one screen to Supabase, no component changes.

1. **Domain schemas** (`packages/core/src/schemas`). Each object has a Zod schema and an inferred type, for example `HabitSchema` and `type Habit = z.infer<typeof HabitSchema>`, plus input schemas (`CreateHabitInput`). These schemas validate server actions, mock seeds and (later) database rows mapped to domain objects.
2. **Repository interfaces** (`packages/db/src/repositories`). There is one interface per area. Every method is async, takes the current `userId` explicitly where needed, and returns domain types or throws a typed `DataError` (`not_found`, `forbidden`, `conflict`, `invalid`, `unavailable`). For example:
   ```ts
   export interface HabitRepository {
     list(userId: string): Promise<Habit[]>;
     create(userId: string, input: CreateHabitInput): Promise<Habit>;
     update(userId: string, id: string, input: UpdateHabitInput): Promise<Habit>;
     archive(userId: string, id: string): Promise<void>;
     logs(userId: string, range: DateRange): Promise<HabitLog[]>;
     setLog(userId: string, habitId: string, date: IsoDate, done: boolean): Promise<HabitLog>;
   }
   export interface DataSource {
     auth: AuthRepository; profiles: ProfileRepository; manProfile: ManProfileRepository;
     scores: ScoreRepository; dashboard: DashboardRepository; missions: MissionRepository;
     curriculum: CurriculumRepository; progress: ProgressRepository; programs: ProgramRepository;
     habits: HabitRepository; trackers: TrackerRepository; goals: GoalRepository;
     journal: JournalRepository; tools: ToolsRepository; templates: TemplateRepository;
     library: LibraryRepository; coach: CoachRepository; reviews: ReviewRepository;
     gamification: GamificationRepository; community: CommunityRepository;
     billing: BillingRepository; notifications: NotificationRepository;
     leads: LeadRepository; forge: ForgeRepository; admin: AdminRepository;
   }
   ```
3. **Mock implementation** (`packages/db/src/mock`).
   - `createMockDataSource({ store, scenario })` implements `DataSource` on an **in-memory store**, which is a typed object of arrays seeded from `mock/seed/*`.
   - The store is a module-level singleton on the server, so it survives across requests in `next dev` and resets on restart or through `/api/dev/reset`.
   - Seeds are generated with fixed IDs and dates relative to "today", so screenshots are stable. Use a seeded RNG, never `Math.random`.
   - Seeds cover the six pillars, the 3 MVP tracks with Foundation lessons, every other track's metadata, 7 programs, about 40 library items, 6 ranks, about 20 badges, sample challenges and squads, and sample community posts labelled "Sample".
4. **Personas** (cookie `bam_mock_persona`):
   - `new`: signed up, not onboarded.
   - `free`: day 3, short streak.
   - `core`: day 40, rich data.
   - `pro`: day 120, squads and partner.
   - `forge`
   - `admin`
   - `signed-out`: no cookie.

   Each persona has a full, consistent data set.
5. **Scenarios** (cookie `bam_mock_scenario`):
   - `default`
   - `empty`: the persona has no data.
   - `error`: repository calls throw `DataError('unavailable')`.
   - `slow`: adds 1,500 ms latency, so loading states can be seen and screenshotted.
   - `limit`: AI usage is at its limit.
   Playwright fixtures set these cookies, so every screen's loading, empty and error states get tested and screenshotted.
6. **Selection.** `apps/web/lib/data-source.ts` (marked `server-only`) exports `getDataSource()`. It returns the mock source when `DATA_SOURCE=mock`, which is the default for dev and e2e, and the Supabase source when `DATA_SOURCE=supabase`. A production build fails at startup if `DATA_SOURCE=mock` and `VERCEL_ENV=production`.
7. **Mock auth.** `AuthRepository.getSession()` reads the persona cookie in mock mode, and the Supabase session in real mode. `requireUser()`, `requireOnboarded()` and `requireTier(min)` work the same way in both modes.
8. **Mock AI.** `CoachRepository.streamReply()` returns an async iterable of tokens from canned replies, chosen by keyword. It includes a crisis keyword path that returns the crisis flag, so the CrisisPanel can be built and tested. Stage D replaces it with the Anthropic call.
9. **DevToolbar** (mock mode only, never in production builds). It switches persona and scenario and resets the store.
10. **The swap in Stage D.** `packages/db/src/supabase/repositories/*` implement the same interfaces with a Supabase client created per request (`@supabase/ssr`), and map rows to domain types with the core schemas. A shared **contract test suite** (`packages/db/src/contract/*.contract.ts`) runs against the mock source in CI. In Stage D it also runs against the local Supabase stack, which proves both implementations behave the same.

---

## 9. State, forms and validation

- **Server first.** Pages are React Server Components that call `getDataSource()` and pass plain data to client components. Mark files `'use client'` only when they need interaction.
- **Mutations** are server actions in `features/<area>/actions.ts`:
  1. Validate input with the shared Zod schema.
  2. Get the user with `requireUser()`.
  3. Check entitlement with `can()` from `packages/core/entitlements`.
  4. Call the repository.
  5. `revalidatePath`/`revalidateTag`.
  6. Return `ActionResult<T>`, which is `{ ok: true, data } | { ok: false, error: { code, message, fieldErrors? } }`.

  Actions never throw to the client.
- **Forms.**
  - Simple forms use `<form action={…}>` with `useActionState` and `useFormStatus`. They work without JavaScript where possible.
  - Complex multi-field or multi-step forms (onboarding, workout log, templates, Forge application) use React Hook Form with `zodResolver`, using the **same** schema the server action uses.
  - Errors are shown inline through `FormField`, and announced.
- **Optimistic UI** (`useOptimistic`) for the habit tick, mission done or skip, reactions and dashboard reorder. A failure rolls back and shows an error toast.
- **Client state.** Keep it minimal: React state and context for local UI. Zustand only for cross-component, client-only state (focus timer, routine runner, coach streaming buffer, onboarding draft kept in `sessionStorage`). There is no global data cache on the web, because RSC and revalidation handle that. Mobile uses TanStack Query with a persisted cache.
- **URL state.** Filters, search and tabs live in the URL with `searchParams`, so they can be shared and the back button works.
- **Streaming AI.** A route handler returns a `ReadableStream` of server-sent-event chunks. The client reads it with a small `useCoachStream` hook and updates the ChatBubble live (Part 52).
- **Dates.** All "day" logic goes through `packages/core/dates`, using the member's time zone (Q30). Dates are stored as `date`, and times as `timestamptz` in UTC.
- **Entitlements.** `can(tier, feature)` and `limitFor(tier, limit)` live in core. The UI uses them to show locks, and the server uses them to enforce. Both read one matrix built from the Business model table in `docs/PLAN.md`.
- **Feature flags.** `packages/core/src/flags/registry.ts` lists every feature with `{ key, phase, wired: boolean }`. `isEnabled(key, env)` returns true in mock mode. In supabase mode it returns true only if `wired` and the flag is on (PostHog can override from Part 57). The production navigation hides features that are not enabled.

---

## 10. Testing strategy

| Layer | Tool | What it covers | Where | Command |
| --- | --- | --- | --- | --- |
| Type safety | `tsc --noEmit` (TS 6.0, strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | Whole workspace | every package | `pnpm typecheck` |
| Lint | ESLint 10 flat config, typescript-eslint strict-type-checked, next core-web-vitals, jsx-a11y strict, no-explicit-any = error, no-console = error | Code quality, a11y lint | every package | `pnpm lint` |
| Format | Prettier + tailwind plugin | Formatting | repo | `pnpm format:check` (fix: `pnpm format`) |
| Unit | Vitest (node env) | core logic: scoring, XP/ranks, streaks, dates, entitlements, flags, schemas, prompt builders, crisis rules; db: mock repos, mappers, contract suite | `packages/*/src/**/*.test.ts` | `pnpm test` |
| Component | Vitest + RTL + user-event + jest-dom (jsdom) | Every UI component: renders each variant and state, keyboard interaction, ARIA wiring, callbacks | `packages/ui/src/**/*.test.tsx`, `apps/web/features/**/*.test.tsx` | `pnpm test` |
| End-to-end | Playwright (Chromium; Firefox and WebKit added in Part 60) | User flows per part on mock data (Stage C) and on local Supabase (Stage D): navigation, forms, gating, state variants | `e2e/tests/<area>/*.spec.ts`, tagged `@partNN` | `pnpm e2e`, `pnpm e2e -- --grep @part17` |
| Accessibility | @axe-core/playwright (`expectNoA11yViolations(page)` helper, WCAG 2.2 AA tags) | Every route a part touches, dark + light, plus key states (dialog open, error) | `e2e/tests/**` tagged `@a11y` | `pnpm e2e:a11y` |
| Visual / experience | Playwright screenshots | 375/768/1280 × dark/light for each route in the part's route list | `scripts/screenshots.mjs` | `pnpm screenshots -- --part 17` |
| Database | pgTAP (`supabase test db`) | Every RLS policy: own vs other user vs anon vs admin; helper functions; triggers | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Contract | Vitest | Mock and Supabase repositories behave the same | `packages/db/src/contract` | `pnpm test:contract` (Supabase run needs `pnpm db:start`) |
| AI evaluations (opt-in, costs money) | Vitest + live Anthropic API | Crisis detection recall, charter red-team (refuses to coach manipulation, respectful to women, no medical dosing), JSON schema validity | `apps/web/lib/ai/evals` | `pnpm test:ai-live` (never in CI by default) |
| Code audit | `scripts/audit-code.mjs` + knip | TODO/FIXME, placeholder text (lorem, "coming soon" without a flag), `any`, `console.log`, `@ts-ignore`, `test.only`/`.skip`, unused files/exports | repo | `pnpm audit:code` |
| **Check 1 all-in-one** | `scripts/verify.mjs` | typecheck → lint → format:check → test → build → e2e (incl. a11y) → audit:code | repo | `pnpm verify` |

Testing rules:
- Never skip, quarantine or delete a test to get green.
- Never use `.only` or `.skip`; the audit fails on both.
- No live network calls in CI tests. Stripe, Anthropic, Resend, Kit, Mux and PostHog are mocked at the client boundary with typed fakes. The Stripe webhook is tested with `stripe.webhooks.generateTestHeaderString`.
- E2E selectors use roles and labels (`getByRole`, `getByLabel`), not CSS classes.
- Every new route is added to `e2e/utils/routes.ts`, along with the part that owns it. The screenshot and a11y sweeps read this registry.
- Coverage target: 90% for `packages/core`, 80% for `packages/ui`. It is reported but does not block, except that core must stay at or above 90%.

---

## 11. Security and privacy rules

1. **Secrets stay on the server.**
   - Only `NEXT_PUBLIC_*` variables reach the browser: the site URL, the Supabase URL and publishable key, the Stripe publishable key, and the PostHog key.
   - The service role key, Stripe secret, Anthropic key, Resend key, Kit key, Mux secrets, `CRON_SECRET` and webhook secrets are read only in server modules marked `import 'server-only'`.
   - `lib/env.ts` validates every variable with Zod at startup.
   - `.env*` files are gitignored, and only `.env.example` is committed.
   - CI runs a secret scan with `gitleaks` via the GitHub Action.
2. **RLS on every table.** This includes the PUBLIC-READ tables, so writes are blocked. The pgTAP tests prove it. Supabase advisors must show no warnings.
3. **Authorization never trusts the client.**
   - Tier, role and ownership checks run on the server, in actions and route handlers, *and* in RLS.
   - Roles come from `app_metadata` only.
   - The service role client is used only in webhooks, cron jobs and admin server code, never with user-supplied IDs that have not been checked first.
4. **Input validation.**
   - Every server action and route handler parses its input with Zod and rejects unknown keys (`.strict()`).
   - Text lengths are capped (post 2,000, comment 1,000, journal 10,000, coach message 4,000 characters).
   - MDX is compiled only from repo files, never from user input.
   - User content is rendered as text, never as HTML.
5. **Rate limits** (`check_rate_limit`):

   | Action | Limit |
   | --- | --- |
   | AI routes | 20 requests per minute per user (monthly quota comes from `ai_usage`) |
   | Auth forms | 10 per 10 minutes per IP |
   | Lead and email forms | 5 per hour per IP |
   | Posts | 10 per hour |
   | Reports | 20 per day |

6. **Web security headers** (set in `next.config.ts`):
   - a strict Content Security Policy with nonces for scripts. It allows Supabase, Stripe, Mux, PostHog, Sentry and Cal.com origins only.
   - HSTS
   - `X-Content-Type-Options`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy`
   - `frame-ancestors 'none'`
7. **Webhooks.** Verify signatures for Stripe, RevenueCat and Mux. Make handlers idempotent: the `stripe_events` table records each event ID so it is processed once. Return 2xx only after the event is safely processed.
8. **AI guardrails** (from the plan):
   - **Coach charter.** `content/charter/coach-charter.md` is loaded into every system prompt. It sets the values: honest, respectful to women, no hate, no shaming, respectful of every faith.
   - **Crisis detection** has two layers before any coaching reply:
     1. A deterministic keyword and phrase screen (`packages/core/ai/crisis-rules.ts`).
     2. A `claude-haiku-5-5` classifier using structured output (`{risk: none|elevated|acute}`).
     If either flags risk, the coach does **not** reply. The member sees `CrisisPanel` with the human-written message and helplines (Q25). The app records a `crisis_events` row without the message content.
   - **Scope limits.** No medical, legal or financial advice beyond general education. Testosterone and supplement topics always say to see a doctor, and there is no dosing.
   - **Manipulation.** The AI refuses to coach manipulating others. The Detector is defensive only.
   - **Limits.** Per-tier quotas (Q24), a `max_tokens` cap per route and the rate limits above.
   - **Memory.** Members can see and delete every `ai_memory` fact (Settings → Privacy). Deleting a thread deletes its messages.
   - **Refusals.** Handle `stop_reason: "refusal"` with a calm fallback message.
   - **Prompt injection.** Library and journal text are put in the prompt as quoted data, not as instructions.
9. **Privacy.**
   - Faith, relationship, health and journal data are sensitive.
   - Admin screens never show journal text, coach messages or AI memory.
   - Export (JSON of all the member's rows) and delete account (cascade, plus cancelling Stripe) are available from Settings.
   - Analytics only run after consent. PostHog has autocapture of input fields turned off, and session recording masks all inputs.
   - Sentry scrubs request bodies.
10. **Age.** 18+ confirmation at sign-up, with the birth year stored (Q11).
11. **Dependencies.** Run `pnpm audit --prod` in CI (high severity fails the build). Renovate or Dependabot is set up in Part 61.

---

## 12. Build order

There are 75 parts in 6 stages. Each part is one focused session (1 to 4 hours) and leaves the app working. A part can start only when its dependencies are done. The order below is the order to run them. The full task list is in `docs/CHECKLIST.md`, and each part has a prompt file in `docs/prompts/`.

| Part | Name | Stage | Depends on | Plan section |
| --- | --- | --- | --- | --- |
| 01 | Monorepo scaffold | A Foundation | none | Tech stack |
| 02 | Quality gates, testing and CI | A | 01 | Claude Code build prompts |
| 03 | Design tokens, fonts and theme | B Design system | 02 | Brand and design direction |
| 04 | Form and basic primitives | B | 03 | Brand (design system) |
| 05 | Layout, overlay and feedback primitives | B | 04 | Brand (design system) |
| 06 | Progress and gamification patterns | B | 05 | Core features (dashboard), Engagement |
| 07 | Content and interaction patterns | B | 06 | Core features, Curriculum |
| 08 | Domain types and mock data layer | C Front end | 02 | Data model, Personalization |
| 09 | App shells and navigation | C | 07, 08 | Site map |
| 10 | Marketing: Home | C | 09 | Site map → Public site |
| 11 | Marketing: Academy and Programs | C | 10 | Curriculum, Site map |
| 12 | Marketing: Pricing and Forge | C | 10 | Business model |
| 13 | Marketing: About, Blog, Resources, Legal shell | C | 10 | Site map, Safety and legal |
| 14 | Man Score quiz and waitlist | C | 10 | Growth loops, Phased roadmap |
| 15 | Auth screens (mock) | C | 09 | Key flows (Sign-up) |
| 16 | Onboarding: Man Profile quiz and plan reveal | C | 15 | Personalization (Man Profile) |
| 17 | Dashboard core cards | C | 16 | Core features (dashboard) |
| 18 | Dashboard custom layout and evening check-in | C | 17 | Core features (dashboard), Key flows (Daily loop) |
| 19 | Learn: pillars and tracks | C | 09 | Curriculum architecture |
| 20 | Lesson page (five parts) | C | 19 | Curriculum (five-part lesson) |
| 21 | Programs in the academy and My progress | C | 20 | Curriculum (Programs) |
| 22 | Knowledge Library and Ask the Library UI | C | 19 | Curriculum (Knowledge Library), AI features 5 |
| 23 | Coach chat UI | C | 17 | AI features 1, Guardrails |
| 24 | Scenario Simulator and Manipulation Detector UI | C | 23 | AI features 6, 7 |
| 25 | Briefing, Weekly Review, Insights and Plan UI | C | 23 | AI features 2, 3, 4, 8 |
| 26 | Trackers: hub, habits and charts | C | 17 | Trackers and tracksheets |
| 27 | Trackers: workouts, body and discipline | C | 26 | Trackers |
| 28 | Trackers: goals, money, reading, social and faith | C | 26 | Trackers |
| 29 | Tools: journal, focus timer and routines | C | 17 | Tools |
| 30 | Tools: vision board, life plan, values and role models | C | 29 | Tools |
| 31 | Tools: calculators and templates | C | 29 | Tools, Templates |
| 32 | Ranks, badges and share cards | C | 17 | Engagement and gamification |
| 33 | Brotherhood: feed | C | 32 | Engagement (Brotherhood) |
| 34 | Brotherhood: challenges, squads, partners and events | C | 33 | Engagement (Brotherhood, Challenges) |
| 35 | Profile and settings | C | 32 | Site map (Profile, Settings) |
| 36 | Billing UI, upgrade and tier gating | C | 35 | Business model, Key flows (Upgrade, Win-back) |
| 37 | Admin: overview, members and coupons | C | 09 | Site map (Admin) |
| 38 | Admin: content manager, moderation and Forge pipeline | C | 37 | Site map (Admin) |
| 39 | Notifications centre and Stage C review | C | 10–38 | Engagement (Notifications), Key flows |
| 40 | Supabase setup | D Backend | 39 | Tech stack and architecture |
| 41 | Schema: members, billing and AI | D | 40 | Data model |
| 42 | Schema: content, progress, tracking, tools, library, gamification | D | 41 | Data model |
| 43 | Schema: community, growth and operations | D | 42 | Data model |
| 44 | Real authentication | D | 41 | Key flows (Sign-up), Tech stack |
| 45 | Content pipeline (MDX to database) | D | 42 | Tech stack (Content), Curriculum |
| 46 | Wire profile, onboarding, dashboard and missions | D | 44, 45 | Personalization, Core features |
| 47 | Wire habits, trackers and goals | D | 46 | Trackers |
| 48 | Wire learning, programs, XP, badges and notifications | D | 46 | Curriculum, Engagement |
| 49 | Wire tools, journal and templates | D | 46 | Tools, Templates |
| 50 | Stripe subscriptions | D | 44 | Business model (Payments) |
| 51 | Live entitlements, gating and win-back | D | 50, 48 | Business model, Key flows |
| 52 | AI coach (Anthropic) with guardrails | D | 51 | AI features 1, Guardrails |
| 53 | AI plans, daily briefings, weekly reviews, insights | D | 52 | AI features 2, 3, 4, 8 |
| 54 | Ask the Library, Simulator and Detector (live) | D | 52, 45 | AI features 5, 6, 7 |
| 55 | Video with Mux | D | 45 | Tech stack (Video), Academy video production |
| 56 | Email and newsletter | D | 44 | Tech stack (Email), Growth loops |
| 57 | Analytics, feature flags and error tracking | D | 44 | Tech stack (Analytics, Errors) |
| 58 | Admin wiring | D | 50, 55, 57 | Site map (Admin) |
| 59 | Performance and SEO | E Launch | 58 | Site map, Brand (mobile first) |
| 60 | Accessibility audit | E | 59 | Brand (Accessible) |
| 61 | Security and privacy review | E | 60 | Safety, legal and risks |
| 62 | Legal pages and compliance | E | 61 | Safety, legal and risks |
| 63 | Production deploy and launch | E | 62 | Tech stack (Hosting), Phased roadmap |
| 64 | Mobile scaffold and native tokens | F Mobile and later | 63 | Mobile app and widgets |
| 65 | Mobile auth, Today, logging and offline sync | F | 64 | Mobile app (first release) |
| 66 | Mobile learn, coach, journal and profile | F | 65 | Mobile app (first release) |
| 67 | Mobile push and RevenueCat purchases | F | 66 | Mobile app, Business model (Payments) |
| 68 | Home and lock screen widgets | F | 67 | Mobile app (widgets) |
| 69 | Health app sync | F | 65 | Mobile app (Later) |
| 70 | Mobile release (EAS, TestFlight, stores) | F | 68, 69 | Mobile app (Release path) |
| 71 | Community backend: feed and moderation | F | 63 | Engagement (Brotherhood), Safety |
| 72 | Community backend: challenges, squads, partners, events | F | 71 | Engagement |
| 73 | Forge high-ticket backend | F | 63 | Business model (High-ticket) |
| 74 | Growth: referrals, share images, member wins | F | 63 | Growth loops |
| 75 | Content repurposing admin tool | F | 58, 53 | Content production (One idea, many pieces) |

Phase gates from `docs/PLAN.md` mapped to parts:
- **Phase 0:** Gibson's own tasks (name, handles, posting, scripts) and the waitlist at Part 14.
- **Phase 1 Web MVP:** Parts 01 to 51 with AI features flagged off, then 59 to 63. See the fast path in Q18.
- **Phase 2 AI and personalization:** Parts 52 to 58.
- **Phase 3 Mobile and Brotherhood:** Parts 64 to 72.
- **Phase 4 Scale and high ticket:** Parts 73 to 75, plus the Deferred list.

---

## 13. Risks and how the build handles them

| Risk | How the build handles it |
| --- | --- |
| Scope creep and burnout (plan risk) | 75 small parts. Each leaves a working app. The Deferred list is explicit. Q18 has a fast path to a Phase 1 launch. Never add features outside the current part. |
| Mock UIs leak into production | Every feature has `wired` status in the flag registry. Production hides unwired features. The startup guard blocks `DATA_SOURCE=mock` in production. |
| Mock and real data behave differently | Shared repository interfaces plus a contract test suite run against both implementations. |
| RLS mistakes expose sensitive data (faith, health, journal) | Standard RLS patterns. Every table has pgTAP tests for own, other, anon and admin. Supabase advisors run after every migration. Part 61 is a dedicated review. |
| Tooling version drift (TS 7, ESLint, Next) | Exact pins. TypeScript is pinned to 6.0.x until typescript-eslint supports 7. Major upgrades are planned changes noted in PROGRESS. |
| AI cost overrun (plan risk) | Per-tier quotas in `ai_usage`, rate limits and `max_tokens` caps. Haiku for simple tasks, prompt caching of the charter and profile prefix, the Batch API for weekly reviews, and an AI spend tile in admin. |
| AI harmful output or crisis mishandled | Two-layer crisis screen before any reply, a human-written crisis message, charter-led system prompt, refusal handling, opt-in red-team evals (`pnpm test:ai-live`) required before Part 52 is marked done. |
| Brand drift into misogyny or hate | Charter, community guidelines, moderation queue, a voice guide in §6.8, and copy reviewed in Check 2 of every marketing part. |
| Fake social proof | Testimonials render only from real, consented content (Q26). |
| Accessibility regressions | axe on every route in both themes in CI. A dedicated audit in Part 60. Components are built on Radix primitives. |
| App store rules change (plan risk) | RevenueCat abstraction, one `subscriptions` table, and a store-rules check task in Part 70. |
| Legal exposure (health, fighting, AI) | Disclaimers in content frontmatter, rendered automatically. Draft legal pages with a visible banner. Production payments are blocked until legal review (Q44). |
| Supabase local stack needs Docker | Part 40 checks for Docker. If it is not there, it uses a Supabase development branch through the Supabase MCP connector and records the choice in PROGRESS. |
| Ephemeral cloud sessions lose work | Every part ends with a commit and push. Reports and the key screenshots are committed. |
| Seventy-five prompts drift from code reality | Each prompt's "Read first" includes earlier parts' reports. If a part finds a mistake in an earlier part, it fixes it, re-runs that part's checks and logs it (CLAUDE.md "Continue" routine). |
