import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { Input } from "./Input";
import { Label } from "./Label";

describe("FormField", () => {
  it("links the label, hint and error to the control", () => {
    render(
      <FormField
        label="First name"
        hint="As you want the coach to call you."
        error="Enter your first name."
      >
        <Input />
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: "First name" });
    expect(input).toHaveAccessibleDescription(
      "As you want the coach to call you. Enter your first name.",
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("puts the error in a polite live region that stays mounted when empty", () => {
    const { rerender } = render(
      <FormField label="First name">
        <Input />
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: "First name" });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    const live = document.querySelector('[aria-live="polite"]');
    expect(live).toBeInTheDocument();
    expect(live).toBeEmptyDOMElement();

    rerender(
      <FormField label="First name" error="Enter your first name.">
        <Input />
      </FormField>,
    );
    expect(live).toHaveTextContent("Enter your first name.");
    expect(input).toHaveAccessibleDescription("Enter your first name.");
  });

  it("marks required fields in words and on the control", () => {
    render(
      <FormField label="Email" required>
        <Input type="email" />
      </FormField>,
    );
    expect(screen.getByText("(required)")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email (required)" })).toHaveAttribute(
      "aria-required",
      "true",
    );
  });

  it("supports an inline layout for checkboxes", () => {
    render(
      <FormField label="Send me the weekly letter" layout="inline">
        <Checkbox />
      </FormField>,
    );
    expect(screen.getByRole("checkbox", { name: "Send me the weekly letter" })).toBeInTheDocument();
  });
});

describe("Label", () => {
  it("shows (required) as text", () => {
    render(<Label required>Goal</Label>);
    expect(screen.getByText("Goal")).toHaveTextContent("Goal (required)");
  });
});
