import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorks } from "./HowItWorks";

describe("HowItWorks", () => {
  it("is an ordered list of steps with headings", () => {
    render(
      <HowItWorks
        title="How it works"
        steps={[
          { title: "Take the quiz", body: "Ten minutes." },
          { title: "Get your plan", body: "Built around your weakest pillar." },
          { title: "Show up daily", body: "One mission a day." },
        ]}
      />,
    );
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(
      within(list)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(["Take the quiz", "Get your plan", "Show up daily"]);
  });
});
