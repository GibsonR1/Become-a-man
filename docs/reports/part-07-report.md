# Part 07 report: Content and interaction patterns

Date: 2026-12-20 · Stage B Design system · Result: **done, all three checks pass**

## Summary

This part completes the design system. Every remaining component in BUILD_PLAN §5.3 is in `packages/ui/src/patterns`. Every §5.4 section is in `packages/ui/src/sections`, except SiteHeader and SiteFooter, which are app shells built in Part 09. Each one has a component test file and a styleguide section showing every listed state, with sample copy in the brand voice.

| Group | Components |
| --- | --- |
| 07.1 Learning cards | **LessonCard**: row, card and compact variants. Shows lesson number, level ("Foundation level", Q15), duration, pillar chip and state (not started; in progress with a ring and "In progress, 45%"; complete with a check; locked with a lock, "Locked" and a tier badge). **TrackCard**: progress bar, Free badge, locked with "Core unlocks all 14 lessons". **ProgramCard**: length; enrolled shows "Day 3 of 7"; locked. Each card is a single link with nothing interactive inside. |
| 07.2 Missions and habits | **MissionCard**: Done and Skip, with each action's name including the mission. Done draws a check with the motion spring (stiffness 500, damping 30) and strikes the title through. `onDone` is the hook for the "+30 XP" toast. Skipped is muted with Undo. Also overdue (warning and "Overdue") and empty states. State changes are announced in a status region, and focus moves to Undo so keyboard users keep their place. **HabitTick**: 44×44 toggle with `aria-pressed` and the label "Mark '<habit>' done for <day>"; a future day stays focusable and explains why in a tooltip and its description; saving shows a spinner; the spring is off with reduced motion. **HabitGrid**: a real table with row and column headers, one tab stop, arrow keys plus Home/End, week view and a 31-day month view with sticky habit names. |
| 07.3 Trackers and tools | **TrackerRow**: value with unit, metric, date and notes; Edit and Delete as 44 px icon buttons; Delete always confirms through the ConfirmDialog alert; editing and deleting states. **TimerDisplay**: large and compact, `tabular-nums`, `role="timer"`. Its live region changes only at start, halfway and done, never every second. "Paused" and "Done" are shown in words. **CalculatorResult**: a labelled `<dl>`, plus an empty state ("Fill in the form to see your numbers."). |
| 07.4 Chat | **ChatBubble**: member (right, raised), coach (left, emblem avatar), and system notice. A streaming caret blinks at the end of the text and is still with reduced motion. Error state with Retry. Messages are rendered by a new safe markdown renderer (`lib/markdown.tsx`) supporting paragraphs, bold, bullet and numbered lists, and http/https/mailto links. It builds React elements, so HTML is never parsed. **Composer**: auto-growing textarea; Enter sends, Shift+Enter adds a new line (IME-safe); empty messages are never sent; the disabled state shows its reason in place of the help text; "12 messages left this month". **NextActionCard**: "Your next action" with Add to today and an added state. **CrisisPanel**: an inverted high-contrast panel with `role="alert"`, the human-written message, helpline cards with `tel:` links and text options, and the findahelpline.com link. No animation and no dismiss control. |
| 07.5 Commerce and gating | **PricingCard**: tier names from Q14, monthly or yearly with the monthly equivalent ("$15.83 a month, billed yearly"), features with checks, highlighted ("Recommended"), "Current plan" with "Your plan" in place of the CTA, and Forge "By application". **UpgradePrompt**: card, inline and dialog variants, with three gains and "Upgrade to <Tier>". **LockedOverlay**: the preview is `inert` and blurred, and the "<Tier> unlocks this" card shares its grid cell so the card is never clipped. **UsageMeter**: bar or compact; "Running low" from 80%; "Limit reached. It resets on …". |
| 07.6 Media | **VideoPlayer**: native `<video>` with a captions `<track>`, poster, title and transcript link. It takes `src` or a Mux `playbackId`, and has an optional `status` for a future player SDK. States: loading, error ("Video unavailable. Read the lesson below."), ended (Watch again). **Stepper**: bar and dots; "Step 3 of 12" as text and as a progress value with value text. **QuoteCard**: `figure`, `blockquote`, `figcaption` and `cite`; default and large. **ShareCard**: story (9:16) and square previews for a rank-up or badge, a passed-in download handler, and a generating state. |
| 07.7 Page sections | Hero (h1 by default, display-2xl, emblem art), PillarGrid (`hrefBase`), HowItWorks (numbered `ol`), StoryBlock (media slot for next/image), TestimonialStrip (returns `null` for an empty array, Q26; sample data is labelled "Sample"), PricingTeaser, PricingTable with BillingToggle (a radio group: "Monthly" / "Yearly — 2 months free"), ComparisonTable (semantic table, colgroup feature groups, sticky row headers, scrolls in its own region), FAQ (on Accordion with h3 questions), CTASection, LongformSection, EmailCaptureForm, LegalLayout (draft banner) and Prose. |

