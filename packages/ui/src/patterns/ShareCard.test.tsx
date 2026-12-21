import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Trophy } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { ShareCard } from "./ShareCard";

describe("ShareCard", () => {
  it("previews a rank-up story and downloads", async () => {
    const user = userEvent.setup();
    const onDownload = vi.fn();
    render(
      <ShareCard
        kind="rank-up"
        title="Warrior"
        name="Gibson"
        detail="1,500 XP in 41 days"
        rank="warrior"
        onDownload={onDownload}
      />,
    );
    expect(
      screen.getByRole("img", {
        name: "Share image: Gibson, reached Warrior. 1,500 XP in 41 days",
      }),
    ).toHaveAttribute("data-format", "story");
    await user.click(screen.getByRole("button", { name: "Download image" }));
    expect(onDownload).toHaveBeenCalledOnce();
  });

  it("shows a square badge card and a generating state", () => {
    render(
      <ShareCard
        kind="badge"
        title="30-Day Discipline"
        name="Gibson"
        detail="30 check-ins in a row"
        badgeIcon={Trophy}
        format="square"
        onDownload={vi.fn()}
        generating
      />,
    );
    expect(screen.getByRole("img", { name: /earned 30-Day Discipline/ })).toHaveAttribute(
      "data-format",
      "square",
    );
    expect(screen.getByRole("button", { name: /Download image/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Making your image…")).toBeInTheDocument();
  });
});
