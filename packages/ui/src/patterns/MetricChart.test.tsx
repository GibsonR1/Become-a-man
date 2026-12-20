import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BarChart30, LineChart30, METRIC_EMPTY_TEXT, type MetricPoint } from "./MetricChart";

const SERIES: MetricPoint[] = Array.from({ length: 30 }, (_, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, "0")}`,
  value: 6 + (i % 5) * 0.5,
}));

const common = {
  label: "Sleep",
  summary: "Sleep averaged 7 hours over 30 days.",
  unit: "h",
} as const;

describe("MetricChart", () => {
  it("shows the empty state when there are no points", () => {
    render(<LineChart30 {...common} series={[]} />);
    expect(screen.getByText(METRIC_EMPTY_TEXT)).toBeInTheDocument();
    expect(screen.queryByText("View data")).not.toBeInTheDocument();
  });

  it("shows a compact error with retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<BarChart30 {...common} series={SERIES} status="error" onRetry={onRetry} />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("shows a busy skeleton while loading", () => {
    render(<LineChart30 {...common} series={SERIES} status="loading" />);
    expect(screen.getByRole("figure")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("is a figure named by its label and described by its summary", () => {
    render(<LineChart30 {...common} series={SERIES} goal={8} />);
    const figure = screen.getByRole("figure", { name: "Sleep" });
    expect(figure).toHaveAccessibleDescription("Sleep averaged 7 hours over 30 days.");
    // The goal is named in words next to its dashed key, never only drawn.
    expect(screen.getByText("Goal: 8 h")).toBeInTheDocument();
  });

  it("opens a table with every point under View data", async () => {
    const user = userEvent.setup();
    render(<BarChart30 {...common} series={SERIES} />);
    const details = screen.getByText("View data").closest("details");
    expect(details).not.toHaveAttribute("open");
    await user.click(screen.getByText("View data"));
    expect(details).toHaveAttribute("open");

    const table = screen.getByRole("table", { name: "Sleep, last 30 days" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(30);
    expect(rows[0]).toHaveTextContent("1 Nov 2026");
    expect(rows[0]).toHaveTextContent("6");
    expect(within(table).getByRole("columnheader", { name: "Value (h)" })).toBeInTheDocument();
  });
});
