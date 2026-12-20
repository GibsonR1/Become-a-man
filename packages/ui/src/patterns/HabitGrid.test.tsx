import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { HabitGrid, type HabitGridDay } from "./HabitGrid";

const HABITS = [
  { id: "read", name: "Read 20 pages" },
  { id: "train", name: "Train" },
];
const DAYS: HabitGridDay[] = [
  { date: "2026-12-14", short: "Mon", label: "Monday 14 December" },
  { date: "2026-12-15", short: "Tue", label: "Tuesday 15 December" },
  { date: "2026-12-16", short: "Wed", label: "Wednesday 16 December", future: true },
];

function Grid() {
  const [done, setDone] = useState(new Set(["read:2026-12-14"]));
  return (
    <HabitGrid
      caption="Habits, week of 14 December"
      habits={HABITS}
      days={DAYS}
      isDone={(h, d) => done.has(`${h}:${d}`)}
      onToggle={(h, d, on) => {
        setDone((current) => {
          const next = new Set(current);
          if (on) next.add(`${h}:${d}`);
          else next.delete(`${h}:${d}`);
          return next;
        });
      }}
    />
  );
}

describe("HabitGrid", () => {
  it("is a table with column and row headers", () => {
    render(<Grid />);
    const table = screen.getByRole("table", { name: "Habits, week of 14 December" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((h) => h.textContent),
    ).toEqual(["Habit", "Mon", "Tue", "Wed"]);
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map((h) => h.textContent),
    ).toEqual(["Read 20 pages", "Train"]);
    expect(within(table).getAllByRole("button")).toHaveLength(6);
  });

  it("keeps one cell in the tab order and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    const cell = (habit: string, day: string) =>
      screen.getByRole("button", { name: `Mark '${habit}' done for ${day}` });
    expect(cell("Read 20 pages", "Monday 14 December")).toHaveAttribute("tabindex", "0");
    expect(cell("Train", "Monday 14 December")).toHaveAttribute("tabindex", "-1");

    await user.tab();
    expect(cell("Read 20 pages", "Monday 14 December")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(cell("Read 20 pages", "Tuesday 15 December")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(cell("Train", "Tuesday 15 December")).toHaveFocus();
    await user.keyboard("{End}");
    expect(cell("Train", "Wednesday 16 December")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(cell("Train", "Monday 14 December")).toHaveFocus();
    expect(cell("Train", "Monday 14 December")).toHaveAttribute("tabindex", "0");
  });

  it("toggles a cell and marks future days disabled", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    const train = screen.getByRole("button", { name: "Mark 'Train' done for Monday 14 December" });
    await user.click(train);
    expect(train).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Mark 'Train' done for Wednesday 16 December" }),
    ).toHaveAttribute("aria-disabled", "true");
  });
});
