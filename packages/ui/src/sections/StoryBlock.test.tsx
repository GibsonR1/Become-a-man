import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoryBlock } from "./StoryBlock";

describe("StoryBlock", () => {
  it("renders the title, story and media slot", () => {
    render(
      <StoryBlock eyebrow="Member zero" title="Why I built this" media={<span>photo</span>}>
        <p>I was the man who meant well and drifted.</p>
      </StoryBlock>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Why I built this" })).toBeInTheDocument();
    expect(screen.getByText("I was the man who meant well and drifted.")).toBeInTheDocument();
    expect(screen.getByText("photo")).toBeInTheDocument();
  });
});
