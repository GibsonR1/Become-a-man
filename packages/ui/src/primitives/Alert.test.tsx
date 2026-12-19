import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert, type AlertTone } from "./Alert";

describe("Alert", () => {
  it.each<AlertTone>(["info", "success", "warning", "danger"])(
    "renders the %s tone with its title",
    (tone) => {
      render(
        <Alert tone={tone} title="Heads up">
          Body text.
        </Alert>,
      );
      expect(screen.getByText("Heads up")).toBeInTheDocument();
    },
  );

  it("can be dismissed when dismissible", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Alert tone="info" title="New this week" dismissible onDismiss={onDismiss} />);
    await user.click(screen.getByRole("button", { name: "Dismiss: New this week" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(screen.queryByText("New this week")).not.toBeInTheDocument();
  });

  it("crisis is announced, has no dismiss button even when asked, and carries no motion classes", () => {
    const { container } = render(
      <Alert tone="crisis" title="You don't have to carry this alone" dismissible>
        Call or text <a href="tel:988">988</a> (US) any time.
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("You don't have to carry this alone");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "988" })).toHaveAttribute("href", "tel:988");
    expect(container.innerHTML).not.toMatch(/animate-|transition/);
  });
});
