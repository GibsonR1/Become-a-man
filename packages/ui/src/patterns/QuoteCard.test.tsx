import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuoteCard } from "./QuoteCard";

describe("QuoteCard", () => {
  it("is a figure with a blockquote and a caption", () => {
    const { container } = render(
      <QuoteCard
        quote="Waste no more time arguing what a good man should be. Be one."
        author="Marcus Aurelius"
        source="Meditations"
        variant="large"
      />,
    );
    expect(screen.getByRole("figure")).toContainElement(container.querySelector("blockquote"));
    expect(container.querySelector("figcaption")).toHaveTextContent("Marcus Aurelius, Meditations");
    expect(container.querySelector("cite")).toHaveTextContent("Meditations");
  });
});
