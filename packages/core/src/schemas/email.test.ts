import { describe, expect, it } from "vitest";
import { emailSchema } from "./email";

describe("emailSchema", () => {
  it("accepts and normalises a real address", () => {
    expect(emailSchema.parse("  Gibson.Test@Example.COM ")).toBe("gibson.test@example.com");
  });

  it("explains an empty or malformed address", () => {
    const empty = emailSchema.safeParse("   ");
    expect(empty.success).toBe(false);
    expect(empty.error?.issues[0]?.message).toBe("Enter your email address.");

    const bad = emailSchema.safeParse("not-an-email");
    expect(bad.success).toBe(false);
    expect(bad.error?.issues[0]?.message).toBe("Enter an email address like name@example.com.");
  });

  it("rejects an address over 254 characters", () => {
    expect(emailSchema.safeParse(`${"a".repeat(250)}@x.io`).success).toBe(false);
  });
});
