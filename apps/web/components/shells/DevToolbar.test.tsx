import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const { DevToolbar } = await import("./DevToolbar");

describe("DevToolbar", () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response("{}", { status: 200 })));

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockClear();
    refresh.mockClear();
  });

  it("is a labelled pill that opens by keyboard", async () => {
    const user = userEvent.setup();
    render(<DevToolbar persona="core" scenario="default" />);
    const pill = screen.getByRole("button", { name: "Developer tools: Core · James, default" });
    expect(pill.closest("[data-devtoolbar]")).not.toBeNull();
    pill.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("region", { name: "Developer tools" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Persona" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Scenario" })).toBeInTheDocument();
  });

  it("switches persona through the dev route, then refreshes", async () => {
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<DevToolbar persona="core" scenario="slow" />);
    await user.click(screen.getByRole("button", { name: /Developer tools/ }));
    await user.click(screen.getByRole("combobox", { name: "Persona" }));
    await user.click(await screen.findByRole("option", { name: "Pro · Daniel" }));
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/dev/persona",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ persona: "pro", scenario: "slow" }),
        }),
      );
    });
    expect(await screen.findByText("Switched.")).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
  });

  it("resets this browser's mock data", async () => {
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<DevToolbar persona="core" scenario="default" />);
    await user.click(screen.getByRole("button", { name: /Developer tools/ }));
    await user.click(screen.getByRole("button", { name: "Reset mock data" }));
    expect(await screen.findByText("Mock data reset.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/dev/reset", { method: "POST" });
  });
});
