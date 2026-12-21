import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { ConfirmDialog, Dialog } from "./Dialog";
import { Input } from "./Input";

describe("Dialog", () => {
  it("moves focus inside, traps Tab, closes with Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Dialog
        title="Add a habit"
        description="Keep it small enough to do on your worst day."
        trigger={<Button>Add habit</Button>}
        footer={<Button>Save habit</Button>}
      >
        <Input aria-label="Habit name" />
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Add habit" });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Add a habit" });
    expect(dialog).toHaveAccessibleDescription("Keep it small enough to do on your worst day.");
    expect(screen.getByRole("textbox", { name: "Habit name" })).toHaveFocus();

    // Tab cycles through the input, Save and Close, and never leaves the dialog.
    await user.tab();
    expect(screen.getByRole("button", { name: "Save habit" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Habit name" })).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("can keep its description for screen readers only", async () => {
    const user = userEvent.setup();
    render(
      <Dialog
        title="Share"
        description="Copy the link to your rank card."
        hideDescription
        trigger={<Button>Share</Button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Share" }));
    expect(await screen.findByRole("dialog", { name: "Share" })).toHaveAccessibleDescription(
      "Copy the link to your rank card.",
    );
    expect(screen.getByText("Copy the link to your rank card.")).toHaveClass("sr-only");
  });
});

describe("ConfirmDialog", () => {
  it("focuses Cancel first and confirms only on the confirm button", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        title="Delete this habit?"
        description="Its history goes too. This can't be undone."
        confirmLabel="Delete habit"
        onConfirm={onConfirm}
        trigger={<Button variant="destructive">Delete</Button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(
      await screen.findByRole("alertdialog", { name: "Delete this habit?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();

    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(await screen.findByRole("button", { name: "Delete habit" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
