import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fail, fieldErrorsFrom, ok } from "./actions";

describe("ActionResult", () => {
  it("wraps success and failure", () => {
    expect(ok({ id: "a" })).toEqual({ ok: true, data: { id: "a" } });
    expect(fail("forbidden", "Upgrade to Core to use this.")).toEqual({
      ok: false,
      error: { code: "forbidden", message: "Upgrade to Core to use this." },
    });
    expect(fail("invalid", "Check the form.", { name: "Add a name." })).toEqual({
      ok: false,
      error: { code: "invalid", message: "Check the form.", fieldErrors: { name: "Add a name." } },
    });
  });

  it("turns Zod issues into one message per field", () => {
    const result = z
      .strictObject({ name: z.string().min(1, "Add a name."), age: z.int() })
      .safeParse({ name: "", age: "x", extra: 1 });
    expect(result.success).toBe(false);
    const errors = fieldErrorsFrom(result.error?.issues ?? []);
    expect(errors.name).toBe("Add a name.");
    expect(errors.age).toBeDefined();
    expect(errors._form).toMatch(/extra/);
  });
});
