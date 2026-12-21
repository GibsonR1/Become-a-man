# Part 04 report: Form and basic primitives

Date: 2026-12-19 · Stage B Design system · Result: **done, all three checks pass**

## Summary

All 22 primitives from BUILD_PLAN §5.1 are in `packages/ui/src/primitives`, built on Radix (`radix-ui` 1.9.1) and cmdk 1.1.1 in the shadcn/ui pattern and restyled to our tokens. Each has a component test file and a `/styleguide` section.

| Group | Components |
| --- | --- |
| Actions | Button, IconButton, TextLink |
| Text inputs | Input (text, email, password with show/hide, number, search with clear; prefix and suffix), Textarea (auto-grow, count), FormField, Label |
| Choices | Select, Combobox (single and multi with chips, "Add your own", empty and loading), Checkbox (with indeterminate), RadioGroup (list and card), Switch, Slider (marks, value label), RatingScale (1 to 10, compact and large) |
| Display | Badge (6 tones × solid and soft), Avatar (xs to xl, rank ring, initials), Tooltip, Skeleton (4 shapes), Spinner, Kbd, VisuallyHidden, SkipLink |

Other pieces:
- **Forms:** `FormField` wires every control through a small context. It sets the id, `aria-describedby` (hint and error), `aria-invalid` and `aria-required`, and announces errors through a polite live region that stays mounted.
- **Token aliases:** `shadcnAliases` and `DISABLED_OPACITY` were added to tokens.ts, and `theme.css` now generates the alias variables.
- **Exports:** an explicit `@bam/ui` export map, plus `@bam/ui/primitives/*` subpaths for tree-shaking.
- **Styleguide:** sections for buttons, icon buttons, links, text inputs, choices and display. Each shows every variant and state and has a "Use / Avoid" note.

### Decisions

1. **shadcn source (new Q55).** The shadcn registry host `ui.shadcn.com` is blocked in this environment, so the CLI cannot fetch components.
   - I fetched the official component sources from the shadcn-ui/ui GitHub repository at commit `b37b8de` (`raw.githubusercontent.com` is allowed) and wrote our primitives from them, restyled to our tokens.
   - `components.json` is configured for the monorepo, so the CLI works once the host is allowed.
   - shadcn's colour names are aliases of our tokens, generated from tokens.ts (one source). The names that clash with ours (`accent`, `border`) keep our meaning.
2. **Forced states for the styleguide.** Tailwind's own `hover:`, `active:` and `focus-visible:` variants are extended (in `globals.css`) to also match `[data-force-state~="hover|active|focus"]`. Every component supports forced states with no extra classes.
3. **Disabled means `aria-disabled`.** Disabled buttons use `aria-disabled` instead of the `disabled` attribute, so screen-reader users can still find them. The click handler blocks the action, including form submission.
   - The opacity is **0.7** (`DISABLED_OPACITY`). I measured it: 0.6 drops light-theme primary button text to 2.5:1, while 0.7 keeps every button variant at 3:1 or more in both themes. A unit test proves it.
   - Disabled inputs fall below 3:1 at this opacity, which WCAG allows for inactive controls.
4. **Loading buttons keep their label rendered but transparent,** so the width doesn't change and the accessible name stays. The spinner is decorative, and the button carries `aria-busy`.
5. **IconButton has md (44 px) and lg (52 px) only,** following the "minimum target 44×44" rule. A small icon button would fall below it.
6. **Checkbox and radio are 24 px; the Switch is 48×28.** Each is at least 24 px (WCAG 2.5.8), and the label is clickable, which enlarges the target.
7. **RatingScale** is one Tab stop; arrow keys, Home and End select. The end buttons are named "1, Weak" and "10, Strong", so the visible end words reach screen readers. Large size shows two rows of 5 on phones and one row of 10 from 768 px.
8. **"(required)" and "(opens in a new tab)" use a separate space text node.** A leading space inside the span is trimmed by accessible-name computation, which gave names like "Email(required)".
9. **jsdom test setup.** The shared jsdom setup adds stand-ins for `hasPointerCapture`, `scrollIntoView` and `ResizeObserver`, which jsdom lacks but Radix and cmdk call. They have no effect in real browsers.

