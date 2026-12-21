import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Kbd } from "./Kbd";
import { Skeleton } from "./Skeleton";
import { SkipLink } from "./SkipLink";
import { Spinner } from "./Spinner";
import { VisuallyHidden } from "./VisuallyHidden";

describe("Skeleton", () => {
  it.each(["text", "circle", "rect", "card"] as const)(
    "renders the %s shape hidden from screen readers",
    (shape) => {
      const { container } = render(<Skeleton shape={shape} />);
      const el = container.firstElementChild;
      expect(el).toHaveAttribute("aria-hidden", "true");
      expect(el).toHaveAttribute("data-shape", shape);
      // Pulses, but not when reduced motion is on.
      expect(el).toHaveClass("animate-pulse", "motion-reduce:animate-none");
    },
  );
});

describe("Spinner", () => {
  it("announces its label as a status", () => {
    render(<Spinner label="Loading lessons" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading lessons");
  });

  it("is silent decoration with label null", () => {
    render(<Spinner label={null} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("Kbd", () => {
  it("renders each key", () => {
    const { container } = render(<Kbd keys={["Ctrl", "K"]} />);
    expect([...container.querySelectorAll("kbd")].map((k) => k.textContent)).toEqual(["Ctrl", "K"]);
  });
});

describe("VisuallyHidden", () => {
  it("keeps text for screen readers", () => {
    render(
      <button type="button">
        <span aria-hidden="true">✕</span>
        <VisuallyHidden>Close</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});

describe("SkipLink", () => {
  it("is the first Tab stop and points at the main content", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink />
        <a href="/home">Home</a>
        <main id="main">Content</main>
      </>,
    );
    await user.tab();
    const link = screen.getByRole("link", { name: "Skip to main content" });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("href", "#main");
    expect(link).toHaveClass("sr-only", "focus:not-sr-only");
  });
});
