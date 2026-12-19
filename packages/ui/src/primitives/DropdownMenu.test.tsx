import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { DropdownMenu } from "./DropdownMenu";

function setup() {
  const actions = { edit: vi.fn(), duplicate: vi.fn(), archive: vi.fn(), remove: vi.fn() };
  render(
    <DropdownMenu
      trigger={<Button>Habit actions</Button>}
      items={[
        { label: "Edit", onSelect: actions.edit },
        { label: "Duplicate", onSelect: actions.duplicate },
        { label: "Archive", onSelect: actions.archive, disabled: true },
        { type: "separator" },
        {
          type: "group",
          label: "Danger zone",
          items: [{ label: "Delete", onSelect: actions.remove, destructive: true }],
        },
      ]}
    />,
  );
  return actions;
}

describe("DropdownMenu", () => {
  it("opens from the keyboard, moves with arrows, skips disabled items and selects with Enter", async () => {
    const user = userEvent.setup();
    const actions = setup();
    screen.getByRole("button", { name: "Habit actions" }).focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    // Archive is disabled, so focus goes on to Delete.
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(actions.remove).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("jumps to an item by typing its first letters", async () => {
    const user = userEvent.setup();
    setup();
    screen.getByRole("button", { name: "Habit actions" }).focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("du");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });
});
