import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ComparisonTable } from "./ComparisonTable";

describe("ComparisonTable", () => {
  it("is a semantic table with sticky row headers and words for ticks", () => {
    render(
      <ComparisonTable
        caption="Compare plans"
        tiers={["free", "core"]}
        groups={[
          {
            title: "Coach",
            rows: [
              { feature: "AI coach messages", values: { free: "10 a week", core: "300 a month" } },
              { feature: "Data export", values: { free: false, core: true } },
            ],
          },
        ]}
      />,
    );
    const table = screen.getByRole("table", { name: "Compare plans" });
    const [head] = within(table).getAllByRole("rowgroup");
    if (!head) throw new Error("no table head");
    expect(
      within(head)
        .getAllByRole("columnheader")
        .map((c) => c.textContent),
    ).toEqual(["Feature", "Free", "Core"]);
    // Feature groups are column-group headers.
    expect(within(table).getByRole("columnheader", { name: "Coach" })).toHaveAttribute(
      "scope",
      "colgroup",
    );
    const exportRow = within(table).getByRole("row", { name: /Data export/ });
    expect(exportRow).toHaveTextContent("Not included");
    expect(exportRow).toHaveTextContent("Included");
    expect(within(table).getByRole("rowheader", { name: "Data export" })).toBeInTheDocument();
    // Scrolls inside its own keyboard-reachable box.
    expect(screen.getByRole("region", { name: "Compare plans" })).toHaveClass("overflow-x-auto");
  });
});
