import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PricingTeaser } from "./PricingTeaser";

describe("PricingTeaser", () => {
  it("summarises tiers and links to pricing", () => {
    render(
      <PricingTeaser
        title="Start free"
        tiers={[
          { tier: "free", price: "$0", summary: "Foundation lessons and the habit tracker." },
          { tier: "pro", price: "$49 / month", summary: "Squads and the simulator." },
        ]}
        cta={{ label: "See all plans", href: "/pricing" }}
      />,
    );
    expect(screen.getByText("Pro (Inner Circle)")).toBeInTheDocument();
    expect(screen.getByText("$49 / month")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all plans" })).toHaveAttribute("href", "/pricing");
  });
});
