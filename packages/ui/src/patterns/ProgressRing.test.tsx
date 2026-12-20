import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressRing } from "./ProgressRing";

describe("ProgressRing", () => {
  it("exposes its value as a progress bar", () => {
    render(<ProgressRing value={60} label="Today's missions" valueText="3 of 5 done" />);
    const ring = screen.getByRole("progressbar", { name: "Today's missions" });
    expect(ring).toHaveAttribute("aria-valuenow", "60");
    expect(ring).toHaveAttribute("aria-valuemin", "0");
    expect(ring).toHaveAttribute("aria-valuemax", "100");
    expect(ring).toHaveAttribute("aria-valuetext", "3 of 5 done");
    expect(ring).toHaveTextContent("60%");
  });

  it("clamps the value and rounds it", () => {
    render(<ProgressRing value={-4} label="Low" />);
    render(<ProgressRing value={33.6} label="Mid" />);
    expect(screen.getByRole("progressbar", { name: "Low" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("progressbar", { name: "Mid" })).toHaveAttribute("aria-valuenow", "34");
  });

  it("shows a check and says complete at 100%", () => {
    render(<ProgressRing value={120} label="Week" />);
    const ring = screen.getByRole("progressbar", { name: "Week" });
    expect(ring).toHaveAttribute("aria-valuenow", "100");
    expect(ring).toHaveAttribute("aria-valuetext", "Complete");
    expect(ring).toHaveAttribute("data-complete", "true");
    expect(ring.querySelector(".lucide-check")).toBeInTheDocument();
  });

  it("renders custom centre content", () => {
    render(
      <ProgressRing value={40} label="Reading" size="lg">
        12
      </ProgressRing>,
    );
    expect(screen.getByRole("progressbar", { name: "Reading" })).toHaveTextContent("12");
  });
});
