import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";

describe("Checkbox", () => {
  it("toggles with a click on its label and with Space", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <FormField label="Remind me at 9 pm" layout="inline">
        <Checkbox onCheckedChange={onCheckedChange} />
      </FormField>,
    );
    const box = screen.getByRole("checkbox", { name: "Remind me at 9 pm" });
    await user.click(screen.getByText("Remind me at 9 pm"));
    expect(box).toBeChecked();
    await user.keyboard(" ");
    expect(box).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("shows a mixed state for a partly selected group", () => {
    function Group() {
      const [checked] = useState<boolean | "indeterminate">("indeterminate");
      return <Checkbox aria-label="All habits" checked={checked} />;
    }
    render(<Group />);
    expect(screen.getByRole("checkbox", { name: "All habits" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  });

  it("can be disabled or invalid", () => {
    render(
      <>
        <Checkbox aria-label="Disabled" disabled />
        <Checkbox aria-label="Invalid" invalid />
      </>,
    );
    expect(screen.getByRole("checkbox", { name: "Disabled" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Invalid" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});
