import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Textarea } from "./Textarea";

describe("Textarea", () => {
  it("shows a live count and announces how many characters are left near the limit", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Note" maxLength={10} showCount />);
    const box = screen.getByRole("textbox", { name: "Note" });
    expect(screen.getByText("0 / 10")).toBeInTheDocument();

    await user.type(box, "abcdefgh");
    expect(screen.getByText("8 / 10")).toBeInTheDocument();
    expect(screen.queryByText(/characters left/)).not.toBeInTheDocument();

    await user.type(box, "i");
    expect(screen.getByText("1 characters left")).toBeInTheDocument();
    expect(box).toHaveAccessibleDescription("9 / 10");
  });

  it("stops at maxLength", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Note" maxLength={3} />);
    await user.type(screen.getByRole("textbox", { name: "Note" }), "abcdef");
    expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("abc");
  });

  it("grows with its content when autoGrow is on", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Journal" autoGrow />);
    const box = screen.getByRole("textbox", { name: "Journal" });
    Object.defineProperty(box, "scrollHeight", { configurable: true, value: 180 });
    await user.type(box, "line");
    expect(box.style.height).toBe("180px");
  });
});
