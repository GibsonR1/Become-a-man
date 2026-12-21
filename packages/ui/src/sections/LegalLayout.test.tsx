import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LegalLayout } from "./LegalLayout";

describe("LegalLayout and Prose", () => {
  it("shows the title, the updated date and the draft banner", () => {
    render(
      <LegalLayout title="Privacy policy" updated="2026-12-20" draft>
        <h2>What we collect</h2>
        <p>Only what the academy needs.</p>
      </LegalLayout>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Privacy policy" })).toBeInTheDocument();
    expect(screen.getByText("20 Dec 2026")).toHaveAttribute("datetime", "2026-12-20");
    expect(screen.getByText(/waiting for legal review/)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "What we collect" }).parentElement,
    ).toHaveClass("max-w-prose");
  });

  it("has no banner once reviewed", () => {
    render(
      <LegalLayout title="Terms" updated="2026-12-20">
        <p>x</p>
      </LegalLayout>,
    );
    expect(screen.queryByText(/legal review/)).not.toBeInTheDocument();
  });
});
