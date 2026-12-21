import { PILLAR_KEYS } from "@bam/core";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  describeScores,
  HEXAGON_EMPTY_TEXT,
  HexagonChart,
  weakestPillars,
  type PillarScores,
} from "./HexagonChart";

const SCORES: PillarScores = {
  mind: 64,
  strength: 72,
  character: 81,
  connection: 38,
  mission: 55,
  spirit: 60,
};
const LAST_WEEK: PillarScores = {
  mind: 60,
  strength: 70,
  character: 76,
  connection: 35,
  mission: 52,
  spirit: 61,
};

describe("HexagonChart", () => {
  it("draws six axes in plan order, Mind first, with grid rings", () => {
    const { container } = render(<HexagonChart scores={SCORES} />);
    const axes = [...container.querySelectorAll("[data-axis]")].map((axis) =>
      axis.getAttribute("data-axis"),
    );
    expect(axes).toEqual([...PILLAR_KEYS]);
    // Mind's axis points straight up from the centre.
    const mind = container.querySelector('[data-axis="mind"]');
    expect(Number(mind?.getAttribute("x2"))).toBeCloseTo(0);
    expect(Number(mind?.getAttribute("y2"))).toBeLessThan(0);
  });

  it("labels each corner with the pillar name and score, in plan order", () => {
    const { container } = render(<HexagonChart scores={SCORES} />);
    const labels = [...container.querySelectorAll("[data-label]")];
    expect(labels.map((label) => label.getAttribute("data-label"))).toEqual([...PILLAR_KEYS]);
    expect(labels[3]).toHaveTextContent("Connection 38");
    expect(labels[1]).toHaveTextContent("Strength72");
  });

  it("is an image named by its title and described by strongest and weakest pillar", () => {
    render(<HexagonChart scores={SCORES} />);
    const chart = screen.getByRole("img", { name: /Man Score by pillar/ });
    expect(chart).toHaveAccessibleName(
      "Man Score by pillar Strongest: Character, 81. Weakest: Connection, 38.",
    );
  });

  it("names ties and equal scores honestly", () => {
    expect(describeScores({ ...SCORES, mind: 38 })).toBe(
      "Strongest: Character, 81. Weakest: Mind and Connection, 38.",
    );
    const flat = Object.fromEntries(PILLAR_KEYS.map((key) => [key, 50])) as PillarScores;
    expect(describeScores(flat)).toBe("All six pillars score 50.");
    expect(weakestPillars({ ...SCORES, mind: 38 })).toEqual(["mind", "connection"]);
  });

  it("has a table with a row per pillar that matches the props", () => {
    render(<HexagonChart scores={SCORES} />);
    const table = screen.getByRole("table", { name: "Man Score by pillar" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(6);
    expect(rows.map((row) => row.textContent)).toEqual([
      "Mind64",
      "Strength72",
      "Character81",
      "Connection38",
      "Mission55",
      "Spirit60",
    ]);
  });

  it("shows the table when View as table is pressed, and hides it again", async () => {
    const user = userEvent.setup();
    render(<HexagonChart scores={SCORES} />);
    const table = screen.getByRole("table", { name: "Man Score by pillar" });
    expect(table).toHaveClass("sr-only");

    const toggle = screen.getByRole("button", { name: "View as table" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(table).not.toHaveClass("sr-only");
    expect(screen.getByRole("button", { name: "Hide table" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Hide table" }));
    expect(table).toHaveClass("sr-only");
  });

  it("adds a dashed comparison polygon with a legend and a table column", () => {
    render(<HexagonChart scores={SCORES} compare={LAST_WEEK} />);
    expect(screen.getByTestId("hexagon-compare")).toHaveAttribute("stroke-dasharray", "6 4");
    const legend = screen.getByRole("list");
    expect(legend).toHaveTextContent("This week");
    expect(legend).toHaveTextContent("Last week");
    const header = within(screen.getByRole("table")).getAllByRole("columnheader");
    expect(header.map((cell) => cell.textContent)).toEqual(["Pillar", "This week", "Last week"]);
  });

  it("marks the weakest pillar in words", () => {
    const { container } = render(<HexagonChart scores={SCORES} highlightWeakest />);
    expect(container.querySelector('[data-label="connection"]')).toHaveTextContent("Weakest");
    expect(container.querySelector('[data-label="mind"]')).not.toHaveTextContent("Weakest");
    expect(screen.getByRole("rowheader", { name: "Connection (weakest)" })).toBeInTheDocument();
  });

  it("clamps scores outside 0 to 100", () => {
    render(<HexagonChart scores={{ ...SCORES, mind: 140, spirit: -10 }} />);
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows[1]).toHaveTextContent("Mind100");
    expect(rows[6]).toHaveTextContent("Spirit0");
  });

  it("shows a dashed outline and the onboarding message when there are no scores", () => {
    render(<HexagonChart scores={null} />);
    expect(screen.getByTestId("hexagon-empty-outline")).toBeInTheDocument();
    expect(screen.getByText(HEXAGON_EMPTY_TEXT)).toBeVisible();
    expect(screen.getByRole("img")).toHaveAccessibleName(
      `Man Score by pillar No scores yet. ${HEXAGON_EMPTY_TEXT}`,
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("draws the mini size with no labels, no toggle and no comparison", () => {
    const { container } = render(<HexagonChart scores={SCORES} compare={LAST_WEEK} size="mini" />);
    expect(container.querySelectorAll("[data-label]")).toHaveLength(0);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("hexagon-compare")).not.toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("data-size", "mini");
    // Still described for screen readers.
    expect(screen.getByRole("table", { name: "Man Score by pillar" })).toHaveClass("sr-only");
  });

  it("grows in only when motion is allowed", () => {
    render(<HexagonChart scores={SCORES} />);
    expect(screen.getByTestId("hexagon-series")).toHaveClass(
      "motion-safe:animate-hex-draw",
      "motion-reduce:animate-none",
    );
  });
});

describe("HexagonChart mini width", () => {
  it("keeps the mini chart between 64 and 96 px", () => {
    const { container, rerender } = render(<HexagonChart scores={SCORES} size="mini" />);
    const box = () => container.querySelector("svg")?.parentElement;
    expect(box()).toHaveStyle({ width: "80px" });
    rerender(<HexagonChart scores={SCORES} size="mini" miniPx={64} />);
    expect(box()).toHaveStyle({ width: "64px" });
    rerender(<HexagonChart scores={SCORES} size="mini" miniPx={200} />);
    expect(box()).toHaveStyle({ width: "96px" });
  });
});
