# Part 23: Coach chat UI

> **Stage:** C Front end on mock data · **Depends on:** 17 · **Checklist:** Part 23 in `docs/CHECKLIST.md`
> **PLAN.md:** AI features 1 (AI Coach: knows profile, ends with one concrete next action); Guardrails (crisis detection, usage limits, see and delete memory); Business model (AI limits per tier)
> **BUILD_PLAN.md:** §4.3 coach routes, §5.3 ChatBubble, Composer, NextActionCard, CrisisPanel, UsageMeter, §11 item 8

## Goal
Build the AI Coach experience on the mock streaming coach:
- the thread list
- the chat with streaming replies
- the "one concrete next action" card that adds to Today
- the usage meter and limit-reached state
- the crisis screen that replaces coaching when risk is detected

It must feel fast, calm and safe. Part 52 swaps in Claude behind the same interface.

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 23": the boxes you will tick
4. docs/PLAN.md → "AI features" item 1, "Guardrails for the AI" (all bullets), Business model AI row
5. docs/BUILD_PLAN.md §4.3 coach rows, §5.3 chat patterns, §11 item 8, §9 streaming
6. docs/QUESTIONS.md Q24 (limits), Q25 (crisis resources)
7. docs/reports/part-17-report.md and part-08-report.md (CoachRepository.streamReply events)

## Scope
In scope:
- `/app/coach` and `/app/coach/[threadId]`
- the `useCoachStream` hook consuming a server route that wraps the mock `streamReply` as server-sent events, at `app/api/coach/chat/route.ts` (mock mode only for now)
- creating, renaming and deleting threads
- next action to Today, the usage meter, the limit state and the crisis panel

Out of scope: the Claude API, the real crisis classifier and memory extraction (Part 52); the simulator and detector (Part 24).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 23.1 /app/coach
- The coach header with the coaching style ("Older brother mode", linking to change it in Profile).
- UsageMeter ("8 of 10 messages left this week").
- The thread list (title, last message preview and date) with New conversation.
- Quick prompt chips, from the profile: "Plan my week", "I keep missing workouts", "How do I talk to her honestly?", "I feel stuck in my job".
- Empty state: "Ask anything. Your coach knows your goals and ends every answer with one next action."

### 23.2 Chat thread
- `/app/coach/[threadId]` shows the ChatThread: messages in a `log` region (`role="log"`, `aria-live="polite"` for new coach messages, announced at completion and not token by token), with a scroll-to-latest button.
- The Composer and a Stop button while streaming.
- Retry on error.
- Thread menu: Rename and Delete (confirm). Delete removes its messages.

### 23.3 Streaming
- The route handler streams `CoachStreamEvent`s as server-sent events.
- `useCoachStream` appends tokens to the coach bubble, handles `next_action` (renders NextActionCard), `crisis` (stops and renders CrisisPanel), `limit` (renders the LimitReachedPanel) and `done`.
- Network errors show an error bubble with Retry.
- Under reduced motion there is no caret animation.

### 23.4 Next action
Each completed coach reply ends with a NextActionCard. "Add to Today" creates a mission (`source=ai`), and the card shows "Added to Today".

### 23.5 Limits
UsageMeter turns to a warning at 80%. At the limit, the Composer is disabled with the reason "You've used your 10 messages this week. They reset Monday.", and an UpgradePrompt shows what Core gives (300 a month). The `limit` scenario starts in this state.

### 23.6 Crisis
- When a crisis event arrives, nothing else is shown from that reply. The CrisisPanel shows the human-written message (the draft from Part 07) and helplines ordered by the member's locale country.
- The thread shows a calm system notice, and the composer stays available. Follow-up messages are checked again.
- Never show coaching text next to the crisis panel.

### 23.7 AI disclaimer
A line under the composer: "AI coach. Not a doctor, lawyer or therapist." with a link to `/legal/ai-disclaimer`.

## Acceptance criteria
1. Sending a message streams a reply token by token. Stop ends the stream. The completed reply ends with a NextActionCard (e2e).
2. "Add to Today" creates a mission visible on the dashboard.
3. A message matching the crisis rules (fixture text) shows the CrisisPanel and **no** coaching text from that reply (e2e asserts the absence).
4. At the limit (the `limit` scenario), the composer is disabled with the reason text and an UpgradePrompt is shown.
5. The UsageMeter updates after each message and shows the warning at 80%.
6. Rename and delete thread work. Delete removes the messages after confirmation.
7. The message log is announced politely once per completed reply, not per token (component test on the live region updates).
8. The error scenario shows an error bubble with a Retry that works.
9. axe passes on both routes in normal, crisis and limit states, in both themes. No horizontal scroll at 375. The composer stays above the mobile keyboard area (use `100dvh` handling).

## Tests to write
- Unit: the server-sent event encoder/decoder and the mock reply selection.
- Component: `useCoachStream` with a fake stream (tokens, next_action, crisis, limit, error) and `ChatThread` live-region behaviour.
- E2E (`@part23`): the chat happy path; stop; next action to Today; crisis path; limit scenario; rename and delete.
- Accessibility: the coach home, a thread, the crisis state and the limit state.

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
Write a table in the report with one line for every task (23.1–23.7) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/coach, /app/coach/[threadId]

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 23` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 2: map every "Guardrails for the AI" bullet in PLAN.md to what this part shows in the UI, and to the later part that enforces it on the server.

### Report
Write `docs/reports/part-23-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-23/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 23.1–23.7 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (23.C1, 23.C2 and 23.C3 ticked).
- [ ] `docs/reports/part-23-report.md` is written (23.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 23: Coach chat UI`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 24: Scenario Simulator and Manipulation Detector UI** (`docs/prompts/part-24-coach-tools.md`). It depends on: 23. Do not start it until Gibson says "Continue", "Next part" or "Start Part 24".
