import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TrackerRow } from "./TrackerRow";

const base = {
  date: "2026-12-18",
  metric: "Sleep",
  value: 7.5,
  unit: "h",
  notes: "In bed by 22:30.",
};

describe("TrackerRow", () => {
  it("shows the value, metric, date and notes, and edits", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<TrackerRow {...base} onEdit={onEdit} onDelete={vi.fn()} />);
    expect(screen.getByText("7.5 h")).toBeInTheDocument();
    expect(screen.getByText("Sleep · 18 Dec 2026")).toBeInTheDocument();
    expect(screen.getByText("In bed by 22:30.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit Sleep for 18 Dec 2026" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("asks before deleting, and deletes only on confirm", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TrackerRow {...base} onEdit={vi.fn()} onDelete={onDelete} />);
    await user.click(screen.getByRole("button", { name: "Delete Sleep for 18 Dec 2026" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete this entry?" });
    expect(dialog).toHaveTextContent("Sleep, 7.5 h on 18 Dec 2026. This can't be undone.");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete Sleep for 18 Dec 2026" }));
    await user.click(screen.getByRole("button", { name: "Delete entry" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("shows editing and deleting states", () => {
    const { rerender, container } = render(
      <TrackerRow {...base} onEdit={vi.fn()} onDelete={vi.fn()} state="editing" />,
    );
    expect(screen.getByText("Editing")).toBeInTheDocument();
    rerender(<TrackerRow {...base} onEdit={vi.fn()} onDelete={vi.fn()} state="deleting" />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Deleting the Sleep entry for 18 Dec 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
  });
});
