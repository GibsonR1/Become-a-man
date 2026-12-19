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

/** @type {import("typescript-eslint").ConfigArray} */
export const reactConfig = tseslint.config(...baseConfig, {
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
  },
});

export default reactConfig;
