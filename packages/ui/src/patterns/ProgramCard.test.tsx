import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgramCard } from "./ProgramCard";

const base = {
  href: "/p",
  title: "7-Day Reset",
  description: "Seven days to take back your mornings.",
  days: 7,
};

describe("ProgramCard", () => {
  it("shows the length", () => {
    render(<ProgramCard {...base} />);
    expect(screen.getByRole("link")).toHaveTextContent("7 days");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows Day 3 of 7 when enrolled", () => {
    render(<ProgramCard {...base} enrolledDay={3} />);
    expect(screen.getByRole("link")).toHaveTextContent("Enrolled");
    expect(screen.getByRole("progressbar", { name: "Day 3 of 7" })).toBeInTheDocument();
  });

  it("names the tier when locked", () => {
    render(
      <ProgramCard {...base} title="Career Launch" days={30} lockedTier="core" enrolledDay={2} />,
    );
    expect(screen.getByRole("link")).toHaveTextContent("Locked · Core unlocks this program");
    expect(screen.queryByText("Enrolled")).not.toBeInTheDocument();
  });
});
