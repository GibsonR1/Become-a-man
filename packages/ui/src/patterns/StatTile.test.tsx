import { render, screen } from "@testing-library/react";
import { Dumbbell } from "lucide-react";
import { describe, expect, it } from "vitest";
import { StatTile } from "./StatTile";

describe("StatTile", () => {
  it("shows a rise with an up arrow and words, in the good colour", () => {
    render(<StatTile label="Workouts" value={12} delta={{ value: 3, period: "this week" }} />);
    const delta = screen.getByText("+3 this week").parentElement;
    expect(delta).toHaveAttribute("data-direction", "up");
    expect(delta).toHaveClass("text-success");
    expect(delta?.querySelector(".lucide-arrow-up")).toBeInTheDocument();
  });

  it("treats a fall as good when down is the goal", () => {
    render(
      <StatTile
        label="Weight"
        value="82 kg"
        delta={{ value: -2, period: "this month", goodDirection: "down" }}
      />,
    );
    const delta = screen.getByText("−2 this month").parentElement;
    expect(delta).toHaveAttribute("data-direction", "down");
    expect(delta).toHaveClass("text-success");
  });

  it("shows a bad change in the danger colour, still with words", () => {
    render(<StatTile label="Pages" value={40} delta={{ value: -15, period: "vs last week" }} />);
    expect(screen.getByText("−15 vs last week").parentElement).toHaveClass("text-danger");
  });

  it("shows no change as flat", () => {
    render(<StatTile label="Sleep" value="7 h" delta={{ value: 0, period: "this week" }} />);
    const delta = screen.getByText("±0 this week").parentElement;
    expect(delta).toHaveAttribute("data-direction", "flat");
    expect(delta).toHaveClass("text-text-muted");
  });

  it("becomes a link with an href", () => {
    render(<StatTile label="Workouts" value={12} icon={Dumbbell} href="/app/track/workouts" />);
    expect(screen.getByRole("link", { name: /Workouts\s*12/ })).toHaveAttribute(
      "href",
      "/app/track/workouts",
    );
  });

  it("shows a busy skeleton while loading", () => {
    const { container } = render(<StatTile label="Workouts" loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });
});