**Also added:**
- **`@bam/core`:**
  - `TIER_KEYS`, `TIER_NAMES` and `TIER_FULL_NAMES` (Q14)
  - `LEVEL_KEYS` and `LEVEL_NAMES` (always "… level", Q15)
  - `emailSchema` (Zod 4.6.7: trimmed, lower-cased, at most 254 characters, with plain messages), with tests
- **`AppLink` and `LinkProvider`:** every pattern link goes through the app's link component. It is a plain `<a>` by default; Part 09 plugs in Next's `<Link>`. StatTile now uses it too.
- **`content/charter/crisis-message.md`:** a draft marked "Draft — Gibson to review" in its frontmatter. A web unit test keeps the styleguide's copy in step with the file.
- **`motion` 15.0.3** (moved here from Part 06) for the mission check and the habit tick.
- **Styleguide demo assets:** a 4 KB generated sample clip, a poster and captions in `apps/web/public/styleguide/`.

### Decisions

1. **Consent is optional on EmailCaptureForm.** The checkbox is a separate opt-in to the weekly letter, passed to `onSubmit` as `consent`, never bundled into the thing he asked for (good practice under GDPR, ePrivacy and CAN-SPAM). The email is validated by the shared core schema.
2. **The chat bubble's prop is `author`, not `role`,** so it never clashes with the ARIA `role` attribute (the jsx-a11y rule caught it).
3. **CrisisPanel inverts the theme** (`bg-text text-bg`) for maximum contrast in both themes. Its links use a focus ring in the panel's own text colour, because the bronze ring is low-contrast on the inverted panel. Helpline numbers on the styleguide are samples from Q25, labelled as such. Part 08 moves them into `@bam/core` (`ai/crisis-resources.ts`) and Part 62 verifies them.
4. **The Mux URL in VideoPlayer is a placeholder for Part 55,** documented on the prop. HLS needs the Mux player outside Safari, and Part 55 replaces the shell.
5. **ComparisonTable reuses the Part 05 `Table`**: keyboard-scrollable region, scroll hint, and sticky row headers for phones.
6. **Brand copy** in the samples follows §6.8: honest, no fake urgency, and no invented member claims (testimonials are labelled "Sample"). Real marketing copy is written per page from Part 10 with the copywriting skills.

### Bugs found and fixed during the checks

- **Locked overlay clipped on phones:** the lock card was positioned over the preview and cut off when the preview was shorter. Preview and card now share one grid cell, and the card sits above the blurred preview. `filter` creates a stacking context that painted over it, so the card is `relative z-10`. An e2e test covers it at 375.
- **Chat:** a failed reply showed an empty bubble above the error, and the streaming caret sat on its own line. The empty bubble is gone and the caret now follows the text.
- **Deleting tracker row** faded its text below 4.5:1 (axe). It now relies on the spinner and its label instead of opacity.
- **Server component passing handlers:** the Tools section broke the styleguide build at runtime (500). It is now a client component; the smoke test checks the page.
- **Habit grid:** habit names now stay put while a month scrolls sideways.
- **Part 04 test locator collision:** the new consent label "Send me the weekly letter. Unsubscribe any time." matched the Part 04 checkbox test's name. That locator is now `exact`; the test is otherwise unchanged.
- **A silent Python string replacement:** one of my edits didn't apply because Prettier had reflowed the file, and I caught it in the screenshots. Every later edit asserts its match.

## Check 1: Automated (final run)

```
| typecheck        | PASS |
| lint             | PASS |
| format           | PASS |
| test             | PASS |
| build            | PASS |
| e2e (incl. a11y) | PASS |
| audit:code       | PASS |
```

- **Tests:** 353/353 in 97 files: core 26, db 1, scripts 8, ui 301, web 17.
- **e2e:** 41/41. That includes 7 new `@part07` tests:
  - habit grid arrow keys
  - the mission check springs in, and appears at once with reduced motion
  - comparison table scrolls in its own box at 375
  - the locked preview can't be focused but the CTA can
  - a message with HTML renders as text
  - the lock card isn't clipped at 375

  `pnpm e2e:a11y` is 8/8 (axe WCAG 2.2 AA, both themes, including the whole new styleguide).
