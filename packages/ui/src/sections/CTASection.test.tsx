import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CTASection } from "./CTASection";

describe("CTASection", () => {
  it("closes with a heading and the action", () => {
    render(
      <CTASection
        title="Start today"
        body="Free to join."
        cta={{ label: "Join free", href: "/join" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Start today" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Join free" })).toHaveAttribute("href", "/join");
  });
});
