import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UsageMeter } from "./UsageMeter";

describe("UsageMeter", () => {
  it("shows messages left", () => {
    const { container } = render(<UsageMeter used={120} limit={300} period="this month" />);
    expect(container.firstChild).toHaveAttribute("data-level", "ok");
    expect(screen.getByRole("progressbar", { name: "AI messages this month" })).toHaveAttribute(
      "aria-valuetext",
      "120 of 300 used",
    );
    expect(screen.getByText("180 messages left this month.")).toBeInTheDocument();
  });

  it("warns in words from 80%", () => {
    const { container } = render(<UsageMeter used={240} limit={300} period="this month" />);
    expect(container.firstChild).toHaveAttribute("data-level", "warning");
    expect(screen.getByText("Running low: 60 messages left this month.")).toBeInTheDocument();
  });

  it("says the limit is reached and when it resets", () => {
    const { container } = render(
      <UsageMeter
        used={10}
        limit={10}
        period="this week"
        resetsOn="2026-12-21"
        variant="compact"
      />,
    );
    expect(container.firstChild).toHaveAttribute("data-level", "reached");
    expect(screen.getByText("Limit reached. It resets on 21 Dec 2026.")).toBeInTheDocument();
  });
});
