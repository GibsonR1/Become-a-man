import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonCard } from "./LessonCard";

const base = {
  href: "/app/learn/character/discipline/first-hour",
  number: 3,
  title: "Win the first hour",
  durationMinutes: 8,
  level: "foundation",
  pillar: "character",
} as const;

describe("LessonCard", () => {
  it("is one link with the number, level, duration and state", () => {
    render(<LessonCard {...base} state="not-started" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", base.href);
    expect(link).toHaveTextContent("Lesson 3 · Foundation level");
    expect(link).toHaveTextContent("8 min");
    expect(link).toHaveTextContent("Not started");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(link.querySelector("button")).toBeNull();
  });

  it("shows progress in words while in progress", () => {
    render(<LessonCard {...base} state="in-progress" progress={40} />);
    expect(screen.getByRole("link")).toHaveTextContent("In progress, 40%");
  });

  it("marks complete with a check", () => {
    render(<LessonCard {...base} state="complete" variant="card" />);
    expect(screen.getByRole("link")).toHaveTextContent("Complete");
    expect(document.querySelector(".lucide-check")).toBeInTheDocument();
  });

  it("says Locked and names the tier", () => {
    render(<LessonCard {...base} level="builder" state="locked" requiredTier="core" />);
    const link = screen.getByRole("link");
    expect(link).toHaveTextContent("Builder level");
    expect(link).toHaveTextContent("Locked");
    expect(link).toHaveTextContent("Core");
    expect(document.querySelector(".lucide-lock")).toBeInTheDocument();
  });
});
