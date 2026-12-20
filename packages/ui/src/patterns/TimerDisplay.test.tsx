import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { formatClock, TimerDisplay, timerPhase } from "./TimerDisplay";

describe("TimerDisplay", () => {
  it("formats clocks with tabular numbers", () => {
    expect(formatClock(1500)).toBe("25:00");
    expect(formatClock(59.2)).toBe("1:00");
    expect(formatClock(3725)).toBe("1:02:05");
    expect(formatClock(-3)).toBe("0:00");
    render(<TimerDisplay seconds={1500} total={1500} running={false} label="Focus block" />);
    expect(screen.getByRole("timer", { name: "Focus block: 25:00 left" })).toHaveClass(
      "tabular-nums",
    );
  });

  it("announces only at the start, at halfway and at done", () => {
    const { rerender } = render(
      <TimerDisplay seconds={1500} total={1500} running={false} label="Focus block" />,
    );
    const live = screen.getByRole("status");
    expect(live).toHaveTextContent("");
    rerender(<TimerDisplay seconds={1500} total={1500} running label="Focus block" />);
    expect(live).toHaveTextContent("Focus block started: 25 minutes.");
    // Every second in the first half keeps the same text, so nothing new is spoken.
    for (const s of [1499, 1200, 751]) {
      rerender(<TimerDisplay seconds={s} total={1500} running label="Focus block" />);
      expect(live).toHaveTextContent("Focus block started: 25 minutes.");
    }
    rerender(<TimerDisplay seconds={750} total={1500} running label="Focus block" />);
    expect(live).toHaveTextContent("Halfway. Focus block is half done.");
    rerender(<TimerDisplay seconds={1} total={1500} running label="Focus block" />);
    expect(live).toHaveTextContent("Halfway. Focus block is half done.");
    rerender(<TimerDisplay seconds={0} total={1500} running={false} label="Focus block" />);
    expect(live).toHaveTextContent("Time. Focus block is done.");
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  it("says Paused in words", () => {
    render(
      <TimerDisplay
        seconds={900}
        total={1500}
        running={false}
        label="Focus block"
        variant="compact"
      />,
    );
    expect(screen.getByText("Paused")).toBeInTheDocument();
    expect(timerPhase(900, 1500, false)).toBe("started");
  });
});
