import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Accordion } from "./Accordion";

const ITEMS = [
  {
    value: "cancel",
    title: "Can I cancel any time?",
    content: "Yes, in two clicks from Settings.",
  },
  { value: "free", title: "What is in Free?", content: "Six starter tracks at Foundation level." },
];

describe("Accordion", () => {
  it("opens one item at a time in single mode, with headings and expanded state", async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);
    const first = screen.getByRole("button", { name: "Can I cancel any time?" });
    expect(
      screen.getByRole("heading", { level: 3, name: "Can I cancel any time?" }),
    ).toBeInTheDocument();
    expect(first).toHaveAttribute("aria-expanded", "false");

    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Yes, in two clicks from Settings.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "What is in Free?" }));
    expect(first).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps several open in multiple mode and opens with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Accordion type="multiple" items={ITEMS} headingLevel={2} />);
    await user.tab();
    await user.keyboard("{Enter}");
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Can I cancel any time?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: "What is in Free?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
});
