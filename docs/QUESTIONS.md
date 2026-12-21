# Questions, gaps and assumed defaults

Written during planning on 2026-12-18 after reading `docs/PLAN.md` end to end.

Every question has an **Assumed** default, so the build can go ahead without waiting. None of them block the plan. To change a default, edit the answer here, then tell Claude Code: "Question QNN changed, update the plan." Claude then updates `docs/BUILD_PLAN.md`, `docs/CHECKLIST.md` and the affected prompts.

Status key: **Open**: Gibson has not decided yet, and the default is in use. **Decided**: Gibson has confirmed the answer.

---

## A. Open decisions listed in the plan

### Q01. Pillar names. Open
Are Mind, Strength, Character, Connection, Mission and Spirit the right names?
**Assumed:** Keep all six names. They live in one place (`packages/core/src/constants/pillars.ts` and `content/pillars.json`), so renaming them later is a one-file change.

### Q02. Which 6 tracks are free, and which 3 to build first. Open
**Assumed:** The free Foundation tracks are one per pillar:
- Mind: Mindset and psychology
- Strength: Fitness and training
- Character: Discipline and responsibility
- Connection: Social intelligence
- Mission: Career building
- Spirit: Purpose and legacy. This one is faith-neutral, so it works for every member.

The first 3 tracks to build are **Discipline and responsibility**, **Mindset and psychology** and **Fitness and training**, matching Phase 0 of the plan.

### Q03. Tier names, prices and a free trial. Open
**Assumed:**
- Free costs $0.
- Core costs $19/month or $190/year.
- Pro costs $49/month or $490/year.
- Forge costs $3,000 to $5,000 per 12 weeks. It is never sold by checkout; it uses an application, a call and then a Stripe invoice.
- Core comes with a **7-day free trial** that needs a card. Pro has no trial.
- All prices are in USD. Stripe Tax is turned on.
- See Q14 for the tier label clash with the ranks.

### Q04. Rank names and XP rules. Open
**Assumed:** Keep the six ranks: Recruit, Initiate, Warrior, Builder, Leader, Patriarch. Draft XP rules, all stored in `packages/core/src/xp/rules.ts`:

| Action | XP |
| --- | --- |
| Lesson completed | 20 |
| Mission done | 30 |
| Habit ticked | 5 (at most 50 per day from habits) |
| Journal entry | 10 (at most 1 per day) |
| Weekly review accepted | 25 |
| 7-day streak | 50 |
| 30-day streak | 200 |
| Program completed | 300 |

Rank thresholds:

| Rank | XP needed |
| --- | --- |
| Recruit | 0 |
| Initiate | 500 |
| Warrior | 1,500 |
| Builder | 4,000 |
| Leader | 9,000 |
| Patriarch | 18,000 |

XP is only ever awarded on the server, so members cannot cheat.

### Q05. Faith stance. Open
**Assumed:** The academy is faith-neutral at its core, with personalized faith content. Faith is opt-in:
- Faith content and the Faith log are hidden if the member picks "not religious" or "prefer not to say". He can turn them on in Settings.
- Scripture and passages are tagged by tradition, and the coach quotes only from the member's own tradition.

### Q06. Who appears in videos. Open
**Assumed:** Only Gibson at first. The data model still has an `instructor` field on lessons, so guest experts can be added later without schema work.

### Q07. Domain and social handles. Open
**Assumed:** Not decided yet. The code reads the site address from `NEXT_PUBLIC_SITE_URL`, and the social links from `packages/core/src/constants/site.ts`. Nothing hard-codes a domain. Gibson must check that the domain and handles are free; Claude cannot check this from here.

### Q08. Logo and colour palette. Open
**Assumed:**
- **Logo:** A simple shield monogram "BAM" plus a wordmark, made as an SVG that can be swapped out later. It must work at favicon size.
- **Colours:** The palette from the plan, with a few extra shades so every pair passes WCAG AA contrast. They are listed in `docs/BUILD_PLAN.md` §6, and every ratio was checked during planning.
- **Steel blue:** The plan's steel blue #4A6378 is too dark to use as text on the dark background (3.06:1). It is used for chart fills in light mode only. A lighter steel, #8FA9BE, is used for text in dark mode.

