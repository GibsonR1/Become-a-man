import { render, screen } from "@testing-library/react";
import { Trophy } from "lucide-react";
import { describe, expect, it } from "vitest";
import { BadgeMedal } from "./BadgeMedal";

describe("BadgeMedal", () => {
  it("shows the earned date", () => {
    render(<BadgeMedal title="30-Day Discipline" icon={Trophy} earnedAt="2026-12-03" />);
    expect(screen.getByText("30-Day Discipline")).toBeInTheDocument();
    expect(screen.getByText("Earned 3 Dec 2026")).toBeInTheDocument();
    expect(screen.queryByText("New")).not.toBeInTheDocument();
  });

  it("says Locked and what it takes when not earned", () => {
    render(
      <BadgeMedal title="Debt Free" icon={Trophy} requirement="Log a zero debt balance" isNew />,
    );
    expect(screen.getByText(/Locked/)).toHaveTextContent("LockedLog a zero debt balance");
    expect(document.querySelector(".lucide-lock")).toBeInTheDocument();
    // A locked badge is never "new".
    expect(screen.queryByTestId("badge-glow")).not.toBeInTheDocument();
  });

  it("glows and says New when just earned, and the glow stops with reduced motion", () => {
    render(<BadgeMedal title="First Approach" icon={Trophy} earnedAt="2026-12-19" isNew />);
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByTestId("badge-glow")).toHaveClass(
      "motion-safe:animate-badge-glow",
      "motion-reduce:animate-none",
    );
  });
});
