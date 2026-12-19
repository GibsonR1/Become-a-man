import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextLink } from "./TextLink";

describe("TextLink", () => {
  it.each(["inline", "nav", "subtle"] as const)("renders the %s variant as a link", (variant) => {
    render(
      <TextLink href="/academy" variant={variant}>
        The academy
      </TextLink>,
    );
    expect(screen.getByRole("link", { name: "The academy" })).toHaveAttribute("href", "/academy");
  });

  it("says when it opens a new tab and protects the opener", () => {
    render(
      <TextLink href="https://findahelpline.com" external>
        Find a helpline
      </TextLink>,
    );
    const link = screen.getByRole("link", { name: "Find a helpline (opens in a new tab)" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("styles a child link element with asChild", () => {
    render(
      <TextLink asChild variant="nav">
        <a href="/pricing">Pricing</a>
      </TextLink>,
    );
    expect(screen.getByRole("link", { name: "Pricing" })).toHaveClass("min-h-11");
  });
});
