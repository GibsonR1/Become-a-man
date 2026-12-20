import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalculatorResult } from "./CalculatorResult";

describe("CalculatorResult", () => {
  it("lists each result with its label", () => {
    render(
      <CalculatorResult
        title="Your daily targets"
        items={[
          { label: "Calories", value: "2,650 kcal", hint: "To hold your weight" },
          { label: "Protein", value: "165 g" },
        ]}
      />,
    );
    const region = screen.getByRole("region", { name: "Your daily targets" });
    expect(within(region).getByText("Calories").nextElementSibling).toHaveTextContent("2,650 kcal");
    expect(within(region).getByText("To hold your weight")).toBeInTheDocument();
  });

  it("says what to do when there are no results yet", () => {
    render(<CalculatorResult title="Your daily targets" items={[]} />);
    expect(screen.getByText("Fill in the form to see your numbers.")).toBeInTheDocument();
  });
});
