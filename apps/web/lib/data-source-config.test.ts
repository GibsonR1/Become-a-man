// @vitest-environment node
import { describe, expect, it } from "vitest";
import { devRoutesEnabled, resolveDataSourceKind } from "./data-source-config";
import { parsePersona, parseScenario, parseSessionId } from "./mock-cookies";

describe("resolveDataSourceKind", () => {
  it("defaults to mock and accepts supabase", () => {
    expect(resolveDataSourceKind({})).toBe("mock");
    expect(resolveDataSourceKind({ DATA_SOURCE: "supabase", VERCEL_ENV: "production" })).toBe(
      "supabase",
    );
  });

  it("refuses mock data in production", () => {
    expect(() => resolveDataSourceKind({ DATA_SOURCE: "mock", VERCEL_ENV: "production" })).toThrow(
      /not allowed in production/,
    );
    expect(() => resolveDataSourceKind({ VERCEL_ENV: "production" })).toThrow(
      /not allowed in production/,
    );
  });

  it("allows mock data in preview and local builds", () => {
    expect(resolveDataSourceKind({ DATA_SOURCE: "mock", VERCEL_ENV: "preview" })).toBe("mock");
  });

  it("rejects anything else", () => {
    expect(() => resolveDataSourceKind({ DATA_SOURCE: "postgres" })).toThrow(/must be/);
  });
});

describe("devRoutesEnabled", () => {
  it("is on only for mock data outside production builds", () => {
    expect(devRoutesEnabled({ NODE_ENV: "development", DATA_SOURCE: "mock" })).toBe(true);
    expect(devRoutesEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(devRoutesEnabled({ NODE_ENV: "production", DATA_SOURCE: "mock" })).toBe(false);
    expect(devRoutesEnabled({ NODE_ENV: "development", DATA_SOURCE: "supabase" })).toBe(false);
  });
});

describe("mock cookies", () => {
  it("accepts only known personas and scenarios", () => {
    expect(parsePersona("pro")).toBe("pro");
    expect(parsePersona("root")).toBeNull();
    expect(parsePersona(undefined)).toBeNull();
    expect(parseScenario("slow")).toBe("slow");
    expect(parseScenario("chaos")).toBe("default");
  });

  it("accepts only safe session ids", () => {
    expect(parseSessionId("abc12345")).toBe("abc12345");
    expect(parseSessionId("../../etc")).toBe("shared");
    expect(parseSessionId(undefined)).toBe("shared");
  });
});
