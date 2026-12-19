import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installMatchMedia } from "../test-support/match-media";
import { ThemeProvider } from "./ThemeProvider";
import { notify, Toasts } from "./Toasts";

beforeEach(() => {
  installMatchMedia();
});

afterEach(() => {
  act(() => {
    notify.dismiss();
  });
  vi.unstubAllGlobals();
});

function renderToasts() {
  return render(
    <ThemeProvider>
      <Toasts />
    </ThemeProvider>,
  );
}

describe("Toasts", () => {
  it("has a labelled region", () => {
    renderToasts();
    expect(screen.getByRole("region", { name: /Notifications/ })).toBeInTheDocument();
  });

  it.each([
    ["success", "Habit saved", () => notify.success("Habit saved")],
    ["info", "Your weekly review is ready", () => notify.info("Your weekly review is ready")],
    [
      "error",
      "We couldn't save that. Try again.",
      () => notify.error("We couldn't save that. Try again."),
    ],
  ] as const)("shows a %s toast inside a polite live region", async (_tone, text, show) => {
    renderToasts();
    act(() => {
      show();
    });
    const toast = await screen.findByText(text);
    expect(toast.closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
  });

  it("shows XP as a bronze toast with the amount and the reason", async () => {
    renderToasts();
    act(() => {
      notify.xp(20, "Lesson complete");
    });
    expect(await screen.findByText("+20 XP")).toBeInTheDocument();
    expect(screen.getByText("Lesson complete")).toBeInTheDocument();
  });

  it("keeps error toasts until they are dismissed", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) });
    renderToasts();
    act(() => {
      notify.error("We couldn't save that. Try again.");
      notify.success("Saved");
    });
    expect(await screen.findByText("We couldn't save that. Try again.")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    await waitFor(() => {
      expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    });
    expect(screen.getByText("We couldn't save that. Try again.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close toast" }));
    await waitFor(() => {
      expect(screen.queryByText("We couldn't save that. Try again.")).not.toBeInTheDocument();
    });
    vi.useRealTimers();
  });
});