### Q09. Community from day one, or after 500 members. Open
**Assumed:** The Brotherhood screens are built in Stage C on mock data, so Gibson can see them early. The real community backend is Stage F (Parts 71 and 72), matching Phase 3 of the plan.

In production, Brotherhood stays behind a feature flag until then. Before that, Core members get challenges only, through the Stage D wiring of `challenges` (read-only list plus their own entry).

### Q10. Web first, app later, or both at once. Open
**Assumed:** Web first, as the plan recommends. The Expo app is Stage F.

### Q11. Age policy. Open
**Assumed:** 18+ only for **all** accounts at launch, free included. Sign-up asks for a birth year and a confirmation checkbox. A teen path with parental consent is deferred (see `docs/CHECKLIST.md` → Deferred).

### Q12. High-ticket offer format and launch date. Open
**Assumed:** It is the 12-week Forge as the plan describes it:
- The application form UI is built in Stage C, Part 12.
- The full backend is built in Stage F, Part 73: application pipeline, booking a call with a Cal.com embed, payment by Stripe invoice, Forge entitlement, and private group.
- No launch date is set. The plan's Phase 4 means September 2027 at the earliest.

---

## B. Contradictions found in the plan

### Q13. 7-Day Reset vs 30-Day Reset. Open
The Programs section lists a "30-Day Reset", but the pricing table and Phase 1 list a "7-Day Reset".
**Assumed:** Both exist:
- **7-Day Reset** is the free starter program, built first.
- **30-Day Reset** is a paid program (Core and above).

### Q14. "Recruit" is both a tier name and a rank name. Open
The free tier is called "Free (Recruit)", and Recruit is also the first rank. A Core member could then be a "Recruit" too, which is confusing.
**Assumed:** The tiers are labelled **Free, Core, Pro (Inner Circle), Forge**. "Recruit" is used only as a rank.

### Q15. "Builder" means three different things. Open
"The Builder" is a persona, "Builder" is the second lesson level, and "Builder" is a rank.
**Assumed:** Keep the plan's names, but the UI always qualifies them: "Builder level" and "Builder rank". The persona name is internal only and never shown to members.
Suggested change for Gibson to consider: rename the middle lesson level to **"Practitioner"**. This is not applied, because the plan wins until Gibson decides.

### Q16. "Everything is open to every member" vs tier gating. Open
The Personalization section says everything is open to every member by default, but the Business model gates lessons and tools by tier.
**Assumed:** "Open" means personalization never hides content from a member; it only changes the order things are shown in. Tier gating still applies. The one thing hidden by preference is faith content, and only when the member opts out (Q05).

### Q17. Lessons live in MDX files, but there is an admin content manager. Open
The plan keeps lesson bodies as MDX files in the repo and moves to a CMS later. It also asks for an Admin content manager.
**Assumed:** Until the headless CMS arrives (deferred), the admin content manager:
- lists all content
- previews lessons
- shows the sync status of each lesson against its MDX file
- edits only the fields stored in the database: tier required, published or draft, order, video ID, and library items

Lesson bodies are edited in MDX through git.

### Q18. The order of front end first vs the plan's Phase 1. Open
You asked for the whole front end on mock data first (Stage C), then the backend (Stage D). The plan's Phase 1 wants a small, payable MVP within about 3 months. Building every Stage C screen first delays the first paying member.
**Assumed:** Keep your order. To protect the MVP timeline:
1. Stage D wires the Phase 1 features first: auth, onboarding, dashboard, habits, journal, 3 tracks and Stripe Core. Only then does it wire AI and the rest.
2. Every feature has a **feature flag tied to its "wired" status** (`packages/core/src/flags`). A production build never shows a screen that still runs on mock data.
3. Optional fast path: after Part 51, Gibson can run Parts 59 to 63 (launch readiness) for a Phase 1 launch, then come back to Parts 52 to 58.

