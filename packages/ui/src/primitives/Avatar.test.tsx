import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, initialsOf } from "./Avatar";

describe("initialsOf", () => {
  it("takes the first letters of the first and last words", () => {
    expect(initialsOf("Gibson")).toBe("G");
    expect(initialsOf("marcus aurelius")).toBe("MA");
    expect(initialsOf("  John  Paul  Jones ")).toBe("JJ");
    expect(initialsOf("")).toBe("");
  });
});

describe("Avatar", () => {
  it.each(["xs", "sm", "md", "lg", "xl"] as const)(
    "shows initials at size %s when there is no photo",
    (size) => {
      render(<Avatar name="Marcus Aurelius" size={size} />);
      expect(screen.getByRole("img", { name: "Marcus Aurelius" })).toHaveTextContent("MA");
    },
  );

  it("draws a rank ring and can be decorative", () => {
    const { container } = render(<Avatar name="Gibson" ring="accent" decorative />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveClass("ring-2", "ring-accent");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
