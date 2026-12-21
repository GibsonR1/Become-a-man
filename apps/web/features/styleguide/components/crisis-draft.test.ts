import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CRISIS_DRAFT } from "./crisis-draft";

const FILE = join(import.meta.dirname, "../../../../../content/charter/crisis-message.md");

describe("crisis message draft", () => {
  const source = readFileSync(FILE, "utf8");
  const [, frontmatter = "", body = ""] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];

  it("is clearly marked as a draft for Gibson", () => {
    expect(frontmatter).toContain('status: "Draft — Gibson to review"');
  });

  it("matches the text the styleguide shows", () => {
    expect(frontmatter).toContain(`title: "${CRISIS_DRAFT.title}"`);
    const paragraphs = body
      .trim()
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, " ").trim());
    expect(paragraphs).toEqual(CRISIS_DRAFT.paragraphs);
  });
});
