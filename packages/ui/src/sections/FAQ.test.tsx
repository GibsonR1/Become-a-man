import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FAQ } from "./FAQ";

describe("FAQ", () => {
  it("opens answers under real headings", async () => {
    const user = userEvent.setup();
    render(
      <FAQ
        items={[
          { question: "Can I cancel any time?", answer: "Yes, in Settings. No calls, no forms." },
        ]}
      />,
    );
    const question = screen.getByRole("button", { name: "Can I cancel any time?" });
    expect(question.closest("h3")).not.toBeNull();
    await user.click(question);
    expect(screen.getByText("Yes, in Settings. No calls, no forms.")).toBeVisible();
  });
});