### Q19. The data model says "about 35 tables" but needs more. Open
The plan lists 43 table names, and the features need several more:
- `dashboard_layouts`
- `notifications` and `notification_preferences`
- `life_plans`, `routines`, `template_entries`, `focus_sessions`, `personal_code`
- `goal_milestones`
- `weekly_reviews`, `daily_briefings`
- `reactions`, `partnerships`, `events`
- `leads` (waitlist, quiz, lead magnets)
- `forge_applications`, `referrals`
- `stripe_events` (to stop the same webhook being processed twice)
- `admin_audit_log`, `rate_limits`

**Assumed:** Add them. The full list is in `docs/BUILD_PLAN.md` §7.

### Q20. `values` is a reserved SQL word. Open
**Assumed:** The table is named `personal_values`. The member's written code goes in `personal_code`.

### Q21. "Church or mosque attendance" in the Faith log. Open
**Assumed:** The UI wording is "Place of worship attended", which works for every faith.

---

## C. Gaps: things the plan does not say

### Q22. Which embeddings provider for Ask the Library. Open
Anthropic does not offer an embeddings API, and the plan only names pgvector.
**Assumed:** Use Supabase's built-in `gte-small` embedding model, which runs inside a Supabase Edge Function. It produces 384-dimension vectors, needs no extra vendor and costs nothing extra. Search combines it with Postgres full-text search (hybrid search). Voyage AI is the alternative if quality is not good enough.

### Q23. Which Claude models to use. Open
The plan says "Claude" and "a smaller model for simple tasks".
**Assumed:**
- **`claude-opus-5-5`** for the AI Coach, Plan Generator, Weekly Review, Scenario Simulator, Manipulation Detector and Ask the Library answers.
  - Adaptive thinking and streaming are on.
  - Effort is set explicitly per route.
  - Server-side refusal fallbacks are on.
- **`claude-haiku-5-5`** for the simple, high-volume jobs, as the plan says:
  - crisis pre-screen classification
  - AI memory fact extraction
  - the Daily Briefing text
  - journal pattern tagging
- Weekly reviews run through the Message Batches API at 50% lower cost.
- Model IDs live in one config file, so changing them is a one-line edit.

### Q24. AI message limits for Pro and Forge. Open
The plan gives no number for Pro ("higher limit") or Forge ("unlimited").
**Assumed:**

| Tier | AI coach limit |
| --- | --- |
| Free | 10 messages a week |
| Core | 300 messages a month |
| Pro | 1,000 messages a month |
| Forge | Unlimited, with a fair-use alert at 3,000 a month |

The Simulator and Detector count against the same limit. All limits live in `packages/core/src/entitlements/limits.ts`.

### Q25. Crisis helplines and countries. Open
**Assumed:** The crisis screen shows the member's country first, guessed from his browser locale, then a short list:
- US: call or text 988
- UK and Ireland: Samaritans, 116 123
- Australia: Lifeline, 13 11 14
- Canada: call or text 988
- findahelpline.com for every other country

The numbers are stored in `packages/core/src/ai/crisis-resources.ts`. Gibson must check them again before launch (task 62.4). The crisis message itself is written by a human (Gibson), not generated by the AI.

### Q26. Testimonials before launch. Open
The Home page asks for testimonials, but there are no real members yet. Fake testimonials are misleading and against FTC rules.
**Assumed:** The testimonials section is built, but it only shows **real, consented** testimonials stored in `content/testimonials/`. If there are none, the section is hidden. Until then, the Home page shows Gibson's "member zero" story instead. Mock data in dev is labelled "Sample".

### Q27. Photography. Open
The plan wants real photos of real men, and none exist yet.
**Assumed:**
- Use neutral, clearly temporary art direction: dark textured panels, the brand emblem and typography.
- No stock-photo smiles, as the plan asks.
- Every image slot is a `next/image` with alt text, so real photos drop straight in.
- Each slot is listed in `docs/reports/` as "needs real photo", which keeps it visible rather than a silent placeholder.

