// ESLint flat config for the Next.js app: the React config plus Next's
// Core Web Vitals rules from eslint-config-next.
import nextPlugin from "@next/eslint-plugin-next";
import tseslint from "typescript-eslint";
import { reactConfig } from "./react.js";

/** @type {import("typescript-eslint").ConfigArray} */
export const nextConfig = tseslint.config(...reactConfig, {
  files: ["**/*.{ts,tsx,js,mjs}"],
  plugins: {
    "@next/next": nextPlugin,
  },
  rules: {
    ...nextPlugin.configs.recommended.rules,
    ...nextPlugin.configs["core-web-vitals"].rules,
  },
});

export default nextConfig;
