import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { Slider } from "./Slider";

describe("Slider", () => {
  it("is labelled by its field and moves with arrow, Home and End keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FormField label="Energy today" hint="1 is empty, 10 is full.">
        <Slider
          min={1}
          max={10}
          defaultValue={5}
          formatValue={(v) => `${String(v)} / 10`}
          marks={[
            { value: 1, label: "1" },
            { value: 10, label: "10" },
          ]}
          onValueChange={onValueChange}
        />
      </FormField>,
    );
    const thumb = screen.getByRole("slider", { name: "Energy today" });
    expect(thumb).toHaveAttribute("aria-valuetext", "5 / 10");
    expect(thumb).toHaveAccessibleDescription("1 is empty, 10 is full.");

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    await user.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(thumb).toHaveAttribute("aria-valuenow", "10");
    await user.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });
});
