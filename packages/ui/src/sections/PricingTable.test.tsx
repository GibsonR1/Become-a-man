import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { BillingInterval } from "../patterns/PricingCard";
import { PricingTable } from "./PricingTable";

function Table() {
  const [interval, setInterval] = useState<BillingInterval>("month");
  return (
    <PricingTable
      title="Plans"
      interval={interval}
      onIntervalChange={setInterval}
      tiers={[
        {
          tier: "core",
          tagline: "t",
          price: { monthly: 19, yearly: 190 },
          features: ["All tracks"],
          cta: { label: "Start", href: "/j" },
        },
      ]}
    />
  );
}

describe("PricingTable and BillingToggle", () => {
  it("switches every card between monthly and yearly", async () => {
    const user = userEvent.setup();
    render(<Table />);
    const group = screen.getByRole("radiogroup", { name: "Billing period" });
    expect(screen.getByRole("radio", { name: "Monthly" })).toBeChecked();
    expect(screen.getByRole("article", { name: "Core plan" })).toHaveTextContent("$19/ month");
    await user.click(screen.getByRole("radio", { name: "Yearly — 2 months free" }));
    expect(screen.getByRole("article", { name: "Core plan" })).toHaveTextContent("$190/ year");
    expect(group).toBeInTheDocument();
  });
});
