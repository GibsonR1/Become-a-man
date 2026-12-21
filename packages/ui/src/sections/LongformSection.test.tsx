import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LongformSection } from "./LongformSection";

describe("LongformSection", () => {
  it("renders the eyebrow, heading and prose", () => {
    render(
      <LongformSection eyebrow="Forge" title="Twelve weeks, one standard">
        <p>You get a plan written for you.</p>
      </LongformSection>,
    );
    expect(screen.getByText("Forge")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Twelve weeks, one standard" }),
    ).toBeInTheDocument();
    expect(screen.getByText("You get a plan written for you.").parentElement).toHaveClass(
      "max-w-prose",
    );
  });
});