### Bugs found and fixed during the checks

- **Field background.** Password, search and number fields showed the read-only background. `has-[:read-only]` matched the buttons and spans inside the field, which CSS treats as `:read-only`. Now only `input[readonly]` and `textarea[readonly]` match, and the disabled style likewise matches only disabled fields.
- **Avatar initials flashed in.** With no photo, the initials appeared a tick late (`delayMs: 0`). They now render at once.
- **SkipLink padding.** Its padding classes overrode `sr-only`, so the hidden link was a 32×24 clipped box. The padding now applies only on focus.
- **Loading example markup.** The styleguide's loading example used `aria-label` on a plain `div`, which axe flags. It is now a labelled `role="group"` with `aria-busy`.
- **Misleading copy.** A hint on the Email field promised an error that the field doesn't produce; I changed it.
- **Test bugs:** a RadioGroup test pressed and released arrows instantly, but Radix selects while the key is held, so the test now holds the key like a person does. The tooltip e2e test ran into Radix closing tooltips on a scroll event that arrives a frame late. The test now waits for scroll events before tabbing, and it passed 8 of 8 runs.

## Check 1: Automated (final run: clean caches, frozen install)

```
+------------------+--------+---------+
| Step             | Result | Time    |
+------------------+--------+---------+
| typecheck        | PASS   |    3.0s |
| lint             | PASS   |    6.2s |
| format           | PASS   |    1.4s |
| test             | PASS   |    9.2s |
| build            | PASS   |    3.1s |
| e2e (incl. a11y) | PASS   |    8.7s |
| audit:code       | PASS   |    0.8s |
+------------------+--------+---------+
```

- **Tests:** 148/148 in 34 files: core 18, db 1, scripts 8, ui 106, web 15. Core coverage is 100%.
- **e2e:** 19/19, including `pnpm e2e:a11y` 6/6.
- **Audit:** 128 files scanned with 0 problems, and knip is clean.
- **Install and dependencies:** the frozen install and peers check are clean, and `pnpm audit` found no known vulnerabilities.

## Check 2: Spec audit

