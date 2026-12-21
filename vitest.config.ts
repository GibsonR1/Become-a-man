import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const domSetup = fileURLToPath(new URL("./packages/config/vitest/setup-dom.ts", import.meta.url));
const webRoot = fileURLToPath(new URL("./apps/web", import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "core",
          root: "./packages/core",
          environment: "node",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "scripts",
          root: "./scripts",
          environment: "node",
          include: ["**/*.test.mjs"],
        },
      },
      {
        test: {
          name: "db",
          root: "./packages/db",
          environment: "node",
          include: ["src/**/*.test.ts"],
          exclude: ["src/contract/**"],
        },
      },
      {
        // Repository contract suites (docs/BUILD_PLAN.md §8 point 10): `pnpm test:contract`.
        test: {
          name: "contract",
          root: "./packages/db",
          environment: "node",
          include: ["src/contract/**/*.contract.test.ts"],
        },
      },
      {
        plugins: [react()],
        test: {
          name: "ui",
          root: "./packages/ui",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
          setupFiles: [domSetup],
        },
      },
      {
        plugins: [react()],
        resolve: {
          alias: { "@": webRoot },
        },
        test: {
          name: "web",
          root: "./apps/web",
          environment: "jsdom",
          include: ["{app,features,components,lib}/**/*.test.{ts,tsx}"],
          setupFiles: [domSetup],
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: [
        "packages/*/src/**/*.{ts,tsx}",
        "apps/web/{app,features,components,lib}/**/*.{ts,tsx}",
      ],
      exclude: ["**/*.test.{ts,tsx}", "**/index.ts", "**/*.d.ts"],
      reporter: ["text-summary"],
      thresholds: {
        // Core logic must stay at or above 90% line coverage (docs/BUILD_PLAN.md §10).
        // UI and web coverage are reported, not enforced.
        "packages/core/src/**": { lines: 90 },
      },
    },
  },
});
