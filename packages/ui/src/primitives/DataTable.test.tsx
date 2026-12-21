import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type DataColumn } from "./DataTable";

interface Member {
  readonly id: string;
  readonly name: string;
  readonly streak: number;
}

const ROWS: Member[] = [
  { id: "1", name: "Marcus", streak: 12 },
  { id: "2", name: "Aaron", streak: 40 },
  { id: "3", name: "Daniel", streak: 3 },
];

const COLUMNS: DataColumn<Member>[] = [
  { key: "name", header: "Name", cell: (r) => r.name, sortValue: (r) => r.name },
  {
    key: "streak",
    header: "Streak",
    cell: (r) => r.streak,
    sortValue: (r) => r.streak,
    align: "end",
  },
];

const EMPTY = { title: "No members yet." };

function names() {
  return within(screen.getByRole("table"))
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent);
}

describe("DataTable", () => {
  it("sorts by a column and updates aria-sort", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(r) => r.id}
        empty={EMPTY}
      />,
    );
    const streakHeader = screen.getByRole("columnheader", { name: /Streak/ });
    expect(streakHeader).toHaveAttribute("aria-sort", "none");

    await user.click(within(streakHeader).getByRole("button"));
    expect(streakHeader).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["Daniel", "Marcus", "Aaron"]);

    await user.click(within(streakHeader).getByRole("button"));
    expect(streakHeader).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["Aaron", "Marcus", "Daniel"]);
  });

  it("shows skeleton rows while loading", () => {
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={[]}
        rowKey={(r) => r.id}
        empty={EMPTY}
        loading
        pageSize={4}
      />,
    );
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading Members");
    expect(screen.queryByText("No members yet.")).not.toBeInTheDocument();
  });

  it("shows the empty state when there are no rows", () => {
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={[]}
        rowKey={(r) => r.id}
        empty={EMPTY}
      />,
    );
    expect(screen.getByText("No members yet.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows the error state with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(r) => r.id}
        empty={EMPTY}
        error={{ onRetry }}
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("pages through rows", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(r) => r.id}
        empty={EMPTY}
        pageSize={2}
      />,
    );
    expect(names()).toEqual(["Marcus", "Aaron"]);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(names()).toEqual(["Daniel"]);
  });

  it("can stack rows as cards on phones", () => {
    render(
      <DataTable
        caption="Members"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(r) => r.id}
        empty={EMPTY}
        mobile="cards"
      />,
    );
    const cards = screen.getByRole("list", { name: "Members" });
    expect(within(cards).getAllByRole("listitem")).toHaveLength(3);
    expect(within(cards).getAllByRole("term")[0]).toHaveTextContent("Name");
  });
});
