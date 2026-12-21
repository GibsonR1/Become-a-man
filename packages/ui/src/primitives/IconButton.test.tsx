import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./IconButton";

describe("IconButton", () => {
  it("is named by its label and shows it as a tooltip on focus", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton label="Open settings" icon={<Settings />} onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Open settings" });
    await user.tab();
    expect(button).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Open settings");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is at least 44 px by class at both sizes", () => {
    render(
      <>
        <IconButton label="Medium" icon={<Settings />} />
        <IconButton label="Large" icon={<Settings />} size="lg" />
      </>,
    );
    expect(screen.getByRole("button", { name: "Medium" })).toHaveClass("size-11");
    expect(screen.getByRole("button", { name: "Large" })).toHaveClass("size-13");
  });
});
