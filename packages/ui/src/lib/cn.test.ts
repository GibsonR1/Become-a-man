import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("px-2", false, null, undefined, "py-1", { hidden: false, block: true })).toBe(
      "px-2 py-1 block",
    );
  });

  it("lets a later class win over a conflicting earlier one", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    expect(cn("bg-bg", ["bg-surface"])).toBe("bg-surface");
    expect(cn("text-text", "text-danger")).toBe("text-danger");
    expect(cn("rounded-md", "rounded-lg")).toBe("rounded-lg");
    expect(cn("text-h1", "text-body")).toBe("text-body");
  });

  it("keeps a token text size and a token text colour together", () => {
    expect(cn("text-body", "text-text-muted")).toBe("text-body text-text-muted");
    expect(cn("text-overline", "text-accent-text")).toBe("text-overline text-accent-text");
  });

  it("returns an empty string for no input", () => {
    expect(cn()).toBe("");
  });
});
