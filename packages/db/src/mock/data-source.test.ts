import { localDay } from "@bam/core";
import { describe, expect, it } from "vitest";
import { DataError } from "../errors";
import type { CoachStreamEvent } from "../repositories";
import { createMockDataSource } from "./data-source";
import { getMockStore, resetMockSession } from "./registry";
import { personaUserId } from "./seed/personas";

const TODAY = new Date("2026-12-18T15:00:00Z");

async function collect(stream: AsyncIterable<CoachStreamEvent>): Promise<CoachStreamEvent[]> {
  const events: CoachStreamEvent[] = [];
  for await (const event of stream) events.push(event);
  return events;
}

describe("createMockDataSource scenarios", () => {
  it("default: returns the persona's data", async () => {
    const ds = createMockDataSource({ persona: "core", today: TODAY });
    expect((await ds.habits.list(personaUserId("core"))).length).toBe(4);
  });

  it("signed out: no session", async () => {
    const ds = createMockDataSource({ persona: null, today: TODAY });
    expect(await ds.auth.getSession()).toBeNull();
  });

  it("new persona: signed in but not onboarded", async () => {
    const ds = createMockDataSource({ persona: "new", today: TODAY });
    expect(await ds.auth.getSession()).toMatchObject({ onboarded: false, tier: "free" });
    expect(await ds.manProfile.get(personaUserId("new"))).toBeNull();
  });

  it("empty: the persona keeps his profile but has no data, and content stays", async () => {
    const ds = createMockDataSource({ persona: "core", scenario: "empty", today: TODAY });
    const userId = personaUserId("core");
    expect(await ds.habits.list(userId)).toEqual([]);
    expect((await ds.journal.list(userId)).items).toEqual([]);
    expect(await ds.scores.latest(userId)).toBeNull();
    expect((await ds.profiles.get(userId)).displayName).toBe("James");
    expect((await ds.curriculum.pillars()).length).toBe(6);
  });

  it("error: every data call rejects with unavailable; the session still reads", async () => {
    const ds = createMockDataSource({ persona: "core", scenario: "error", today: TODAY });
    const userId = personaUserId("core");
    expect((await ds.auth.getSession())?.userId).toBe(userId);
    await expect(ds.habits.list(userId)).rejects.toMatchObject({ code: "unavailable" });
    await expect(ds.curriculum.pillars()).rejects.toBeInstanceOf(DataError);
    await expect(collect(ds.coach.streamReply(userId, "x", "hi"))).rejects.toMatchObject({
      code: "unavailable",
    });
  });

  it("slow: calls wait before answering", async () => {
    const ds = createMockDataSource({
      persona: "core",
      scenario: "slow",
      today: TODAY,
      slowMs: 60,
    });
    const started = performance.now();
    await ds.curriculum.pillars();
    expect(performance.now() - started).toBeGreaterThanOrEqual(55);
  });

  it("limit: the coach says the limit is reached, with the reset day", async () => {
    const ds = createMockDataSource({
      persona: "free",
      scenario: "limit",
      today: TODAY,
      tokenDelayMs: 0,
    });
    const userId = personaUserId("free");
    const usage = await ds.coach.usage(userId);
    expect(usage.messagesUsed).toBe(10);
    const thread = await ds.coach.createThread(userId, "coach", "Help");
    const events = await collect(ds.coach.streamReply(userId, thread.id, "How do I start?"));
    expect(events).toEqual([
      { type: "limit", resetsOn: "2026-12-21" },
      { type: "done", messageId: null },
    ]);
    expect(await ds.coach.messages(userId, thread.id)).toEqual([]);
  });

  it("limit on a monthly tier resets on the first of next month", async () => {
    const ds = createMockDataSource({
      persona: "core",
      scenario: "limit",
      today: TODAY,
      tokenDelayMs: 0,
    });
    const userId = personaUserId("core");
    const thread = await ds.coach.createThread(userId, "coach", "Help");
    const [first] = await collect(ds.coach.streamReply(userId, thread.id, "Hi"));
    expect(first).toEqual({ type: "limit", resetsOn: "2027-01-01" });
  });

  it("streams tokens about 30 ms apart by default", async () => {
    const ds = createMockDataSource({ persona: "core", today: TODAY });
    const userId = personaUserId("core");
    const thread = await ds.coach.createThread(userId, "coach", "Sleep");
    const started = performance.now();
    const events = await collect(ds.coach.streamReply(userId, thread.id, "I can't sleep"));
    const tokens = events.filter((e) => e.type === "token").length;
    expect(performance.now() - started).toBeGreaterThanOrEqual(tokens * 25);
  });

  it("enforces the Free habit limit (Q49)", async () => {
    const ds = createMockDataSource({ persona: "free", today: TODAY });
    const userId = personaUserId("free");
    await ds.habits.create(userId, { name: "Read", pillar: "mind", schedule: { type: "daily" } });
    await expect(
      ds.habits.create(userId, { name: "Pray", pillar: "spirit", schedule: { type: "daily" } }),
    ).rejects.toMatchObject({
      code: "forbidden",
    });
  });
});

describe("mock store registry", () => {
  it("keeps one store per session, persona and data variant, and resets a session", () => {
    const a = getMockStore("session-a", "core", "default", TODAY);
    expect(getMockStore("session-a", "core", "slow", TODAY)).toBe(a);
    expect(getMockStore("session-a", "core", "empty", TODAY)).not.toBe(a);
    expect(getMockStore("session-b", "core", "default", TODAY)).not.toBe(a);
    a.sequence = 99;
    expect(resetMockSession("session-a")).toBe(2);
    expect(getMockStore("session-a", "core", "default", TODAY).sequence).toBe(0);
    expect(localDay(a.today, "UTC")).toBe("2026-12-18");
  });

  it("keeps at most 50 stores", () => {
    for (let i = 0; i < 60; i += 1) getMockStore(`bulk-${String(i)}`, null, "default", TODAY);
    const first = getMockStore("bulk-0", null, "default", TODAY);
    expect(first.sequence).toBe(0);
  });
});
