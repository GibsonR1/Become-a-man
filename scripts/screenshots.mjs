#!/usr/bin/env node
// Check 3 screenshots: every route of a part at 375, 768 and 1280 px, in dark and light.
//
//   pnpm screenshots -- --part 17 [--routes /app,/app/learn] [--personas core,pro]
//                       [--scenarios default,empty] [--base-url http://localhost:3000]
//
// Full PNGs go to docs/reports/screenshots/part-NN/full/ (gitignored) and the key set
// (375 dark, 1280 light) as JPEG to key/ (committed, docs/QUESTIONS.md Q43). Browser console
// errors, uncaught page errors and failed requests go to console.json; any of them makes the
// script exit with code 1. Without --base-url it builds the web app and serves it on port 3101.
// A part that owns no routes gets every registered route, as a regression set.

import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { PERSONA_COOKIE, SCENARIO_COOKIE, SESSION_COOKIE } from "../e2e/utils/mock-session.ts";
import { THEME_STORAGE_KEY } from "../packages/core/src/constants/theme.ts";
import { ROUTES, routeSlug } from "../e2e/utils/routes.ts";

const WIDTHS = [375, 768, 1280];
const THEMES = /** @type {const} */ (["dark", "light"]);
const KEY_SHOTS = new Set(["375:dark", "1280:light"]);
const HEIGHT = 900;
const OWN_PORT = 3101;
const ROOT = resolve(import.meta.dirname, "..");

// `pnpm screenshots -- --part 02` passes the "--" through; drop it.
const argv = process.argv.slice(2);
if (argv[0] === "--") argv.shift();

const { values } = parseArgs({
  args: argv,
  options: {
    part: { type: "string" },
    routes: { type: "string" },
    personas: { type: "string" },
    scenarios: { type: "string" },
    "base-url": { type: "string" },
  },
  allowPositionals: true,
});

/** @param {string | undefined} value */
function list(value) {
  return value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : undefined;
}

/**
 * @param {string} message
 * @returns {never}
 */
function fail(message) {
  process.stderr.write(`screenshots: ${message}\n`);
  process.exit(2);
}

const part = values.part?.padStart(2, "0");
if (!part || !/^\d{2}$/.test(part)) fail("pass --part NN, for example --part 17");

const requestedRoutes = list(values.routes);
let routes = requestedRoutes
  ? requestedRoutes.map(
      (path) =>
        ROUTES.find((route) => route.path === path) ??
        fail(`${path} is not in e2e/utils/routes.ts`),
    )
  : ROUTES.filter((route) => route.part === part);
if (routes.length === 0) {
  // A part with no routes of its own (tooling, schema, wiring) gets a regression set of every route.
  process.stdout.write(
    `screenshots: part ${part} owns no routes; shooting every registered route as a regression set\n`,
  );
  routes = [...ROUTES];
}

/**
 * Run a command and resolve when it exits with code 0.
 * @param {string} command
 * @param {string[]} args
 */
function run(command, args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd: ROOT, stdio: "inherit" });
    child.on("exit", (code) => {
      if (code === 0) resolvePromise(undefined);
      else reject(new Error(`${command} ${args.join(" ")} exited with code ${String(code)}`));
    });
  });
}

/** @param {string} url */
async function waitForServer(url) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  }
  throw new Error(`server at ${url} did not start`);
}

/** @type {import("node:child_process").ChildProcess | undefined} */
let server;
const baseURL = values["base-url"] ?? `http://localhost:${String(OWN_PORT)}`;
if (!values["base-url"]) {
  // A server left over from an earlier run would answer instead of the fresh build.
  const stale = await fetch(baseURL).then(
    () => true,
    () => false,
  );
  if (stale) {
    fail(
      `port ${String(OWN_PORT)} is in use; stop the old server (pgrep -f next-server) and retry`,
    );
  }
  await run("pnpm", [
    "exec",
    "turbo",
    "run",
    "build",
    "--filter=@bam/web",
    "--output-logs=errors-only",
  ]);
  server = spawn(
    "pnpm",
    ["--filter", "@bam/web", "exec", "next", "start", "--port", String(OWN_PORT)],
    {
      cwd: ROOT,
      stdio: "ignore",
      detached: true,
      env: { ...process.env, DATA_SOURCE: "mock", STYLEGUIDE_PUBLIC: "true" },
    },
  );
  if (server.pid === undefined) fail("could not start the web server");
  await waitForServer(baseURL);
}

