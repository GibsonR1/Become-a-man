import { describe, expect, it } from "vitest";
import { auditText } from "./audit-rules.mjs";

// Fixtures are assembled from pieces so this test file passes the audit itself.
/** @param {...string} parts */
const j = (...parts) => parts.join("");

/** @param {string} file @param {string} text */
const rulesFor = (file, text) => auditText(file, text).map((hit) => hit.rule);

describe("auditText", () => {
  it("passes clean code", () => {
    expect(auditText("a.ts", 'export const ok = 1;\nconst text: string = "anything";')).toEqual([]);
  });

  it("flags unfinished-work markers with file and line", () => {
    const hits = auditText("src/a.ts", `const a = 1;\n// ${j("TO", "DO")}: later`);
    expect(hits).toEqual([expect.objectContaining({ file: "src/a.ts", line: 2, rule: "todo" })]);
    expect(rulesFor("a.ts", `// ${j("FIX", "ME")}`)).toEqual(["todo"]);
  });

  it("flags placeholder text", () => {
    expect(rulesFor("a.tsx", j("<p>Lorem ", "ipsum dolor</p>"))).toEqual(["lorem"]);
  });

  it('flags "coming soon" in tsx only when there is no feature flag on the line', () => {
    const soon = j("Coming ", "soon");
    expect(rulesFor("a.tsx", `<p>${soon}</p>`)).toEqual(["coming-soon"]);
    expect(rulesFor("a.tsx", `<p data-flag="brotherhood">${soon}</p>`)).toEqual([]);
    expect(rulesFor("a.ts", `const label = "${soon}";`)).toEqual([]);
  });

  it("flags explicit any in its three forms but not the word any", () => {
    expect(rulesFor("a.ts", j("let x: ", "any;"))).toEqual(["any"]);
    expect(rulesFor("a.ts", j("const y = x as ", "any;"))).toEqual(["any"]);
    expect(rulesFor("a.ts", j("const z = <", "any>x;"))).toEqual(["any"]);
    expect(rulesFor("a.ts", "// works with any version")).toEqual([]);
  });

  it("flags console.log but not console.error", () => {
    expect(rulesFor("a.ts", j("console.", "log('x');"))).toEqual(["console-log"]);
    expect(rulesFor("a.ts", "console.error('x');")).toEqual([]);
  });

  it("flags ts-ignore and a reasonless ts-expect-error", () => {
    expect(rulesFor("a.ts", j("// @ts-", "ignore"))).toEqual(["ts-ignore"]);
    expect(rulesFor("a.ts", j("// @ts-", "expect-error"))).toEqual(["ts-expect-error"]);
    expect(
      rulesFor("a.ts", j("// @ts-", "expect-error -- the library types are wrong (issue 12)")),
    ).toEqual([]);
  });

  it("flags focused and skipped tests", () => {
    expect(rulesFor("a.test.ts", j("test.", "only('x', () => {});"))).toEqual(["only"]);
    expect(rulesFor("a.test.ts", j("describe.", "only('x', () => {});"))).toEqual(["only"]);
    expect(rulesFor("a.test.ts", j("it.", "skip('x', () => {});"))).toEqual(["skip"]);
    expect(rulesFor("a.spec.ts", j("test.", "skip();"))).toEqual(["skip"]);
  });
});
