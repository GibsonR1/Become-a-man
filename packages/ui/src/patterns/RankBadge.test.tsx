import { RANK_KEYS, RANK_NAMES } from "@bam/core";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RankBadge, rankInsignia } from "./RankBadge";

describe("RankBadge", () => {
  it("renders all six ranks with their names", () => {
    for (const rank of RANK_KEYS) {
      render(<RankBadge rank={rank} />);
      expect(screen.getByRole("img", { name: `${RANK_NAMES[rank]} rank` })).toBeInTheDocument();
      expect(screen.getByText(RANK_NAMES[rank])).toBeInTheDocument();
    }
  });

  it("gives every rank a distinct emblem", () => {
    const signatures = RANK_KEYS.map((rank) => {
      const { container } = render(<RankBadge rank={rank} />);
      const chevrons = container.querySelectorAll("[data-chevrons] path").length;
      const stars = container.querySelectorAll("[data-stars] path").length;
      return `${String(chevrons)}c${String(stars)}s`;
    });
    expect(signatures).toEqual(["1c0s", "2c0s", "3c0s", "3c1s", "3c2s", "3c3s"]);
    expect(new Set(signatures).size).toBe(6);
    expect(rankInsignia("patriarch")).toEqual({ chevrons: 3, stars: 3, level: 5 });
  });

  it("says Locked in words, with a lock, not just greyscale", () => {
    render(<RankBadge rank="leader" state="locked" />);
    expect(screen.getByRole("img", { name: "Leader rank, locked" })).toHaveClass("grayscale");
    expect(screen.getByText("Locked")).toBeVisible();
    expect(document.querySelector(".lucide-lock")).toBeInTheDocument();
  });

  it("says Locked even without a visible name", () => {
    render(<RankBadge rank="leader" state="locked" showName={false} size="sm" />);
    expect(screen.queryByText("Leader")).not.toBeInTheDocument();
    expect(screen.getByText("Locked")).toBeInTheDocument();
  });

  it("marks the current rank in words", () => {
    render(<RankBadge rank="warrior" state="current" />);
    expect(
      screen.getByRole("img", { name: "Warrior rank, your current rank" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Current rank")).toBeInTheDocument();
  });
});
