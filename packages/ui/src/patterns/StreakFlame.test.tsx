import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StreakFlame, streakState } from "./StreakFlame";

describe("StreakFlame", () => {
  it("shows an active streak with a flame, the count and the best", () => {
    const { container } = render(<StreakFlame current={12} best={30} label="Check-in streak" />);
    expect(container.firstChild).toHaveAttribute("data-state", "active");
    expect(screen.getByText("12 days")).toBeInTheDocument();
    expect(screen.getByText("Best: 30 days")).toBeInTheDocument();
    expect(container.querySelector(".lucide-flame")).toBeInTheDocument();
  });

  it("warns in words when the streak is at risk", () => {
    const { container } = render(<StreakFlame current={12} best={30} atRisk />);
    expect(container.firstChild).toHaveAttribute("data-state", "at-risk");
    expect(screen.getByText("Log today to keep your streak")).toHaveClass("text-warning");
    expect(container.querySelector(".lucide-triangle-alert")).toBeInTheDocument();
  });

  it("invites a fresh start when the streak is broken", () => {
    const { container } = render(<StreakFlame current={0} best={30} atRisk />);
    expect(container.firstChild).toHaveAttribute("data-state", "broken");
    expect(screen.getByText("Start a new streak today")).toBeInTheDocument();
    expect(screen.getByText("0 days")).toBeInTheDocument();
    expect(container.querySelector(".lucide-flame-kindling")).toBeInTheDocument();
  });

  it("says day for one", () => {
    render(<StreakFlame current={1} best={1} />);
    expect(screen.getByText("1 day")).toBeInTheDocument();
    expect(screen.getByText("Best: 1 day")).toBeInTheDocument();
  });

  it("derives the state", () => {
    expect(streakState(5, false)).toBe("active");
    expect(streakState(5, true)).toBe("at-risk");
    expect(streakState(0, false)).toBe("broken");
  });
});
