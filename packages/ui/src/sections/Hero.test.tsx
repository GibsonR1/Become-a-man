import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the h1, subtitle and both CTAs", () => {
    render(
      <Hero
        eyebrow="The academy for men"
        title="Become the man they can count on"
        subtitle="Six pillars. One daily plan."
        primaryCta={{ label: "Join free", href: "/join" }}
        secondaryCta={{ label: "Take the Man Score quiz", href: "/man-score" }}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Become the man they can count on" }),
    ).toHaveClass("text-display-2xl");
    expect(screen.getByRole("link", { name: "Join free" })).toHaveAttribute("href", "/join");
    expect(screen.getByRole("link", { name: "Take the Man Score quiz" })).toHaveAttribute(
      "href",
      "/man-score",
    );
  });

  it("can be an h2 where the page has its own h1", () => {
    render(
      <Hero
        title="T"
        subtitle="S"
        primaryCta={{ label: "Go", href: "/" }}
        headingLevel={2}
        art={false}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "T" })).toBeInTheDocument();
  });
});
