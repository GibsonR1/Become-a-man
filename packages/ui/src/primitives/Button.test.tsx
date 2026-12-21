import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Plus } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import type { ButtonVariant } from "./button-variants";

describe("Button", () => {
  it.each<ButtonVariant>(["primary", "secondary", "ghost", "destructive", "link"])(
    "renders the %s variant",
    (variant) => {
      render(<Button variant={variant}>Save</Button>);
      expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
    },
  );

  it("calls onClick when pressed with the mouse, Enter or Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.tab();
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("while loading sets aria-busy, keeps its name and ignores clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps its label in place while loading so the width does not change", () => {
    const { rerender } = render(<Button>Save changes</Button>);
    expect(screen.getByText("Save changes")).toBeInTheDocument();
    rerender(<Button loading>Save changes</Button>);
    // The label stays rendered (made transparent), so the button keeps its size.
    expect(screen.getByText("Save changes")).toHaveClass("opacity-0");
  });

  it("when disabled stays focusable, is announced as disabled and does nothing", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not submit its form when disabled", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" disabled>
          Send
        </Button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders icons as decoration and supports asChild for links", () => {
    render(
      <>
        <Button leftIcon={<Plus data-testid="icon" />}>Add habit</Button>
        <Button asChild variant="secondary">
          <a href="/pricing">See pricing</a>
        </Button>
      </>,
    );
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link", { name: "See pricing" })).toHaveAttribute("href", "/pricing");
  });
});
