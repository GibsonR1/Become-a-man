import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { HabitTick } from "./HabitTick";

function Toggle() {
  const [done, setDone] = useState(false);
  return (
    <HabitTick habit="Read 20 pages" dayLabel="Monday 14 December" done={done} onToggle={setDone} />
  );
}

describe("HabitTick", () => {
  it("is a 44 px toggle with aria-pressed and a full label", async () => {
    const user = userEvent.setup();
    render(<Toggle />);
    const tick = screen.getByRole("button", {
      name: "Mark 'Read 20 pages' done for Monday 14 December",
    });
    expect(tick).toHaveClass("size-11");
    expect(tick).toHaveAttribute("aria-pressed", "false");
    await user.click(tick);
    expect(tick).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("habit-check")).toBeInTheDocument();
    tick.focus();
    await user.keyboard(" ");
    expect(tick).toHaveAttribute("aria-pressed", "false");
  });

  it("stays focusable on a future day, explains why and ignores presses", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <HabitTick
        habit="Cold shower"
        dayLabel="Friday 18 December"
        done={false}
        onToggle={onToggle}
        disabledReason="You can tick this on the day."
      />,
    );
    const tick = screen.getByRole("button", { name: /Cold shower/ });
    expect(tick).toHaveAttribute("aria-disabled", "true");
    expect(tick).toHaveAccessibleDescription("You can tick this on the day.");
    await user.click(tick);
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("shows a busy spinner while saving and ignores presses", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<HabitTick habit="Train" dayLabel="Today" done={false} onToggle={onToggle} saving />);
    const tick = screen.getByRole("button", { name: /Train/ });
    expect(tick).toHaveAttribute("aria-busy", "true");
    await user.click(tick);
    expect(onToggle).not.toHaveBeenCalled();
  });
});
