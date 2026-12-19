#!/usr/bin/env node
// Check 2 code audit: scans apps/, packages/, e2e/ and scripts/ for unfinished work,
// placeholders, explicit any, console.log, suppressed type errors and focused or skipped
// tests (rules in scripts/lib/audit-rules.mjs). Prints file:line for every hit and exits 1.

import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { auditText } from "./lib/audit-rules.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const SCAN_DIRS = ["apps", "packages", "e2e", "scripts"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css"]);
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".turbo",
  "dist",
  "coverage",
  "playwright-report",
  "test-results",
]);
// Generated files: not ours to edit.
const SKIP_FILES = new Set(["next-env.d.ts"]);

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(join(dir, entry.name));
    } else if (
      !SKIP_FILES.has(entry.name) &&
      EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf(".")))
    ) {
      yield join(dir, entry.name);
    }
  }
}

let files = 0;
const hits = [];
for (const dir of SCAN_DIRS) {
  for await (const file of walk(join(ROOT, dir))) {
    files += 1;
    hits.push(...auditText(relative(ROOT, file), await readFile(file, "utf8")));
  }
}

for (const hit of hits) {
  process.stdout.write(
    `${hit.file}:${String(hit.line)}  ${hit.rule}  ${hit.message}\n    ${hit.text}\n`,
  );
}
process.stdout.write(
  `audit:code: ${String(files)} files scanned, ${String(hits.length)} problems\n`,
);
process.exit(hits.length > 0 ? 1 : 0);
