import { describe, expect, it } from "vitest";
import { DATA_SOURCES } from "./index";

describe("DATA_SOURCES", () => {
  it("offers the mock and Supabase data sources, mock first", () => {
    expect(DATA_SOURCES).toEqual(["mock", "supabase"]);
  });
});
