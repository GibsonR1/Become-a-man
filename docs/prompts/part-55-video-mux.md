# Part 55: Video with Mux

> **Stage:** D Backend and wiring · **Depends on:** 45 · **Checklist:** Part 55 in `docs/CHECKLIST.md`
> **PLAN.md:** Tech stack (Video: Mux, adaptive streaming, protected playback, captions); Academy video production (captions on every video); Brand (captions on every video)
> **BUILD_PLAN.md:** §4.4 content editor video field, §4.5 /api/webhooks/mux, §5.3 VideoPlayer

## Goal
Serve lesson video through Mux:
- admin direct upload from the content manager
- signed playback (protected) for gated lessons
- required captions
- a webhook that records the asset status
- the VideoPlayer switched to Mux Player with the same props and states

## Read first
1. `CLAUDE.md`: the rules, the commands and the Continue routine
2. `docs/PROGRESS.md`: what is done and any notes from the last part
3. `docs/CHECKLIST.md` → "Part 55": the boxes you will tick
4. docs/PLAN.md → "Academy video production", Tech stack (Video)
5. docs/BUILD_PLAN.md §4.4, §4.5, §5.3 (VideoPlayer)
6. docs/QUESTIONS.md Q35
7. docs/reports/part-20-report.md, part-38-report.md, part-45-report.md

## Scope
In scope:
- the Mux server client (`@mux/mux-node`)
- `/api/admin/mux/upload` (admin) and `/api/webhooks/mux` (signed)
- a signed playback token per request for gated lessons
- caption upload (WebVTT) or Mux auto-generated captions, reviewed by Gibson
- the VideoPlayer using `@mux/mux-player-react`
- a migration adding `video_status` to lessons

Out of scope: producing videos (Gibson).

## Tasks
Do the tasks in order. The IDs match the checkboxes in `docs/CHECKLIST.md`; tick each one when it is done and tested.

### 55.1 Upload
The content editor's "Upload video" requests a direct upload URL (admin only), uploads with progress, and stores the upload and asset IDs. The webhook (`video.asset.ready`, `errored`) updates `video_playback_id` and `video_status`, verified with `MUX_WEBHOOK_SECRET`.

### 55.2 Signed playback
- Lessons with `tier_required` above free use a signed playback policy. The lesson page server creates a short-lived JWT (`MUX_SIGNING_KEY_ID` and private key) only after the entitlement check, and passes it to the player.
- Free lessons can use public playback.

### 55.3 Captions
Upload a WebVTT file from the content editor, or enable Mux auto-captions and mark them "needs review". A lesson can't be published (status published) without a ready caption track; the content manager enforces this.

### 55.4 Player
VideoPlayer renders MuxPlayer when it has a `playbackId`, and falls back to the native player for local samples. Captions default on per the member preference (add the preference to Settings → Account). The transcript is served from the captions file and rendered as text.

### 55.5 Docs
Write `docs/setup/mux.md` covering the account, the tokens (through the environment credential flow), the signing keys and the webhook URL.

## Acceptance criteria
1. An admin can upload a video. The webhook sets `video_playback_id` and `ready` (integration with signed fixture events; a live upload is a manual check if credentials exist).
2. Gated lessons get a playback token only after the tier check. A Free member's lesson HTML contains no token for a Core lesson (e2e).
3. Publishing a lesson without a ready caption track is blocked with a clear message.
4. The player shows captions and a transcript, and the error state works when the playback ID is invalid.
5. The webhook rejects bad signatures.
6. axe passes on the lesson page with MuxPlayer, in both themes.

## Tests to write
- Unit: playback token creation (claims and expiry) and the caption publish rule.
- Integration: the webhook with fixtures (valid and bad signature).
- E2E (`@part55`): no token leak for gated lessons; the publish block.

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
Write a table in the report with one line for every task (55.1–55.5) and every acceptance criterion: `ID | PASS/FAIL | evidence` (a file path, test name, command output or screenshot). Then:
- Search the changed files for `TODO`, `FIXME`, `XXX`, `lorem`, "coming soon" without a feature flag, `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` and `.skip`. Each hit is fixed, or (for a deliberate feature-flagged stub) listed in the report with its checklist item.
- Run `pnpm knip` (from Part 02 on) for unused files, exports and dependencies, and remove what this part left unused.
- Confirm that anything unfinished is written as an unticked item in `docs/CHECKLIST.md`, not hidden in code.

### Check 3: Experience audit
Routes for this part: /app/learn/discipline-and-responsibility/make-your-bed-keep-your-word, /admin/content

- Start the app with `pnpm dev`. From Part 09 on, use the DevToolbar to switch personas (new, free, core, pro, forge, admin) and scenarios (default, empty, error, slow, limit) where they apply.
- Run `pnpm screenshots -- --part 55` for the routes above at **375, 768 and 1280** px in **dark and light** (before Part 02 exists, take them with a short Playwright script). Look at every image yourself.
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
- Check 3: if credentials exist, play a real Mux video at 375 and 1280 and confirm captions. Otherwise record it as a follow-up.

### Report
Write `docs/reports/part-55-report.md` with:
- a summary of what was built and the decisions made (including any assumption from `docs/QUESTIONS.md` that was used or changed)
- Check 1: each command and its result (pass counts)
- Check 2: the audit table and the search results
- Check 3: the screenshot list (key set in `docs/reports/screenshots/part-55/key/`) and the issues found and fixed
- the part-specific check results
- known limits and follow-ups, each one also in `docs/CHECKLIST.md`

## Definition of done
- [ ] Every task 55.1–55.5 is done and ticked in `docs/CHECKLIST.md`.
- [ ] Every acceptance criterion is PASS with evidence in the report.
- [ ] Checks 1, 2 and 3 all pass in the same final run (55.C1, 55.C2 and 55.C3 ticked).
- [ ] `docs/reports/part-55-report.md` is written (55.R ticked).
- [ ] A dated entry is added to `docs/PROGRESS.md`: what was done, the check results, and the next part.
- [ ] One commit named `Part 55: Video with Mux`, pushed to the working branch. No `.env` files or secrets in it.
- [ ] Then stop. Give Gibson a short summary and name the next part. Do not start it.

## Next
Next is **Part 56: Email and newsletter** (`docs/prompts/part-56-email-newsletter.md`). It depends on: 44. Do not start it until Gibson says "Continue", "Next part" or "Start Part 56".
