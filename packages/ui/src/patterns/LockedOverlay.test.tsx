import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LockedOverlay } from "./LockedOverlay";

describe("LockedOverlay", () => {
  it("makes the preview inert and keeps the upgrade CTA focusable", () => {
    render(
      <LockedOverlay
        requiredTier="pro"
        reason="Practise hard conversations before you have them."
        upgrade={{
          feature: "The Scenario Simulator",
          gains: ["Rehearse with honest feedback"],
          href: "/app/upgrade",
        }}
      >
        <button type="button">Start a scenario</button>
      </LockedOverlay>,
    );
    const content = screen.getByTestId("locked-content");
    expect(content).toHaveAttribute("inert");
    // jsdom does not implement inert; the e2e test proves Tab skips it in a real browser.
    expect(content).toContainElement(screen.getByText("Start a scenario"));
    expect(content).toHaveClass("blur-sm");
    expect(screen.getByText("Pro unlocks this")).toBeInTheDocument();
    const cta = screen.getByRole("link", { name: "Upgrade to Pro" });
    cta.focus();
    expect(cta).toHaveFocus();
  });
});
