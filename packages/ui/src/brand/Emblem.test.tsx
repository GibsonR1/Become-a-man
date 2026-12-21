import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Emblem } from "./Emblem";
import { Wordmark } from "./Wordmark";

describe("Emblem", () => {
  it("is a named image when given a title", () => {
    render(<Emblem title="Become-A-Man" size={128} />);
    expect(screen.getByRole("img", { name: "Become-A-Man" })).toHaveTextContent("BAM");
  });

  it("is hidden from assistive technology without a title", () => {
    const { container } = render(<Emblem />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("draws only the B below 24 px so the favicon stays legible", () => {
    const { container } = render(<Emblem size={16} />);
    expect(container.querySelector("text")).toHaveTextContent(/^B$/);
  });
});

describe("Wordmark", () => {
  it("names the brand in text next to a decorative emblem", () => {
    const { container } = render(<Wordmark />);
    expect(container).toHaveTextContent("Become-A-Man");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
