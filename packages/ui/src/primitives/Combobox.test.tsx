import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./Combobox";
import { FormField } from "./FormField";

const SKILLS = [
  { value: "speaking", label: "Public speaking" },
  { value: "cooking", label: "Cooking" },
  { value: "coding", label: "Coding" },
  { value: "boxing", label: "Boxing" },
];

describe("Combobox", () => {
  it("filters as you type and picks one in single mode", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FormField label="Main skill">
        <Combobox options={SKILLS} onValueChange={onValueChange} />
      </FormField>,
    );
    await user.click(screen.getByRole("combobox", { name: "Main skill" }));
    await user.keyboard("cod");
    const list = await screen.findByRole("listbox");
    expect(
      within(list)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Coding"]);

    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("coding");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Main skill" })).toHaveTextContent("Coding");
  });

  it("shows the empty text when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Combobox options={SKILLS} emptyText="No skills match." />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("zzz");
    expect(await screen.findByText("No skills match.")).toBeInTheDocument();
  });

  it("in multi mode keeps chips that can be removed by keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        multiple
        options={SKILLS}
        defaultValue={["cooking"]}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("box{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["cooking", "boxing"]);
    // Multiple stays open for more choices.
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    const chips = screen.getByRole("list", { name: "Selected" });
    expect(
      within(chips)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Cooking", "Boxing"]);

    screen.getByRole("button", { name: "Remove Cooking" }).focus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["boxing"]);
    expect(screen.queryByRole("button", { name: "Remove Cooking" })).not.toBeInTheDocument();
  });

  it("removes the last chip with Backspace in an empty search", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        multiple
        options={SKILLS}
        defaultValue={["cooking", "coding"]}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["cooking"]);
  });

  it("offers to add your own when nothing matches exactly", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Combobox multiple options={SKILLS} onCreate={onCreate} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("Woodwork");
    await user.click(await screen.findByRole("option", { name: /Add “Woodwork”/ }));
    expect(onCreate).toHaveBeenCalledWith("Woodwork");
    expect(onValueChange).toHaveBeenLastCalledWith(["Woodwork"]);
    expect(screen.getByRole("button", { name: "Remove Woodwork" })).toBeInTheDocument();
  });

  it("shows a loading row instead of results", async () => {
    const user = userEvent.setup();
    render(<Combobox options={[]} loading />);
    await user.click(screen.getByRole("combobox"));
    expect(await screen.findByText("Loading…")).toBeInTheDocument();
  });
});
