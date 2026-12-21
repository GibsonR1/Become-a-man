import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { PillarChip } from "./PillarChip";

function Filter() {
  const [selected, setSelected] = useState(false);
  return <PillarChip pillar="mind" selected={selected} onSelectedChange={setSelected} />;
}

describe("PillarChip", () => {
  it("is a static label with the pillar's icon and name", () => {
    const { container } = render(<PillarChip pillar="spirit" />);
    expect(screen.getByText("Spirit")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelector(".lucide-sunrise")).toBeInTheDocument();
    expect(container.querySelector(".bg-pillar-spirit")).toBeInTheDocument();
  });

  it("toggles as a filter with aria-pressed, by mouse and keyboard", async () => {
    const user = userEvent.setup();
    render(<Filter />);
    const chip = screen.getByRole("button", { name: "Mind" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    chip.focus();
    await user.keyboard(" ");
    expect(chip).toHaveAttribute("aria-pressed", "false");
  });

  it("stays focusable but does nothing when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PillarChip pillar="mission" onSelectedChange={onChange} disabled />);
    const chip = screen.getByRole("button", { name: "Mission" });
    expect(chip).toHaveAttribute("aria-disabled", "true");
    await user.click(chip);
    expect(onChange).not.toHaveBeenCalled();
  });
});
