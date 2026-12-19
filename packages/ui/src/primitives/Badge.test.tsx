import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, type BadgeTone } from "./Badge";

const TONES: BadgeTone[] = ["neutral", "accent", "success", "warning", "danger", "steel"];

describe("Badge", () => {
  it.each(
    TONES.flatMap((tone) =>
      (["solid", "soft"] as const).map((appearance) => [tone, appearance] as const),
    ),
  )("renders %s %s with its text", (tone, appearance) => {
    render(
      <Badge tone={tone} appearance={appearance}>
        Streak kept
      </Badge>,
    );
    expect(screen.getByText("Streak kept")).toHaveAttribute("data-tone", tone);
  });
});
