import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormField } from "./FormField";
import { Input } from "./Input";

describe("Input", () => {
  it("takes typing and reports changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="Name" onChange={onChange} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Gibson");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Gibson");
    expect(onChange).toHaveBeenCalledTimes(6);
  });

  it("shows and hides a password, relabelling the toggle", async () => {
    const user = userEvent.setup();
    render(<Input type="password" aria-label="Password" defaultValue="secret" />);
    const input = screen.getByLabelText("Password", { selector: "input" });
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("clears a search field with the clear button and keeps focus in the field", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(
      <Input type="search" aria-label="Search lessons" onChange={onChange} onClear={onClear} />,
    );
    const input = screen.getByRole("searchbox", { name: "Search lessons" });
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    await user.type(input, "sleep");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(onClear).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ target: input }));
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("marks itself invalid", () => {
    render(<Input aria-label="Email" type="email" invalid />);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true");
  });

  it("renders prefix and suffix around the text", () => {
    render(<Input aria-label="Weight" type="number" prefix="≈" suffix="kg" />);
    expect(screen.getByText("≈")).toBeInTheDocument();
    expect(screen.getByText("kg")).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Weight" })).toBeInTheDocument();
  });

  it("is labelled, described and required through FormField", () => {
    render(
      <FormField
        label="Email"
        hint="We never share it."
        error="Enter an email like name@example.com."
        required
      >
        <Input type="email" />
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: /Email/ });
    expect(input).toHaveAccessibleDescription(
      "We never share it. Enter an email like name@example.com.",
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
  });
});
