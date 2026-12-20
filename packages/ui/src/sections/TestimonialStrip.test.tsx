import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestimonialStrip } from "./TestimonialStrip";

describe("TestimonialStrip", () => {
  it("renders nothing for an empty array (Q26)", () => {
    const { container } = render(<TestimonialStrip items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders consented testimonials and labels sample data", () => {
    render(
      <TestimonialStrip
        items={[{ quote: "I train before work now.", name: "James", detail: "Core" }]}
        sample
      />,
    );
    expect(screen.getByRole("figure")).toHaveTextContent("“I train before work now.”");
    expect(screen.getByText("Sample")).toBeInTheDocument();
  });
});
