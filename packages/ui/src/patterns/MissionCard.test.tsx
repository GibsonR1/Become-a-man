import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MissionCard, type MissionStatus } from "./MissionCard";

const MISSION = {
  title: "Start one conversation with a stranger",
  pillar: "connection",
  source: "From lesson: Opening lines",
  xp: 30,
} as const;

function Harness({ onDone = () => undefined }: { onDone?: () => void }) {
  const [status, setStatus] = useState<MissionStatus>("pending");
  return (
    <MissionCard
      mission={MISSION}
      status={status}
      onDone={() => {
        onDone();
        setStatus("done");
      }}
      onSkip={() => {
        setStatus("skipped");
      }}
      onUndo={() => {
        setStatus("pending");
      }}
    />
  );
}

describe("MissionCard", () => {
  it("marks done from the keyboard, announces it and moves focus to Undo", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    render(<Harness onDone={onDone} />);
    screen.getByRole("button", { name: `Done: ${MISSION.title}` }).focus();
    await user.keyboard("{Enter}");
    expect(onDone).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Mission done. Plus 30 XP.");
    expect(screen.getByText(MISSION.title)).toHaveClass("line-through");
    expect(screen.getByText("Done · +30 XP")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: `Undo: ${MISSION.title}` })).toHaveFocus();
    expect(screen.getByTestId("mission-check")).toBeInTheDocument();
  });

  it("skips, then undoes back to pending", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: `Skip: ${MISSION.title}` }));
    expect(screen.getByRole("status")).toHaveTextContent("Mission skipped.");
    expect(screen.getByText("Skipped")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: `Undo: ${MISSION.title}` }));
    expect(screen.getByRole("button", { name: `Done: ${MISSION.title}` })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("says Overdue in words", () => {
    render(<MissionCard mission={MISSION} status="overdue" onDone={vi.fn()} onSkip={vi.fn()} />);
    expect(screen.getByText("Overdue")).toBeInTheDocument();
  });

  it("explains an empty slot", () => {
    render(<MissionCard mission={null} status="pending" onDone={vi.fn()} onSkip={vi.fn()} />);
    expect(screen.getByText(/No mission yet/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
