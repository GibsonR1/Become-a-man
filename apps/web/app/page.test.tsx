import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("holding page", () => {
  it("renders the brand heading", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { level: 1, name: "Become-A-Man" })).toBeInTheDocument();
  });

  it("lists the six pillars from @bam/core", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { level: 2, name: "6 pillars" })).toBeInTheDocument();
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual(["Mind", "Strength", "Character", "Connection", "Mission", "Spirit"]);
  });
});
