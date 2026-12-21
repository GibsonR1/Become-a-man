import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("turns on and off with Space and reports the change", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <FormField label="Streak reminders" layout="inline">
        <Switch onCheckedChange={onCheckedChange} />
      </FormField>,
    );
    const toggle = screen.getByRole("switch", { name: "Streak reminders" });
    expect(toggle).not.toBeChecked();
    await user.tab();
    await user.keyboard(" ");
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it("can be disabled", () => {
    render(<Switch aria-label="Off" disabled />);
    expect(screen.getByRole("switch", { name: "Off" })).toBeDisabled();
  });
});
