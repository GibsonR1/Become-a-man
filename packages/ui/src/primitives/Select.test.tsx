import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { Select } from "./Select";

const OPTIONS = [
  { value: "trade", label: "Trade" },
  { value: "corporate", label: "Corporate" },
  { value: "military", label: "Military", disabled: true },
  { value: "creative", label: "Creative" },
];

describe("Select", () => {
  it("opens with the keyboard, moves with arrows, picks with Enter and closes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FormField label="Career path">
        <Select options={OPTIONS} onValueChange={onValueChange} />
      </FormField>,
    );
    const trigger = screen.getByRole("combobox", { name: "Career path" });
    expect(trigger).toHaveTextContent("Choose…");

    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Military" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(expect.any(String));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes with Escape without choosing", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Select aria-label="Career path" options={OPTIONS} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox"));
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("shows the chosen label and marks itself invalid through FormField", () => {
    render(
      <FormField label="Career path" error="Choose a career path.">
        <Select options={OPTIONS} defaultValue="creative" />
      </FormField>,
    );
    const trigger = screen.getByRole("combobox", { name: "Career path" });
    expect(trigger).toHaveTextContent("Creative");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Choose a career path.");
  });
});
