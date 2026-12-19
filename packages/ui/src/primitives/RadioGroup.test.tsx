import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { RadioGroup } from "./RadioGroup";

const STYLES = [
  { value: "drill", label: "Drill sergeant", description: "Short, hard, no excuses." },
  { value: "brother", label: "Older brother", description: "Straight talk with warmth." },
  {
    value: "mentor",
    label: "Mentor",
    description: "Questions that make you think.",
    disabled: true,
  },
  { value: "stoic", label: "Stoic", description: "Calm and principled." },
];

describe.each(["list", "card"] as const)("RadioGroup (%s)", (variant) => {
  it("is labelled by its field and moves the choice with arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FormField label="Coaching style" asGroupLabel>
        <RadioGroup
          variant={variant}
          options={STYLES}
          defaultValue="drill"
          onValueChange={onValueChange}
        />
      </FormField>,
    );
    expect(screen.getByRole("radiogroup", { name: "Coaching style" })).toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole("radio", { name: /Drill sergeant/ })).toHaveFocus();

    // Radix moves focus just after keydown and selects while the arrow key is held, as a
    // person's key press is; press, let focus move, then release.
    const press = async (key: string) => {
      await user.keyboard(`{${key}>}`);
      await new Promise((resolve) => setTimeout(resolve, 0));
      await user.keyboard(`{/${key}}`);
    };
    await press("ArrowDown");
    expect(screen.getByRole("radio", { name: /Older brother/ })).toBeChecked();
    // The disabled option is skipped.
    await press("ArrowDown");
    expect(screen.getByRole("radio", { name: /Stoic/ })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("stoic");
    expect(screen.getByRole("radio", { name: /Mentor/ })).toBeDisabled();
  });
});
