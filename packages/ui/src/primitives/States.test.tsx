import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { DEFAULT_ERROR_BODY, EmptyState, ErrorState, LoadingState } from "./States";

describe("EmptyState", () => {
  it.each(["default", "compact"] as const)(
    "shows what is missing and the next step (%s)",
    (variant) => {
      render(
        <EmptyState
          variant={variant}
          title="No habits yet."
          body="Add the one habit you'll keep this week."
          action={<Button>Add a habit</Button>}
        />,
      );
      expect(screen.getByText("No habits yet.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Add a habit" })).toBeInTheDocument();
    },
  );
});

describe("ErrorState", () => {
  it("uses the house copy by default and is announced", () => {
    render(<ErrorState />);
    expect(screen.getByRole("alert")).toHaveTextContent(DEFAULT_ERROR_BODY);
    expect(DEFAULT_ERROR_BODY).toBe("We couldn’t load this. Check your connection and try again.");
  });

  it("shows a loading retry button until the retry settles", async () => {
    const user = userEvent.setup();
    let finish: () => void = () => undefined;
    const onRetry = () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      });
    render(<ErrorState onRetry={onRetry} />);
    const button = screen.getByRole("button", { name: "Try again" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    finish();
    await waitFor(() => {
      expect(button).not.toHaveAttribute("aria-busy");
    });
  });

  it("uses an h1 when it fills the page", () => {
    render(<ErrorState variant="full-page" title="This page didn't load" />);
    expect(
      screen.getByRole("heading", { level: 1, name: "This page didn't load" }),
    ).toBeInTheDocument();
  });
});

describe("LoadingState", () => {
  it("is a busy status region with a label for screen readers", () => {
    render(<LoadingState label="Loading your habits" />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveTextContent("Loading your habits");
  });
});
