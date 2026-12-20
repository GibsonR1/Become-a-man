import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CrisisPanel } from "./CrisisPanel";

const RESOURCES = [
  {
    country: "United States",
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    tel: "988",
    text: "Text 988",
  },
  { country: "United Kingdom and Ireland", name: "Samaritans", phone: "116 123", tel: "116123" },
];

describe("CrisisPanel", () => {
  it("is an alert with tel: links, the helpline finder and no dismiss control", () => {
    const { container } = render(
      <CrisisPanel
        title="You don't have to carry this alone"
        message={<p>Talk to someone now.</p>}
        resources={RESOURCES}
      />,
    );
    const alert = screen.getByRole("alert", { name: "You don't have to carry this alone" });
    expect(screen.getByRole("link", { name: "Call 988" })).toHaveAttribute("href", "tel:988");
    expect(screen.getByRole("link", { name: "Call 116 123" })).toHaveAttribute(
      "href",
      "tel:116123",
    );
    expect(screen.getByText("Text 988")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Find a helpline in your country/ })).toHaveAttribute(
      "href",
      "https://findahelpline.com",
    );
    expect(alert.querySelector("button")).toBeNull();
    expect(container.innerHTML).not.toMatch(/animate-/);
  });
});
