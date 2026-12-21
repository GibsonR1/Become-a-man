import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar";

describe("ProgressBar", () => {
  it("exposes its label and value", () => {
    render(<ProgressBar label="Discipline track" value={3} max={5} valueText="3 of 5 lessons" />);
    const bar = screen.getByRole("progressbar", { name: "Discipline track" });
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemax", "5");
    expect(bar).toHaveAttribute("aria-valuetext", "3 of 5 lessons");
  });

  it("defaults the value text to a percentage", () => {
    render(<ProgressBar label="Week" value={40} />);
    expect(screen.getByRole("progressbar", { name: "Week" })).toHaveAttribute(
      "aria-valuetext",
      "40%",
    );
  });

  it("is indeterminate without a value, and still when reduced motion is on", () => {
    const { container } = render(<ProgressBar label="Uploading" />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(container.querySelector(".animate-progress-indeterminate")).toHaveClass(
      "motion-reduce:animate-none",
    );
  });
});
