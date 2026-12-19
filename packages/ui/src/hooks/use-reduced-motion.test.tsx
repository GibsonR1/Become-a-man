import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installMatchMedia } from "../test-support/match-media";
import { useMediaQuery } from "./use-media-query";
import { REDUCED_MOTION_QUERY, useReducedMotion } from "./use-reduced-motion";

function MotionProbe() {
  return <p>{useReducedMotion() ? "reduced" : "full"}</p>;
}

function WideProbe() {
  return <p>{useMediaQuery("(min-width: 48rem)") ? "wide" : "narrow"}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useReducedMotion", () => {
  it("returns true when the reduced-motion media query matches", () => {
    installMatchMedia({ [REDUCED_MOTION_QUERY]: true });
    render(<MotionProbe />);
    expect(screen.getByText("reduced")).toBeInTheDocument();
  });

  it("returns false when the visitor has not asked for reduced motion", () => {
    installMatchMedia({ [REDUCED_MOTION_QUERY]: false });
    render(<MotionProbe />);
    expect(screen.getByText("full")).toBeInTheDocument();
  });
});

describe("useMediaQuery", () => {
  it("updates when the media query starts or stops matching", () => {
    const media = installMatchMedia({ "(min-width: 48rem)": false });
    render(<WideProbe />);
    expect(screen.getByText("narrow")).toBeInTheDocument();
    act(() => {
      media.set("(min-width: 48rem)", true);
    });
    expect(screen.getByText("wide")).toBeInTheDocument();
  });
});
