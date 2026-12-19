import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Popover } from "./Popover";

describe("Popover", () => {
  it("opens next to its trigger as a named panel and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Popover label="How XP works" trigger={<Button variant="secondary">How XP works</Button>}>
        <p>Lessons give 20 XP, missions 30.</p>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "How XP works" }));
    expect(await screen.findByRole("dialog", { name: "How XP works" })).toHaveTextContent(
      "Lessons give 20 XP",
    );
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
