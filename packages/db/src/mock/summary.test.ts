import { describe, expect, it } from "vitest";
import { PERSONAS } from "./seed/personas";
import { seedStore } from "./seed";
import { personaSummaryTable, summarisePersonas } from "./summary";

describe("persona summary", () => {
  const store = seedStore(new Date("2026-12-18T15:00:00Z"));

  it("reports each persona's declared streak and tier", () => {
    for (const row of summarisePersonas(store)) {
      expect(row.streak, row.persona).toBe(PERSONAS[row.persona].streak);
      expect(row.tier, row.persona).toBe(PERSONAS[row.persona].tier);
    }
  });

  it("prints a Markdown table with a row per persona", () => {
    const table = personaSummaryTable(store);
    expect(
      table
        .split("\n")
        .filter(
          (line) =>
            line.startsWith("| ") && !line.startsWith("| Persona") && !line.startsWith("| ---"),
        ),
    ).toHaveLength(6);
    expect(table).toContain("| core | James | core | member | 40 | 12 | yes | 62 |");
  });
});
