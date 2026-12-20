import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PricingCard } from "./PricingCard";

const CORE = {
  tier: "core",
  tagline: "Everything you need to train every pillar.",
  price: { monthly: 19, yearly: 190 },
  features: ["All tracks, all levels", "300 coach messages a month"],
  cta: { label: "Start 7-day trial", href: "/join?plan=core" },
} as const;

describe("PricingCard", () => {
  it("shows the monthly price, features and one CTA", () => {
    render(<PricingCard {...CORE} interval="month" highlighted />);
    const card = screen.getByRole("article", { name: "Core plan" });
    expect(card).toHaveTextContent("$19/ month");
    expect(card).toHaveTextContent("Recommended");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Start 7-day trial: Core" })).toHaveAttribute(
      "href",
      "/join?plan=core",
    );
  });

  it("shows the yearly price with its monthly equivalent", () => {
    render(<PricingCard {...CORE} interval="year" />);
    expect(screen.getByRole("article")).toHaveTextContent("$190/ year");
    expect(screen.getByText("$15.83 a month, billed yearly")).toBeInTheDocument();
  });

  it("replaces the CTA with Your plan on the current plan", () => {
    render(<PricingCard {...CORE} interval="month" current />);
    expect(screen.getByText("Current plan")).toBeInTheDocument();
    expect(screen.getByText("Your plan")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("uses the Q14 labels and says By application for Forge", () => {
    render(
      <PricingCard
        tier="pro"
        tagline="t"
        price={{ monthly: 49, yearly: 490 }}
        interval="month"
        features={[]}
        cta={CORE.cta}
      />,
    );
    render(
      <PricingCard
        tier="forge"
        tagline="t"
        price={null}
        interval="month"
        features={[]}
        cta={{ label: "Apply", href: "/forge" }}
      />,
    );
    expect(screen.getByRole("article", { name: "Pro (Inner Circle) plan" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Forge plan" })).toHaveTextContent("By application");
  });
});
