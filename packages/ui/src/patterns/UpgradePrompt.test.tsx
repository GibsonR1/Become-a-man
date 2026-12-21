import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../primitives/Button";
import { UpgradePrompt } from "./UpgradePrompt";

const props = {
  requiredTier: "core",
  feature: "The workout log",
  gains: ["Every tracker and tool", "All tracks, all levels", "300 coach messages a month"],
  href: "/app/upgrade",
} as const;

describe("UpgradePrompt", () => {
  it("lists three gains and one CTA as a card", () => {
    render(<UpgradePrompt {...props} />);
    expect(screen.getByRole("region", { name: "Upgrade to Core" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Upgrade to Core" })).toHaveAttribute(
      "href",
      "/app/upgrade",
    );
  });

  it("is a single line inline", () => {
    render(<UpgradePrompt {...props} variant="inline" />);
    expect(
      screen.getByText(/The workout log is part of Core\. Every tracker and tool/),
    ).toBeInTheDocument();
  });

  it("opens as a dialog from its trigger", async () => {
    const user = userEvent.setup();
    render(<UpgradePrompt {...props} variant="dialog" trigger={<Button>Log a workout</Button>} />);
    await user.click(screen.getByRole("button", { name: "Log a workout" }));
    const dialog = screen.getByRole("dialog", { name: "The workout log is part of Core" });
    expect(dialog).toHaveTextContent("300 coach messages a month");
    expect(screen.getByRole("link", { name: "Upgrade to Core" })).toBeInTheDocument();
  });
});
