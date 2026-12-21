#!/usr/bin/env node
// Check 1 of the triple-check: runs every automated gate in order and stops at the first
// failure, then prints a summary table. In this cloud container run it as:
//   PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm verify

import { spawn } from "node:child_process";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

/** @type {readonly { name: string, script: string }[]} */
const STEPS = [
  { name: "typecheck", script: "typecheck" },
  { name: "lint", script: "lint" },
  { name: "format", script: "format:check" },
  { name: "test", script: "test" },
  { name: "build", script: "build" },
  { name: "e2e (incl. a11y)", script: "e2e" },
  { name: "audit:code", script: "audit:code" },
];

/**
 * @param {string} script
 * @returns {Promise<number>} exit code
 */
function runScript(script) {
  return new Promise((resolveCode) => {
    const child = spawn("pnpm", ["run", script], { cwd: ROOT, stdio: "inherit" });
    child.on("exit", (code, signal) => {
      resolveCode(code ?? (signal ? 1 : 0));
    });
  });
}

/** @param {number} ms */
function seconds(ms) {
  return `${(ms / 1000).toFixed(1)}s`;
}

/** @type {{ name: string, result: string, time: string }[]} */
const rows = [];
let failed = false;

for (const step of STEPS) {
  if (failed) {
    rows.push({ name: step.name, result: "not run", time: "" });
    continue;
  }
  process.stdout.write(`\n=== verify: ${step.name} (pnpm ${step.script}) ===\n`);
  const started = Date.now();
  const code = await runScript(step.script);
  const time = seconds(Date.now() - started);
  if (code === 0) {
    rows.push({ name: step.name, result: "PASS", time });
  } else {
    rows.push({ name: step.name, result: `FAIL (exit ${String(code)})`, time });
    failed = true;
  }
}

const nameWidth = Math.max(4, ...rows.map((row) => row.name.length));
const resultWidth = Math.max(6, ...rows.map((row) => row.result.length));
const line = `+-${"-".repeat(nameWidth)}-+-${"-".repeat(resultWidth)}-+---------+`;
const lines = [
  line,
  `| ${"Step".padEnd(nameWidth)} | ${"Result".padEnd(resultWidth)} | Time    |`,
  line,
  ...rows.map(
    (row) =>
      `| ${row.name.padEnd(nameWidth)} | ${row.result.padEnd(resultWidth)} | ${row.time.padStart(7)} |`,
  ),
  line,
];
process.stdout.write(`\n${lines.join("\n")}\n`);
process.stdout.write(failed ? "verify: FAILED\n" : "verify: all checks passed\n");
process.exit(failed ? 1 : 0);
