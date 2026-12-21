// ESLint flat config for React code (packages/ui and apps/web).
// Adds React, the Rules of Hooks and jsx-a11y in strict mode.
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";
import { createRequire } from "node:module";
import { join } from "node:path";
import { baseConfig } from "./base.js";

// eslint-plugin-react's "detect" setting calls context.getFilename(), which ESLint 10
// removed. Read the React version of the package being linted instead (docs/QUESTIONS.md Q52).
function reactVersion() {
  const require = createRequire(join(process.cwd(), "package.json"));
  try {
    /** @type {{ version: string }} */
    const pkg = require("react/package.json");
    return pkg.version;
  } catch {
    throw new Error(
      `@bam/config/eslint/react: cannot resolve "react" from ${process.cwd()}. ` +
        "Run ESLint from a package that depends on react.",
    );
  }
}

// A hex colour (#rgb, #rgba, #rrggbb, #rrggbbaa) or an rgb()/rgba() call inside a string.
const RAW_HEX = String.raw`/(^|[^\w&])#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/`;
const RAW_RGB = String.raw`/\brgba?\(/`;
const RAW_COLOR_MESSAGE =
  "Raw colour value. Use a design token class (bg-surface, text-text-muted ...) or a value from @bam/ui/tokens.";

/** @type {import("typescript-eslint").ConfigArray} */
export const reactConfig = tseslint.config(
  ...baseConfig,
  {
    files: ["**/*.{ts,tsx}"],
    ...react.configs.flat.recommended,
    ...react.configs.flat["jsx-runtime"],
    plugins: {
      react,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
    },
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: { ...globals.browser },
    },
    settings: {
      react: { version: reactVersion() },
    },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.strict.rules,
      "react/prop-types": "off",
      // These two rules call context APIs that ESLint 10 removed; keep them off (Q52).
      "react/forward-ref-uses-ref": "off",
      "react/jsx-filename-extension": "off",
      // Scrollable regions must be keyboard-reachable (axe scrollable-region-focusable, WCAG
      // 2.1.1), so a tabIndex on role="region" is allowed alongside tab panels.
      "jsx-a11y/no-noninteractive-tabindex": [
        "error",
        { tags: [], roles: ["tabpanel", "region"], allowExpressionValues: true },
      ],
    },
  },
  {
    // Components use design tokens, never raw colours (docs/BUILD_PLAN.md §6). Token values
    // live in packages/ui/src/tokens/tokens.ts and the generated theme.css, which are not .tsx.
    files: ["**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${RAW_HEX}]`, message: RAW_COLOR_MESSAGE },
        { selector: `TemplateElement[value.raw=${RAW_HEX}]`, message: RAW_COLOR_MESSAGE },
        { selector: `Literal[value=${RAW_RGB}]`, message: RAW_COLOR_MESSAGE },
        { selector: `TemplateElement[value.raw=${RAW_RGB}]`, message: RAW_COLOR_MESSAGE },
      ],
    },
  },
);
