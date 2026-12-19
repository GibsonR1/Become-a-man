import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

describe.each(["right", "left", "bottom"] as const)("Sheet (%s)", (side) => {
  it("opens as a named modal with a close button and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Sheet
        side={side}
        title="Menu"
        description="Go anywhere in the academy."
        trigger={<Button>Open menu</Button>}
      >
        <a href="/app/learn">Learn</a>
      </Sheet>,
    );
    const trigger = screen.getByRole("button", { name: "Open menu" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog", { name: "Menu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("size-11");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });
});
