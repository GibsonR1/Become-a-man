import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatBubble } from "./ChatBubble";

describe("ChatBubble", () => {
  it("renders a script tag as text, never as HTML", () => {
    const { container } = render(
      <ChatBubble author="member" content={'<script>alert("x")</script>'} />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText('<script>alert("x")</script>')).toBeInTheDocument();
  });

  it("renders the safe markdown subset for the coach", () => {
    const { container } = render(
      <ChatBubble
        author="coach"
        content={"Two things:\n\n- **Sleep** by 22:30\n- [Read this](https://example.com)"}
      />,
    );
    expect(container.querySelector("strong")).toHaveTextContent("Sleep");
    expect(screen.getByRole("link", { name: "Read this" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
    expect(screen.getByText("Coach:")).toHaveClass("sr-only");
  });

  it("shows a caret while streaming that stops with reduced motion", () => {
    render(<ChatBubble author="coach" content="Here is the plan" streaming />);
    expect(screen.getByTestId("chat-caret")).toHaveClass(
      "motion-safe:animate-caret-blink",
      "motion-reduce:animate-none",
    );
  });

  it("shows an error with Retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <ChatBubble
        author="coach"
        content=""
        error="That reply didn't come through."
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("That reply didn't come through.");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("centres system notices", () => {
    render(
      <ChatBubble author="system" content="**Limit reached.** Your messages reset on 1 January." />,
    );
    expect(screen.getByText("Limit reached.").tagName).toBe("STRONG");
  });
});
