// Rules for scripts/audit-code.mjs (Check 2). Each rule matches one line of source.
// The patterns are assembled from pieces so this file does not match its own rules.

/** @param {...string} parts */
const word = (...parts) => parts.join("");

/**
 * @typedef {{ id: string, message: string, test: (line: string, file: string) => boolean }} AuditRule
 * @typedef {{ file: string, line: number, rule: string, message: string, text: string }} AuditHit
 */

/** @type {readonly AuditRule[]} */
const AUDIT_RULES = [
  {
    id: "todo",
    message: "unfinished-work marker: track it in docs/CHECKLIST.md instead",
    test: (line) =>
      new RegExp(`\\b(${word("TO", "DO")}|${word("FIX", "ME")}|${word("X", "XX")})\\b`).test(line),
  },
  {
    id: "lorem",
    message: "placeholder text",
    test: (line) => new RegExp(word("lorem", "\\s+", "ipsum"), "i").test(line),
  },
  {
    id: "coming-soon",
    message: 'unflagged "coming soon" in UI: put it behind a feature flag (data-flag=)',
    test: (line, file) =>
      file.endsWith(".tsx") &&
      new RegExp(word("coming", "\\s+", "soon"), "i").test(line) &&
      !line.includes("data-flag="),
  },
  {
    id: "any",
    message: "explicit any type",
    test: (line) =>
      new RegExp(word(":\\s*", "any", "\\b|\\bas\\s+", "any", "\\b|<", "any", ">")).test(line),
  },
  {
    id: "console-log",
    message: "console.log left in code",
    test: (line) => new RegExp(word("console", "\\.", "log", "\\s*\\(")).test(line),
  },
  {
    id: "ts-ignore",
    message: "TypeScript error suppressed",
    test: (line) => new RegExp(word("@ts-", "ignore", "\\b")).test(line),
  },
  {
    id: "ts-expect-error",
    message: "@ts-expect-error needs a reason after it",
    test: (line) => new RegExp(word("@ts-", "expect-error", "\\s*(\\*/)?\\s*$")).test(line),
  },
  {
    id: "only",
    message: "focused test (.only) would skip the rest of the suite",
    test: (line) => new RegExp(word("\\b(test|it|describe)\\.", "only", "\\s*\\(")).test(line),
  },
  {
    id: "skip",
    message: "skipped test",
    test: (line) => new RegExp(word("\\.", "skip", "\\s*\\(")).test(line),
  },
];

/**
 * Check one file's text against every rule.
 * @param {string} file path used in the report
 * @param {string} text file contents
 * @returns {AuditHit[]}
 */
export function auditText(file, text) {
  /** @type {AuditHit[]} */
  const hits = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of AUDIT_RULES) {
      if (rule.test(line, file)) {
        hits.push({
          file,
          line: index + 1,
          rule: rule.id,
          message: rule.message,
          text: line.trim(),
        });
      }
    }
  });
  return hits;
}