/** Stops the server this script started, if it is still running. */
function stopServer() {
  if (!server?.pid || server.exitCode !== null) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ESRCH")) throw error;
  }
}

const outDir = join(ROOT, "docs", "reports", "screenshots", `part-${part}`);
await rm(join(outDir, "full"), { recursive: true, force: true });
await rm(join(outDir, "key"), { recursive: true, force: true });
await mkdir(join(outDir, "full"), { recursive: true });
await mkdir(join(outDir, "key"), { recursive: true });

/** @type {{ shot: string, problem: string }[]} */
const problems = [];
/**
 * Console errors the `error` scenario causes by design; listed in console.json, not failures.
 * @type {{ shot: string, problem: string }[]}
 */
const expected = [];
const SIMULATED_SERVER_ERROR = /Minified React error #441;/;
const written = { full: 0, key: 0 };
/** @type {import("@playwright/test").Browser | undefined} */
let browser;

try {
  const executablePath = process.env.PW_CHROMIUM_PATH;
  browser = await chromium.launch(executablePath ? { executablePath } : {});
  for (const route of routes) {
    // Member routes default to the core persona and admin routes to admin (as in the a11y sweep).
    const fallback =
      route.auth === "admin" ? ["admin"] : route.auth === "member" ? ["core"] : ["guest"];
    const personas = list(values.personas) ?? route.personas ?? fallback;
    const scenarios = list(values.scenarios) ?? route.scenarios ?? ["default"];
    for (const persona of personas) {
      for (const scenario of scenarios) {
        for (const width of WIDTHS) {
          for (const theme of THEMES) {
            const shot = `${routeSlug(route.path)}__${persona}__${scenario}__${String(width)}__${theme}`;
            const context = await browser.newContext({
              viewport: { width, height: HEIGHT },
              deviceScaleFactor: 1,
              colorScheme: theme,
              reducedMotion: "reduce",
            });
            /** @type {{ name: string, value: string, url: string }[]} */
            const cookies = [
              {
                name: SESSION_COOKIE,
                value: `shots-${shot.replace(/[^a-zA-Z0-9_-]/g, "-")}`.slice(0, 64),
                url: baseURL,
              },
            ];
            if (persona !== "guest")
              cookies.push({ name: PERSONA_COOKIE, value: persona, url: baseURL });
            if (scenario !== "default")
              cookies.push({ name: SCENARIO_COOKIE, value: scenario, url: baseURL });
            await context.addCookies(cookies);
            await context.addInitScript(
              ({ key, value }) => {
                globalThis.localStorage.setItem(key, value);
              },
              { key: THEME_STORAGE_KEY, value: theme },
            );

            const page = await context.newPage();
            page.on("console", (message) => {
              if (message.type() !== "error") return;
              const text = message.text();
              // The `error` scenario makes every data read fail on purpose, and React logs that
              // server error in production builds as #441. Anything else still counts.
              if (scenario === "error" && SIMULATED_SERVER_ERROR.test(text)) {
                expected.push({ shot, problem: `console error: ${text}` });
                return;
              }
              problems.push({ shot, problem: `console error: ${text}` });
            });
            page.on("pageerror", (error) => {
              problems.push({ shot, problem: `page error: ${error.message}` });
            });
            page.on("response", (response) => {
              if (response.status() >= 400)
                problems.push({
                  shot,
                  problem: `HTTP ${String(response.status())} ${response.url()}`,
                });
            });

            await page.goto(new URL(route.path, baseURL).toString(), { waitUntil: "networkidle" });
            await page.screenshot({ path: join(outDir, "full", `${shot}.png`), fullPage: true });
            written.full += 1;
            if (KEY_SHOTS.has(`${String(width)}:${theme}`)) {
              await page.screenshot({
                path: join(outDir, "key", `${shot}.jpg`),
                fullPage: true,
                type: "jpeg",
                quality: 70,
              });
              written.key += 1;
            }
            await context.close();
          }
        }
      }
    }
  }
} finally {
  await browser?.close();
  stopServer();
}

await writeFile(
  join(outDir, "console.json"),
  `${JSON.stringify({ problems, expectedFromErrorScenario: expected }, null, 2)}\n`,
);
process.stdout.write(
  `screenshots: ${String(written.full)} PNG in ${join(outDir, "full")}, ${String(written.key)} JPEG in ${join(outDir, "key")}\n`,
);
if (problems.length > 0) {
  process.stderr.write(
    `screenshots: ${String(problems.length)} console or network problems, see ${join(outDir, "console.json")}\n`,
  );
  process.exit(1);
}
