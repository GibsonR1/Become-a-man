import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmailCaptureForm, type EmailCaptureResult } from "./EmailCaptureForm";

describe("EmailCaptureForm", () => {
  it("shows a field error for an invalid email and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<EmailCaptureForm source="waitlist" ctaLabel="Join the waitlist" onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: /Email/ }), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Join the waitlist" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: /Email/ })).toHaveAccessibleDescription(
      "Enter an email address like name@example.com.",
    );
  });

  it("submits the normalised email with consent and source, shows loading, then success", async () => {
    const user = userEvent.setup();
    let resolve: (value: EmailCaptureResult) => void = () => undefined;
    const onSubmit = vi.fn(() => new Promise<EmailCaptureResult>((r) => (resolve = r)));
    render(<EmailCaptureForm source="resources" ctaLabel="Send it to me" onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: /Email/ }), " Man@Example.com ");
    await user.click(
      screen.getByRole("checkbox", { name: "Send me the weekly letter. Unsubscribe any time." }),
    );
    await user.click(screen.getByRole("button", { name: "Send it to me" }));
    expect(onSubmit).toHaveBeenCalledWith({
      email: "man@example.com",
      consent: true,
      source: "resources",
    });
    expect(screen.getByRole("button", { name: /Send it to me/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    resolve({ ok: true });
    expect(await screen.findByText("Check your inbox.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Check your inbox.");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("announces a server error politely and keeps the form", async () => {
    const user = userEvent.setup();
    render(
      <EmailCaptureForm
        source="waitlist"
        ctaLabel="Join"
        onSubmit={() =>
          Promise.resolve({ ok: false, message: "That email is already on the list." })
        }
      />,
    );
    await user.type(screen.getByRole("textbox", { name: /Email/ }), "a@b.co");
    await user.click(screen.getByRole("button", { name: "Join" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "That email is already on the list.",
    );
    expect(screen.getByRole("textbox", { name: /Email/ })).toBeInTheDocument();
  });
});