| ID | Result | Evidence |
| --- | --- | --- |
| 04.1 | PASS | `radix-ui`, `class-variance-authority`, `cmdk` installed; `packages/ui/components.json`, `apps/web/components.json`; `shadcnAliases` in tokens.ts produce `--color-primary` etc. in theme.css; no unused shadcn colours; Q55 |
| 04.2 | PASS | `Button.tsx` (5 variants, sm 36 / md 44 / lg 52, loading, icons, asChild, fullWidth, active scale with reduced-motion off, aria-disabled); `IconButton.tsx` (required label, tooltip, ≥44); `Button.test.tsx` 11 tests, `IconButton.test.tsx` 2 |
| 04.3 | PASS | `Input.tsx` (5 types incl. password toggle and search clear, invalid, prefix/suffix), `Textarea.tsx` (autoGrow, count, 90% announcement), `FormField.tsx` + `form-field-context.ts`, `Label.tsx`; tests: Input 6, Textarea 3, FormField/Label 5 |
| 04.4 | PASS | `Select.tsx`, `Combobox.tsx`, `Checkbox.tsx`, `RadioGroup.tsx`, `Switch.tsx`, `Slider.tsx`, `RatingScale.tsx`; tests: Select 3, Combobox 6, Checkbox 3, RadioGroup 2, Switch 2, Slider 1, RatingScale 3 |
| 04.5 | PASS | `Badge.tsx`, `Avatar.tsx`, `Tooltip.tsx`, `Skeleton.tsx`, `Spinner.tsx`, `Kbd.tsx`, `VisuallyHidden.tsx`, `SkipLink.tsx`; tests: Badge 12, Avatar 7, Tooltip 2, DisplayPrimitives 10, TextLink 5 |
| 04.6 | PASS | `apps/web/features/styleguide/components/{ActionsSection,FormsSection,DisplaySection,Usage}.tsx`; button matrix 5 variants × 6 states; inputs with default, focus, disabled, read-only and invalid; choices with open/closed, disabled, invalid, empty and loading; every section has a Use/Avoid note |
| 04.7 | PASS | `packages/ui/src/index.ts` explicit exports with props types; `exports` adds `./primitives/*` and `./lib/cn` |
| AC1 | PASS | All 22 components in `src/primitives`, exported, on the styleguide |
| AC2 | PASS | e2e "form controls work by keyboard alone" (text, password toggle, Select with Enter/arrows/Esc, Combobox type + pick + chip removal, Checkbox and Switch with Space, RadioGroup arrows, RatingScale arrows, Slider End, Tooltip focus + Esc); component tests cover the same per primitive |
| AC3 | PASS | axe on `/styleguide` dark and light: 0 violations (includes invalid and disabled samples); icon-only controls named (IconButton label, password and clear buttons, chip remove buttons) |
| AC4 | PASS | `Button.test.tsx`: loading sets `aria-busy`, keeps the label rendered (opacity-0, same width), and does not call onClick |
| AC5 | PASS | `FormField.test.tsx` and `Input.test.tsx`: `toHaveAccessibleDescription` with hint + error; the live region stays mounted and fills with the error |
| AC6 | PASS | e2e "touch targets": every visible control at 375 px is ≥24×24 (sentence links exempt, sr-only excluded and measured on focus); 9 primary controls ≥44 px |
| AC7 | PASS | Contrast from Part 03 tokens; input boundary uses `border-input` (3.0–4.0:1); disabled 0.7 keeps buttons ≥3:1 (unit test) |
| AC8 | PASS | Lint rule passes over every new file; no raw colours |

**Search:** `audit:code` found 0 problems in 128 files. knip is clean.

## Check 3: Experience audit

- **Screenshots:** `pnpm screenshots -- --part 04 --routes /styleguide` wrote 6 PNGs and 2 JPEGs (`key/styleguide__guest__default__375__dark.jpg`, `…1280__light.jpg`), and `console.json` is `[]`.
- **Viewed:**
  - At 1280 light: the button matrix (forced hover, focus and active look right), links, text inputs (after the background fix), choices (Select, Combobox chips, checkboxes, switches, radio list and cards, rating scales) and the display section (badges, avatars, tooltip, skeletons).
  - At 375 dark: the button matrix wraps into two columns, text inputs and choices are single-column, and nothing is clipped.
- **Part-specific check:** I tabbed through the whole styleguide at 375 (dark) and 1280 (light) with a script. Every tab stop has a visible focus indicator (a 2 px outline on the control or its field box). None is covered or off-screen, and there are no sticky elements, so nothing hides focus. No console errors.
- **web-design-guidelines review:**
  - Icon-only buttons have labels, and form controls have labels.
  - `autocomplete` is set on the name, email and password samples.
  - Errors appear inline, say how to fix the problem, and are announced.
  - Placeholders end with "…".
  - There is no `transition: all` and no `outline-none` without a replacement.
  - Reduced motion is honoured (button press scale, skeleton pulse, spinner).
- **Regression:** home, not-found and token sections are unchanged. The full suite is green.

## Known limits and follow-ups

- **shadcn CLI:** it can't run here while `ui.shadcn.com` is blocked (Q55). Components are maintained as our own source, which is the shadcn model anyway.
- **Disabled controls are exempt from contrast:** below 3:1 for inputs at 0.7 opacity, which WCAG allows.
