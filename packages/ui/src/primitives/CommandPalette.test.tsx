import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { CommandPalette, type CommandItem } from "./CommandPalette";

const ITEMS: CommandItem[] = [
  { id: "learn", label: "Learn", group: "Go to", href: "/app/learn" },
  { id: "coach", label: "Coach", group: "Go to", href: "/app/coach" },
  {
    id: "be-one",
    label: "Be one",
    group: "Library",
    href: "/app/library?q=Be+one",
    keywords: ["quote"],
  },
];

function Harness({ onSelect }: { onSelect: (href: string) => void }) {
  const [open, setOpen] = useState(true);
  return <CommandPalette open={open} onOpenChange={setOpen} items={ITEMS} onSelect={onSelect} />;
}

describe("CommandPalette", () => {
  it("filters as he types and opens the chosen item with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();
    await user.type(input, "coa");
    expect(screen.getByRole("option", { name: "Coach" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Learn" })).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("/app/coach");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("matches whole substrings of names and keywords, not scattered letters", async () => {
    const user = userEvent.setup();
    render(<Harness onSelect={vi.fn()} />);
    const input = screen.getByRole("combobox");
    await user.type(input, "ln");
    // "Learn" has an l and an n, but not "ln" together, so a fuzzy match would wrongly keep it.
    expect(screen.queryByRole("option", { name: "Learn" })).not.toBeInTheDocument();
    await user.clear(input);
    await user.type(input, "quote");
    expect(screen.getByRole("option", { name: "Be one" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Learn" })).not.toBeInTheDocument();
  });

  it("groups results and says when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Harness onSelect={vi.fn()} />);
    expect(screen.getByRole("dialog", { name: "Search" })).toBeInTheDocument();
    expect(screen.getByText("Library")).toBeInTheDocument();
    await user.type(screen.getByRole("combobox"), "zzzz");
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
  });
});
