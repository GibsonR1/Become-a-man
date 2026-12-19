// ESLint flat config for Node.js tooling (root scripts, Vitest config).
import globals from "globals";
import tseslint from "typescript-eslint";
import { baseConfig } from "./base.js";

/** @type {import("typescript-eslint").ConfigArray} */
export const nodeConfig = tseslint.config(...baseConfig, {
  languageOptions: {
    globals: { ...globals.node },
  },
});
