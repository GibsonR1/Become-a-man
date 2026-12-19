#!/usr/bin/env node
// Runs the Playwright suite in e2e/ with trace off and forwards any extra arguments.
//   pnpm e2e                      the whole suite
//   pnpm e2e -- --grep @part17    one part (pnpm passes the "--" through; it is dropped here)
//   pnpm e2e:a11y                 only the @a11y tests

import { spawn } from "node:child_process";
import { resolve } from "node:path";

const args = process.argv.slice(2);
if (args[0] === "--") args.shift();

const child = spawn("pnpm", ["exec", "playwright", "test", "--trace", "off", ...args], {
  cwd: resolve(import.meta.dirname, "..", "e2e"),
  stdio: "inherit",
});
child.on("exit", (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0));
});