### Q28. Business location and data region. Open
The legal pages, GDPR rules and Supabase data region all depend on where the business is registered and where most members live.
**Assumed:** US-based business, Supabase region `us-east-1`, with GDPR and CCPA-style rights for everyone: data export, delete account and consent for analytics. Gibson must confirm this before Part 62.

### Q29. Refund policy and pricing-page guarantee. Open
**Assumed:** A 14-day money-back guarantee on the first payment of Core or Pro, monthly or yearly. Forge refunds are set in its own contract.

### Q30. Day boundaries and streaks. Open
**Assumed:**
- A "day" ends at local midnight in the member's time zone, which is stored on `profiles.timezone`.
- A streak survives if at least one check-in action (a habit tick, mission done or check-in) happens that day.
- There are no streak freezes, because the plan doesn't mention them.

### Q31. Man Score formula. Open
The plan says a 0 to 100 score built from six pillar scores, but gives no formula.
**Assumed:**
- Starting pillar score = self-rating × 10.
- Each week, pillar score = 40% the latest self or AI review rating plus 60% the activity score.
- The activity score is the share of planned missions, habits and lessons done in that pillar, from 0 to 100.
- Man Score = the rounded average of the six pillar scores.
- If faith is off, Spirit counts only purpose, legacy and hobbies activity.
- The formula is in `packages/core/src/scoring/` with unit tests and can be tuned.

### Q32. Admin and moderator roles. Open
**Assumed:** The roles are `admin` (Gibson) and `moderator` (later helpers). They are stored in Supabase `app_metadata.role`, which users cannot edit. All admin routes check this on the server, and so do the RLS helper functions `is_admin()` and `is_moderator()`.

### Q33. Notifications on the web. Open
**Assumed:** The web uses in-app notifications (a bell and a list) plus email, with no browser push. Push notifications are mobile-only (Expo), as the plan says.

### Q34. Templates: "downloadable and fillable". Open
**Assumed:** Each template is a fillable in-app form, saved in `template_entries`. "Download" is a print-ready page with a print stylesheet; "Print or save as PDF" uses the browser. Making PDFs on the server is deferred (no new dependency is needed for the MVP).

### Q35. Email marketing tool and video host. Open
The plan offers a choice of two for each.
**Assumed:** **Kit** for newsletters and lead capture, and **Mux** for video. Resend handles transactional email.

### Q36. How Forge members book their call. Open
**Assumed:** A Cal.com booking link or embed, set in an env variable. There is no custom scheduler.

### Q37. Rate limiting. Open
**Assumed:** A Postgres-backed rate limiter: a `rate_limits` table plus a SQL function. It is used for AI routes, auth forms and lead forms. No extra vendor is needed, and the monthly AI limits come from `ai_usage`.

### Q38. Scheduled jobs. Open
**Assumed:** Vercel Cron calls secured `/api/cron/*` route handlers for the daily briefing, weekly review and streak reminders. Each route checks a `CRON_SECRET`.

### Q39. Apple sign-in on the web. Open
Apple sign-in needs a $99/year Apple Developer account.
**Assumed:** Email and password plus Google work from Part 44. The Apple button is built but switched off by the `AUTH_APPLE_ENABLED` flag until the account exists. It is required anyway before the iOS app ships (Part 70).

### Q40. Shared styling for web and mobile. Open
The plan wants shadcn/ui and Tailwind so web and mobile feel the same. NativeWind 4.2 (the current stable) targets Tailwind v3, while the web uses Tailwind v4.
**Assumed:**
- Design tokens are kept as TypeScript in `packages/ui/src/tokens/`. They generate the web CSS variables and a React Native theme object.
- At Part 64, check whether NativeWind v5 (for Tailwind v4) is stable. If it is, use it. If not, use the token theme with `StyleSheet`.

