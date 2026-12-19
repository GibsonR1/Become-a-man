import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("px-2", false, null, undefined, "py-1", { hidden: false, block: true })).toBe(
      "px-2 py-1 block",
    );
  });

  it("lets a later Tailwind class win over a conflicting earlier one", () => {
    expect(cn("px-2 text-sm", "px-4")).toBe("text-sm px-4");
    expect(cn("bg-red-500", ["bg-blue-500"])).toBe("bg-blue-500");
  });

  it("returns an empty string for no input", () => {
    expect(cn()).toBe("");
  });
});
