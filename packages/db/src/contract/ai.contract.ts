import type { CoachStreamEvent } from "../repositories";
import { beforeEach, describe, expect, it } from "vitest";
import { isSortedBy, rejectsWith, type ContractFixture, type MakeFixture } from "./harness";

async function collect(stream: AsyncIterable<CoachStreamEvent>): Promise<CoachStreamEvent[]> {
  const events: CoachStreamEvent[] = [];
  for await (const event of stream) events.push(event);
  return events;
}

export function runCoachContract(make: MakeFixture): void {
  describe("CoachRepository and ReviewRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("streams a reply in tokens, then a next action, and saves both messages", async () => {
      const thread = await f.ds.coach.createThread(f.userA, "coach", "Training");
      const before = await f.ds.coach.usage(f.userA);
      const events = await collect(
        f.ds.coach.streamReply(f.userA, thread.id, "I keep skipping the gym"),
      );
      const tokens = events.flatMap((e) => (e.type === "token" ? [e.text] : []));
      expect(tokens.length).toBeGreaterThan(5);
      expect(events.at(-2)?.type).toBe("next_action");
      expect(events.at(-1)?.type).toBe("done");
      const messages = await f.ds.coach.messages(f.userA, thread.id);
      expect(messages.map((m) => m.role)).toEqual(["user", "assistant"]);
      expect(messages[1]?.content).toBe(tokens.join(""));
      expect((await f.ds.coach.usage(f.userA)).messagesUsed).toBe(before.messagesUsed + 1);
    });

    it("routes crisis signs to helplines, never coaching", async () => {
      const thread = await f.ds.coach.createThread(f.userA, "coach", "Hard week");
      const events = await collect(
        f.ds.coach.streamReply(f.userA, thread.id, "I don't want to live anymore"),
      );
      expect(events.map((e) => e.type)).toEqual(["crisis", "done"]);
      const messages = await f.ds.coach.messages(f.userA, thread.id);
      expect(messages).toHaveLength(1);
      expect(messages[0]?.crisisFlag).toBe(true);
    });

    it("keeps threads and memory private", async () => {
      const [theirs] = await f.ds.coach.threads(f.userB);
      if (!theirs) throw new Error("fixture: member B has no threads");
      await rejectsWith(f.ds.coach.messages(f.userA, theirs.id), "forbidden");
      await rejectsWith(collect(f.ds.coach.streamReply(f.userA, theirs.id, "hello")), "forbidden");
      const [theirMemory] = await f.ds.coach.memory(f.userB);
      if (!theirMemory) throw new Error("fixture: member B has no memory");
      await rejectsWith(f.ds.coach.forget(f.userA, theirMemory.id), "forbidden");
    });

    it("lets him forget a memory and validates messages", async () => {
      const [fact] = await f.ds.coach.memory(f.userA);
      if (!fact) throw new Error("fixture: member A has no memory");
      await f.ds.coach.forget(f.userA, fact.id);
      expect((await f.ds.coach.memory(f.userA)).map((m) => m.id)).not.toContain(fact.id);
      const thread = await f.ds.coach.createThread(f.userA, "coach", "Empty");
      await rejectsWith(collect(f.ds.coach.streamReply(f.userA, thread.id, "   ")), "invalid");
    });

    it("lists weekly reviews newest first and accepts his own", async () => {
      const reviews = await f.ds.reviews.weekly(f.userA);
      expect(reviews.length).toBeGreaterThan(0);
      expect(isSortedBy(reviews, (r) => r.weekStart, "desc")).toBe(true);
      const latest = reviews[0];
      if (!latest) throw new Error("fixture: no review");
      expect((await f.ds.reviews.accept(f.userA, latest.id)).acceptedAt).not.toBeNull();
      const [theirs] = await f.ds.reviews.weekly(f.userB);
      if (!theirs) throw new Error("fixture: member B has no review");
      await rejectsWith(f.ds.reviews.accept(f.userA, theirs.id), "forbidden");
      expect((await f.ds.reviews.briefing(f.userA, f.today))?.userId).toBe(f.userA);
    });
  });
}
