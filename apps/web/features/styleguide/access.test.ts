import { describe, expect, it } from "vitest";
import { isStyleguideEnabled } from "./access";

describe("isStyleguideEnabled", () => {
  it("is on in development", () => {
    expect(isStyleguideEnabled({ NODE_ENV: "development" })).toBe(true);
  });

  it("is off in production unless STYLEGUIDE_PUBLIC is exactly true", () => {
    expect(isStyleguideEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isStyleguideEnabled({ NODE_ENV: "production", STYLEGUIDE_PUBLIC: "1" })).toBe(false);
    expect(isStyleguideEnabled({ NODE_ENV: "production", STYLEGUIDE_PUBLIC: "true" })).toBe(true);
  });
});
