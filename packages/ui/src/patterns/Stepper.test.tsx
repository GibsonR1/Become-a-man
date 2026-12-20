import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stepper } from "./Stepper";

describe("Stepper", () => {
  it("says Step 3 of 12 in text and as a progress value", () => {
    render(<Stepper total={12} current={3} stepLabel="Your values" label="Man Profile quiz" />);
    expect(screen.getByText("Step 3 of 12")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar", { name: "Man Profile quiz" });
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemax", "12");
    expect(bar).toHaveAttribute("aria-valuetext", "Step 3 of 12: Your values");
  });

  it("draws dots for complete, current and upcoming steps", () => {
    const { container } = render(<Stepper total={5} current={2} label="Quiz" variant="dots" />);
    const states = [...container.querySelectorAll("li")].map((dot) => dot.dataset.state);
    expect(states).toEqual(["complete", "current", "upcoming", "upcoming", "upcoming"]);
  });

  it("keeps the step inside the range", () => {
    render(<Stepper total={4} current={9} label="Quiz" />);
    expect(screen.getByText("Step 4 of 4")).toBeInTheDocument();
  });
});
