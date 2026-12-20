import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrackCard } from "./TrackCard";

describe("TrackCard", () => {
  it("shows progress and a Free badge for a free preview", () => {
    render(
      <TrackCard
        href="/t"
        title="Discipline and responsibility"
        pillar="character"
        lessonCount={12}
        completedCount={3}
        free
      />,
    );
    expect(screen.getByRole("link")).toHaveTextContent("Free");
    expect(screen.getByRole("progressbar", { name: "3 of 12 lessons" })).toHaveAttribute(
      "aria-valuetext",
      "25%",
    );
  });

  it("names the tier when locked, without a progress bar", () => {
    render(
      <TrackCard
        href="/t"
        title="Sales and influence"
        pillar="mission"
        lessonCount={10}
        lockedTier="core"
      />,
    );
    expect(screen.getByRole("link")).toHaveTextContent("Locked · Core unlocks all 10 lessons");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("says complete when every lesson is done", () => {
    render(
      <TrackCard href="/t" title="Mindset" pillar="mind" lessonCount={4} completedCount={4} />,
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Complete");
  });
});
