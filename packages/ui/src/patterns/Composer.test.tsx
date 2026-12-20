import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Composer } from "./Composer";

describe("Composer", () => {
  it("sends on Enter and adds a line on Shift+Enter", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<Composer onSend={onSend} remaining={{ count: 12, period: "this month" }} />);
    const box = screen.getByRole("textbox", { name: "Message your coach" });
    expect(box).toHaveAccessibleDescription("12 messages left this month");
    await user.type(box, "I keep skipping training");
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    await user.type(box, "What do I do?");
    expect(box).toHaveValue("I keep skipping training\nWhat do I do?");
    await user.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledWith("I keep skipping training\nWhat do I do?");
    expect(box).toHaveValue("");
  });

  it("never sends an empty message", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<Composer onSend={onSend} />);
    await user.type(screen.getByRole("textbox"), "   {Enter}");
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-disabled", "true");
  });

  it("explains why it is disabled and refuses to send", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <Composer
        onSend={onSend}
        disabledReason="You've used this week's 10 messages. Upgrade to Core for 300 a month."
      />,
    );
    const box = screen.getByRole("textbox");
    expect(box).toHaveAttribute("aria-disabled", "true");
    expect(box).toHaveAccessibleDescription(
      "You've used this week's 10 messages. Upgrade to Core for 300 a month.",
    );
    await user.type(box, "hello{Enter}");
    expect(onSend).not.toHaveBeenCalled();
  });
});
