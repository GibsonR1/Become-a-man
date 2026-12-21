import { localDay } from "@bam/core";
import { describe } from "vitest";
import { createMockDataSource } from "../mock/data-source";
import { personaUserId } from "../mock/seed/personas";
import { runAllContracts } from ".";

const TODAY = new Date("2026-12-18T15:00:00Z");

describe("mock data source", () => {
  runAllContracts(() =>
    Promise.resolve({
      ds: createMockDataSource({ persona: "core", today: TODAY, tokenDelayMs: 0 }),
      userA: personaUserId("core"),
      userB: personaUserId("pro"),
      adminId: personaUserId("admin"),
      today: localDay(TODAY, "Europe/London"),
    }),
  );
});
