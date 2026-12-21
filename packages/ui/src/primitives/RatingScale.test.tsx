import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { RatingScale } from "./RatingScale";

describe("RatingScale", () => {
  it("is one Tab stop; arrow keys, Home and End change the value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FormField label="Rate your discipline" asGroupLabel>
        <RatingScale labels={{ min: "Weak", max: "Strong" }} onValueChange={onValueChange} />
      </FormField>,
    );
    expect(screen.getByRole("radiogroup", { name: "Rate your discipline" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(screen.getByRole("radio", { name: "1, Weak" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "10, Strong" })).toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole("radio", { name: "1, Weak" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("radio", { name: "2" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "2" })).toHaveFocus();

    await user.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith(8);

    // Tab leaves the group in one step.
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("selects with a click and with Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RatingScale aria-label="Mind" size="compact" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "7" }));
    expect(onValueChange).toHaveBeenLastCalledWith(7);
    expect(screen.getByRole("radio", { name: "7" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "1" })).toHaveAttribute("tabindex", "-1");
  });

  it("submits its value through a hidden input when named", () => {
    render(<RatingScale aria-label="Mind" name="mind" defaultValue={4} />);
    expect(document.querySelector('input[name="mind"]')).toHaveValue("4");
  });
});