### Q41. TypeScript version. Decided by the tooling, so it needs no answer from Gibson
The newest TypeScript is 7.1.2, but `typescript-eslint` 8.76 and `eslint-config-next` 16.5 only support TypeScript below 6.1.
**Assumed:** Pin TypeScript **6.0.3**. Move to 7.x once typescript-eslint supports it (tracked in `docs/BUILD_PLAN.md` §13).

### Q42. Which Node.js version. Open
On 2026-12-18 the active LTS is Node 26 and the maintenance LTS is Node 24.
**Assumed:** Node **24 LTS** in `.nvmrc` and CI, because Vercel, EAS and Expo SDK 58 all support it. Engines are set to `>=22.13 <27`, so Node 22, 24 and 26 all work locally. Move to Node 26 once Vercel's runtime list includes it.

### Q43. Screenshots in the repo. Open
Six screenshots per screen (3 widths × 2 themes) across 75 parts would add hundreds of MB to git.
**Assumed:**
- The full screenshot set is saved to `docs/reports/screenshots/part-NN/full/`, which is gitignored. It is also uploaded as a CI artifact.
- A small key set is committed to `docs/reports/screenshots/part-NN/key/`: each screen at 375 px dark and 1280 px light, as JPEG at quality 70.

### Q44. Legal text. Open
**Assumed:**
- Claude drafts every legal page in Part 62 from the plan's list.
- Each page shows a visible banner, "Draft — pending legal review", until Gibson replaces it with lawyer-reviewed text. The banner keeps the draft status visible, so it is not a silent placeholder.
- Taking real money in production (Part 63) is blocked until the banner is removed from the terms, privacy and refund pages.

### Q45. Pre-launch waitlist. Open
Phase 0's gate is "1,000 followers or 200 waitlist emails", but the site map has no waitlist page.
**Assumed:**
- Add `/waitlist`.
- When `LAUNCH_MODE=waitlist`, every "Join free" button goes there.
- When `LAUNCH_MODE=open`, the buttons go to `/signup`.

### Q46. Things the plan names under "Later" or Phase 4. Open
**Assumed:** These are listed as **Deferred** in `docs/CHECKLIST.md`, each with its reason:
- headless CMS
- merch store
- watch apps
- Live Activities
- voice journaling
- more languages
- in-person and paid live events
- affiliate and brand partnerships
- teen path
- server-generated PDFs
- mentor review of Master-level work (no mentors yet; Forge human review covers the top tier)
- web push (Q33) and direct posting to social platforms from the repurposing tool

The plan also implies three small features with no explicit home; they are added rather than deferred: a skill tree with weekly practice missions (from the Man Profile "Skills to build" row, task 30.6), Pro early access to programs (21.1) and Pro tracker CSV export (26.4).

Each one needs a business decision or a milestone first, and none blocks the MVP.

### Q47. How many programs a member can run at once. Open
The plan doesn't say.
**Assumed:** Free members can run 1 active program at a time (the 7-Day Reset). Core members and above can run up to 3 at once. The limit lives in `packages/core/src/entitlements/limits.ts`.

### Q48. Faith content on the dashboard. Open
The plan gives "hide Faith or pin Business" as an example of a custom layout, but has no Faith or Business card.
**Assumed:** Add two optional quick cards:
- **Faith:** a faith log summary and the prayer or meditation streak. It is only offered when faith is on.
- **Business:** the money tracker and career track progress.

Both cards are built in Part 18.

### Q49. Habit limit on the Free tier. Open
The plan gives Free members the habit tracker but sets no limit.
**Assumed:** Free members can keep up to 3 active habits. Core members and above have no limit.

### Q50. How accountability partners message each other. Open
The plan says members get partners but doesn't describe messaging.
**Assumed:** Partners send check-in templates, each with an optional note of up to 280 characters. There are no open direct messages, which keeps it safe and focused and keeps moderation light. Forge's "direct messaging" is between the member and Gibson only (Part 73).

### Q51. Who gets invited to Forge. Open
The plan says a "Pro member with strong engagement gets an invite".
**Assumed:** "Strong engagement" means a streak of at least 30 days **and** the weekly review accepted 3 weeks in a row. The rule lives in `packages/core/src/growth/forge-invite.ts`.

