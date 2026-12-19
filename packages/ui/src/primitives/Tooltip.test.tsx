import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip } from "./Tooltip";

describe("Tooltip", () => {
  it("opens on keyboard focus and on hover, and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Days in a row you kept every habit">
        <button type="button">Streak</button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Days in a row you kept every habit",
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await user.hover(screen.getByRole("button", { name: "Streak" }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });

  it("describes its trigger for screen readers while open", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="More about this">
        <button type="button">Info</button>
      </Tooltip>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    expect(screen.getByRole("button", { name: "Info" })).toHaveAccessibleDescription(
      "More about this",
    );
  });
});
