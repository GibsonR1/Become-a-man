import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NextActionCard } from "./NextActionCard";

describe("NextActionCard", () => {
  it("adds the action to today, then says it was added", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const { rerender } = render(
      <NextActionCard action="Book the gym session for 7:00 tomorrow." onAddToToday={onAdd} />,
    );
    expect(screen.getByRole("region", { name: "Your next action" })).toHaveTextContent(
      "Book the gym session",
    );
    await user.click(screen.getByRole("button", { name: "Add to today" }));
    expect(onAdd).toHaveBeenCalledOnce();
    rerender(
      <NextActionCard
        action="Book the gym session for 7:00 tomorrow."
        onAddToToday={onAdd}
        added
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Added to today");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