### Q52. ESLint 10 and the React lint plugins. Decided by the tooling (Part 01), so it needs no answer from Gibson
`eslint-plugin-react` 7.37 and `eslint-plugin-jsx-a11y` 6.10 declare peer support only up to ESLint 9, and `eslint-config-next` 16.5 also pulls in `eslint-plugin-import`, which does the same. ESLint 9 is end-of-life ("no longer supported" on npm). A probe in Part 01 showed that the plugins run correctly on ESLint 10 once the React version is set explicitly (`settings.react.version: "detect"` calls an API ESLint 10 removed).
**Decided:** Use **ESLint 10.17** (supported). In `packages/config/eslint/react.js`, read the React version from the linted package, and keep the two rules that call removed APIs (`react/forward-ref-uses-ref`, `react/jsx-filename-extension`) off. Widen only those two plugins' ESLint peer range with `overrides` (`:peer`) in `pnpm-workspace.yaml`. Take Next's rules from `@next/eslint-plugin-next` directly (its `recommended` + `core-web-vitals` rules, which is what `eslint-config-next` wraps), so `eslint-plugin-import` is not installed. Remove the overrides when the plugins declare ESLint 10 support.

### Q53. Next.js Cache Components. Decided in Part 01; revisit at Part 59
`create-next-app` 16.5 turns on `cacheComponents` and `partialPrefetching` by default. Neither is in the build plan, and Cache Components changes how every page may read cookies and request data (the mock persona cookies, sessions, `DATA_SOURCE`). The part prompts were not written for it.
**Assumed:** Leave both **off** for now. Part 59 (performance) decides whether to turn them on, with the data layer and Suspense boundaries already in place.

### Q54. Heading and button case. Decided in Part 01
The web-design-guidelines skill prefers Title Case for headings and buttons. The plan's copy and every part prompt use sentence case ("Join free", "Try again", "Do the evening check-in").
**Assumed:** **Sentence case** for headings, buttons and labels across the product, matching the calm, plain brand voice. Proper nouns (pillar names, ranks, program names) keep their capitals. Part 10's copy review checks this.

### Q55. Where shadcn/ui components come from in this environment. Decided in Part 04
The shadcn CLI fetches component source from `ui.shadcn.com`, which this cloud environment's network does not allow. The same open-source components are published in the shadcn-ui/ui GitHub repository, which is reachable.
**Decided:** Components are written from the official shadcn/ui sources (`apps/v4/registry/new-york-v4/ui/*.tsx` at commit `b37b8de`), restyled to our tokens, in `packages/ui/src/primitives`. `components.json` files are in place in `packages/ui` and `apps/web`, so the CLI places components correctly once `ui.shadcn.com` is allowed. shadcn's colour names (`primary`, `ring`, `input` …) are aliases of our tokens, generated from `shadcnAliases` in tokens.ts.

### Q56. How many tracks there are. Decided in Part 08a
The planning docs said "41 tracks", but the PLAN.md pillar table lists 34 topics (Mind 6, Strength 5, Character 6, Connection 7, Mission 6, Spirit 4), and each topic is one track.
**Decided:** 34 tracks, one per topic, in `packages/core/src/constants/tracks.ts`. The Part 08 and Part 11 prompts and the coverage table were corrected. If Gibson wants a topic split in two (for example "Testosterone, sleep and nutrition"), it is a one-line change there.

### Q57. Tiers for the AI features the pricing table doesn't place. Open
The Business model table places the coach chat (all tiers, with limits), the Scenario Simulator and Journal Insights (Pro) and human review (Forge), but not the other AI features.
**Assumed** (in `packages/core/src/entitlements/features.ts`):
- **Free:** the plan generator (the onboarding plan reveal), the daily briefing and Ask the Library. Each counts against the coach message limit where it calls the AI.
- **Core:** the weekly review and the Manipulation Detector.
- **Pro:** the Scenario Simulator and Journal Insights (from the table).
