import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "./error";

describe("error page", () => {
  it("announces the failure and retries when the button is pressed", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<ErrorPage error={new Error("boom")} retry={retry} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Try again");

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("shows the error reference when Next provides a digest", () => {
    const error = Object.assign(new Error("boom"), { digest: "4186993168" });
    render(<ErrorPage error={error} retry={vi.fn()} />);
    expect(screen.getByText("Error reference: 4186993168")).toBeInTheDocument();
  });

  it("omits the reference when there is no digest", () => {
    render(<ErrorPage error={new Error("boom")} retry={vi.fn()} />);
    expect(screen.queryByText(/Error reference/)).not.toBeInTheDocument();
  });
});
