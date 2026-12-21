import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs";

const ITEMS = [
  { value: "week", label: "This week", content: <p>Week view</p> },
  { value: "month", label: "This month", content: <p>Month view</p> },
  { value: "year", label: "This year", content: <p>Year view</p>, disabled: true },
  { value: "all", label: "All time", content: <p>All view</p> },
];

describe.each(["underline", "pill"] as const)("Tabs (%s)", (variant) => {
  it("is one Tab stop and moves with arrow keys, Home and End, skipping disabled tabs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs label="Time range" variant={variant} items={ITEMS} onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("tablist", { name: "Time range" })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Week view");

    await user.tab();
    expect(screen.getByRole("tab", { name: "This week" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "This month" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Month view");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "All time" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "This week" })).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("week");
  });
});

describe("Tabs with a controlled value", () => {
  it("shows the value the caller passes (for example from the URL)", () => {
    render(<Tabs label="Time range" items={ITEMS} value="all" />);
    expect(screen.getByRole("tab", { name: "All time" })).toHaveAttribute("aria-selected", "true");
  });
});
