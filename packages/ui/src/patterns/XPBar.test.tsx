import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { XPBar, xpProgress, type RankThreshold } from "./XPBar";

// The Q04 draft thresholds, deliberately shuffled: XPBar must not assume an order.
const THRESHOLDS: RankThreshold[] = [
  { rank: "warrior", xp: 1500 },
  { rank: "recruit", xp: 0 },
  { rank: "builder", xp: 4000 },
  { rank: "initiate", xp: 500 },
  { rank: "patriarch", xp: 18000 },
  { rank: "leader", xp: 9000 },
];

describe("xpProgress", () => {
  it("finds the current and next rank from the thresholds passed in", () => {
    const progress = xpProgress(1240, THRESHOLDS);
    expect(progress.current.rank).toBe("initiate");
    expect(progress.next?.rank).toBe("warrior");
    expect(progress.percent).toBeCloseTo(74);
    expect(progress.near).toBe(false);
  });

  it("is near within 10% of the gap to the next rank", () => {
    expect(xpProgress(1400, THRESHOLDS).near).toBe(true); // 100 of 1,000 left
    expect(xpProgress(1399, THRESHOLDS).near).toBe(false);
  });

  it("stays full at the top rank", () => {
    expect(xpProgress(25000, THRESHOLDS)).toMatchObject({ next: null, percent: 100, near: false });
  });

  it("uses whatever thresholds it is given", () => {
    const custom: RankThreshold[] = [
      { rank: "recruit", xp: 0 },
      { rank: "initiate", xp: 100 },
    ];
    expect(xpProgress(50, custom).percent).toBe(50);
    expect(() => xpProgress(50, [])).toThrow(RangeError);
  });
});

describe("XPBar", () => {
  it("says how far to the next rank", () => {
    render(<XPBar xp={1240} thresholds={THRESHOLDS} />);
    const bar = screen.getByRole("progressbar", { name: "Initiate rank" });
    expect(bar).toHaveAttribute("aria-valuetext", "1,240 / 1,500 XP to Warrior");
    expect(screen.getByText("1,240 / 1,500 XP to Warrior")).toBeInTheDocument();
    expect(screen.queryByText("Almost there")).not.toBeInTheDocument();
  });

  it("highlights the near rank-up state in words", () => {
    const { container } = render(<XPBar xp={1420} thresholds={THRESHOLDS} />);
    expect(container.firstChild).toHaveAttribute("data-near", "true");
    expect(screen.getByText("Almost there")).toBeInTheDocument();
    expect(screen.getByText(/80 XP to Warrior rank\./)).toBeInTheDocument();
  });

  it("puts the near words in the value text when compact", () => {
    render(<XPBar xp={1420} thresholds={THRESHOLDS} variant="compact" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuetext",
      "1,420 / 1,500 XP to Warrior · almost there",
    );
  });

  it("says so at the top rank", () => {
    render(<XPBar xp={18200} thresholds={THRESHOLDS} />);
    expect(screen.getByRole("progressbar", { name: "Patriarch rank" })).toHaveAttribute(
      "aria-valuetext",
      "18,200 XP · top rank reached",
    );
  });
});
