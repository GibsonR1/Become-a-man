import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${String(PORT)}`;
const isCI = Boolean(process.env.CI);
// This cloud container ships its own Chromium; CI installs Playwright's (docs/BUILD_PLAN.md §2).
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: isCI ? 1 : 0,
  // A test that only passes on retry is still a failure in our protocol.
  failOnFlakyTests: isCI,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "off",
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Set E2E_BASE_URL to test an already running deployment instead (for example a preview URL).
  webServer: process.env.E2E_BASE_URL
    ? []
    : {
        // Build (a turbo cache hit when nothing changed), then serve the production build.
        command: `pnpm exec turbo run build --filter=@bam/web --output-logs=errors-only && pnpm --filter @bam/web exec next start --port ${String(PORT)}`,
        cwd: "..",
        url: baseURL,
        env: { DATA_SOURCE: "mock", STYLEGUIDE_PUBLIC: "true" },
        // Never reuse a server already on the port: it could be serving an old build.
        reuseExistingServer: false,
        timeout: 180_000,
        stdout: "ignore",
        stderr: "pipe",
      },
});