- **Audit:** 282 files with 0 problems; knip is clean.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 07.1 Learning cards | PASS | `LessonCard`, `TrackCard`, `ProgramCard` + tests; styleguide Learning cards |
| 07.2 Missions and habits | PASS | `MissionCard`, `HabitTick`, `HabitGrid` + tests; e2e grid and motion tests |
| 07.3 Tracker row and timers | PASS | `TrackerRow`, `TimerDisplay`, `CalculatorResult` + tests |
| 07.4 Chat patterns | PASS | `ChatBubble`, `Composer`, `NextActionCard`, `CrisisPanel`, `lib/markdown.tsx` + tests |
| 07.5 Commerce and gating | PASS | `PricingCard`, `LockedOverlay`, `UpgradePrompt`, `UsageMeter` + tests |
| 07.6 Media, stepper, quote and share | PASS | `VideoPlayer`, `Stepper`, `QuoteCard`, `ShareCard` + tests |
| 07.7 Page sections | PASS | 15 files in `packages/ui/src/sections` with tests |
| 07.8 Styleguide sections | PASS | Learning, Missions and habits, Trackers and tools, Chat, Pricing and gating, Media and quotes, Page sections; key screenshots `section-*` |
| AC1 every component exists, is exported and is shown in every state | PASS | `packages/ui/src/index.ts` exports; styleguide sections; SiteHeader/SiteFooter are Part 09 by BUILD_PLAN §5.4 |
| AC2 MissionCard and HabitTick keyboard operable, announce state, correct labels | PASS | `MissionCard.test.tsx` (Enter, status text, focus to Undo); `HabitTick.test.tsx` (aria-pressed, label, Space) |
| AC3 HabitGrid table with headers; arrow keys move focus | PASS | `HabitGrid.test.tsx`; e2e "the habit grid moves focus with the arrow keys" |
| AC4 LockedOverlay content inert; CTA focusable | PASS | `LockedOverlay.test.tsx` (inert attribute); e2e "a locked preview can't be focused" |
| AC5 ChatBubble never renders raw HTML | PASS | `ChatBubble.test.tsx`, `markdown.test.tsx` (script and `javascript:` links); e2e |
| AC6 CrisisPanel alert, tel: links, no animation, no dismiss | PASS | `CrisisPanel.test.tsx` |
| AC7 TestimonialStrip empty renders nothing | PASS | `TestimonialStrip.test.tsx` |
| AC8 EmailCaptureForm field error, loading, polite success and error | PASS | `EmailCaptureForm.test.tsx` |
| AC9 no horizontal scroll at 375; ComparisonTable scrolls in its own box | PASS | overflow 0 at 375/768/1280 in both themes; e2e comparison test |
| AC10 axe passes on /styleguide in both themes | PASS | `tests/a11y/sweep.spec.ts` |

**Search of changed files:** no `TODO`, `FIXME`, `XXX`, lorem, "coming soon", `any`, `as unknown as`, `@ts-ignore`, `console.log`, `.only` or `.skip`. knip: clean. Nothing unfinished is hidden in code. The follow-ups below are in the checklist.

## Check 3: Experience audit

Screenshots: `pnpm screenshots -- --part 07 --routes /styleguide` at 375, 768 and 1280 in dark and light, with `console.json` `[]`. The key set has the full styleguide at 375 dark and 1280 light, plus close-ups of the seven new sections in both combinations (`section-*`). I looked at every new section at 375 and 1280 in both themes.

- **Keyboard:** a focus walk through the seven new sections found 88 stops at 375 and 1280 in both themes, all with a visible focus indicator and every target at least 24 px. Text fields draw the ring on their field box (Part 04 design), and the video's native controls draw their own.
- **States:** every state listed in the prompt is on the page, including chat streaming, error and limit; composer disabled; ended and unavailable video; generating share card; current plan; and the empty habit, mission and calculator states.
- **Console:** no errors or warnings.
- **Copy:** brand voice, typographic apostrophes, no lorem. Testimonials are labelled "Sample"; the crisis panel is labelled "Draft — Gibson to review".
- **Reduced motion:** honoured. The mission check and habit tick appear at once (e2e), and the caret is still.

### Part-specific check: full styleguide review (last design-system part)

I reviewed the whole styleguide at 375, 768 and 1280 in both themes for consistency:

- **Radius:** cards and panels use `rounded-lg` (12 px), controls `rounded-md` and chips/pills `rounded-full` throughout. No inconsistency.
- **Card padding:** patterns use `p-4 md:p-5`; PricingCard, CTASection and CrisisPanel use `p-5 md:p-6` (deliberately larger hero-type surfaces). Consistent within each group.
- **Type:** card titles are `text-h4` (compact cards `text-body`), section headings h2, pattern headings h3. Overlines use `text-overline text-accent-text` everywhere.
- **Fixed during review:**
  - The locked overlay clipping.
  - The chat empty bubble and caret placement.
  - The fading deleting row.
  - The non-sticky habit names in month view.
  - The Part 06 link pattern: StatTile now uses `AppLink` like every new card.
- **Bronze graphics:** the habit tick, progress fills, rank and share-card outlines use `accent-graphic` (3:1 minimum, Part 06). Text on bronze uses `on-accent` or `bg` and was checked by axe.

## Known limits and follow-ups (each in docs/CHECKLIST.md)

- **Part 09:** wire `LinkProvider` to Next's `<Link>` in the root layout, so pattern links navigate on the client. Noted on 09.1.
- **Part 08:** move the helpline list into `packages/core/src/ai/crisis-resources.ts` (already in Part 08's scope) and point the styleguide at it.
- **Part 55:** replace the VideoPlayer shell with the Mux player for HLS outside Safari (already in Part 55's scope).
- **Part 52:** Gibson writes or approves the final crisis message (already 52.x and 62.4).
- **Screenshots:** the full styleguide key images are now about 2–2.7 MB each. Later parts shoot their own routes, so this won't grow per part.
