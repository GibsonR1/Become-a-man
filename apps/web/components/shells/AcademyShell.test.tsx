import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
let pathname = "/app/coach";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push, refresh: vi.fn() }),
}));
vi.mock("@/features/auth/actions", () => ({ logOut: vi.fn() }));

const { AcademyShell } = await import("./AcademyShell");
const { ACADEMY_NAV, NOTIFICATIONS_ITEM, SETTINGS_ITEM, UPGRADE_ITEM } =
  await import("@/features/navigation/nav");

const ALL_KEYS = [...ACADEMY_NAV, SETTINGS_ITEM, NOTIFICATIONS_ITEM, UPGRADE_ITEM].map(
  (item) => item.key,
);

async function renderShell(
  props: {
    breakpoint?: "mobile" | "desktop";
    unread?: number | null;
    tier?: "free" | "pro";
    collapsed?: boolean;
  } = {},
) {
  render(
    <AcademyShell
      user={{ name: "James", tier: props.tier ?? "core", role: "member" }}
      profile={Promise.resolve({ xp: 1600, rank: "warrior" })}
      unread={Promise.resolve(props.unread === undefined ? 3 : props.unread)}
      library={Promise.resolve([{ id: "a", title: "Meditations", type: "summary" }])}
      enabledKeys={ALL_KEYS}
      collapsed={props.collapsed ?? false}
      {...(props.breakpoint ? { breakpoint: props.breakpoint } : {})}
    >
      <h1>Coach</h1>
    </AcademyShell>,
  );
  // Let the rank, unread and library promises settle.
  await act(() => Promise.resolve());
}

describe("AcademyShell", () => {
  beforeEach(() => {
    pathname = "/app/coach";
    push.mockReset();
  });

  it("on mobile shows a top bar and a five-item tab bar, with no sidebar", async () => {
    await renderShell({ breakpoint: "mobile" });
    expect(screen.queryByTestId("academy-sidebar")).not.toBeInTheDocument();
    const tabs = screen.getByTestId("tab-bar");
    const items = within(tabs).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    expect(items.map((li) => li.textContent)).toEqual(["Today", "Learn", "Coach", "Track", "More"]);
    expect(within(tabs).getByRole("link", { name: "Coach" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("on desktop shows the sidebar with every section, rank and XP, and no tab bar", async () => {
    await renderShell({ breakpoint: "desktop" });
    expect(screen.queryByTestId("tab-bar")).not.toBeInTheDocument();
    const sidebar = screen.getByTestId("academy-sidebar");
    const nav = within(sidebar).getByRole("navigation", { name: "Main" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(ACADEMY_NAV.map((item) => item.label));
    expect(within(nav).getByRole("link", { name: "Coach" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await within(sidebar).findByRole("img", { name: "Warrior rank" })).toBeInTheDocument();
    expect(within(sidebar).getByRole("progressbar", { name: "Warrior rank" })).toBeInTheDocument();
  });

  it("says the unread count in the bell's name and badge", async () => {
    await renderShell({ breakpoint: "desktop", unread: 3 });
    const bell = screen.getByRole("link", { name: "Notifications, 3 unread" });
    expect(bell).toHaveTextContent("3");
    expect(bell).toHaveAttribute("href", "/app/notifications");
  });

  it("drops the count when there is nothing unread", async () => {
    await renderShell({ breakpoint: "desktop", unread: 0 });
    expect(screen.getByRole("link", { name: "Notifications" })).toBeInTheDocument();
  });

  it("opens More with the rest of the sections, Upgrade for Free and Core, and Log out", async () => {
    const user = userEvent.setup();
    await renderShell({ breakpoint: "mobile", tier: "free" });
    await user.click(screen.getByRole("button", { name: "More" }));
    const sheet = screen.getByRole("dialog", { name: "More" });
    expect(
      within(sheet)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(["Library", "Tools", "Brotherhood", "Profile", "Settings", "Upgrade"]);
    expect(within(sheet).getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("hides Upgrade for Pro members", async () => {
    const user = userEvent.setup();
    await renderShell({ breakpoint: "mobile", tier: "pro" });
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(
      within(screen.getByRole("dialog", { name: "More" })).queryByRole("link", { name: "Upgrade" }),
    ).not.toBeInTheDocument();
  });

  it("opens the command palette from the search button", async () => {
    const user = userEvent.setup();
    await renderShell({ breakpoint: "desktop" });
    await user.click(screen.getByRole("button", { name: /Search sections and the library/ }));
    expect(await screen.findByRole("dialog", { name: "Search" })).toBeInTheDocument();
  });

  it("opens the command palette with Ctrl+K and navigates to the choice", async () => {
    const user = userEvent.setup();
    await renderShell({ breakpoint: "desktop" });
    await user.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("combobox");
    await user.type(input, "Medit");
    await user.keyboard("{Enter}");
    expect(push).toHaveBeenCalledWith("/app/library?q=Meditations");
  });

  it("collapses the sidebar and remembers it in a cookie", async () => {
    const user = userEvent.setup();
    await renderShell({ breakpoint: "desktop" });
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(document.cookie).toContain("bam_sidebar=collapsed");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("puts the skip link first and labels main", async () => {
    await renderShell();
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveTextContent("Skip to main content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });
});
