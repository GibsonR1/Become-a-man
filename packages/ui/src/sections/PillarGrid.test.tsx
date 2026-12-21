import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PillarGrid } from "./PillarGrid";

describe("PillarGrid", () => {
  it("links each pillar under hrefBase with its line and topics", () => {
    render(
      <PillarGrid
        title="Six pillars"
        hrefBase="/academy"
        pillars={[
          {
            key: "mind",
            description: "Think clearly under pressure.",
            topics: ["Mindset", "Self-control"],
          },
          { key: "spirit", description: "Know what you live for.", topics: ["Purpose", "Faith"] },
        ]}
      />,
    );
    const mind = screen.getByRole("link", { name: /Mind/ });
    expect(mind).toHaveAttribute("href", "/academy/mind");
    expect(mind).toHaveTextContent("Mindset · Self-control");
    expect(screen.getByRole("link", { name: /Spirit/ })).toHaveAttribute("href", "/academy/spirit");
  });
});
