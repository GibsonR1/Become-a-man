import { beforeEach, describe, expect, it } from "vitest";
import { isSortedBy, rejectsWith, type ContractFixture, type MakeFixture } from "./harness";

export function runCommunityContract(make: MakeFixture): void {
  describe("CommunityRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("pages the feed newest first and hides squads he isn't in", async () => {
      const page = await f.ds.community.feed(f.userA, { limit: 50 });
      expect(isSortedBy(page.items, (p) => p.createdAt, "desc")).toBe(true);
      const mySquads = new Set((await f.ds.community.squads(f.userA)).map((s) => s.id));
      expect(page.items.every((p) => p.squadId === null || mySquads.has(p.squadId))).toBe(true);
      const theirFeed = await f.ds.community.feed(f.userB, { limit: 50 });
      expect(theirFeed.items.some((p) => p.squadId !== null)).toBe(true);
    });

    it("posts, comments, reacts and removes his own post", async () => {
      const post = await f.ds.community.createPost(f.userA, { body: "Day 30. Still going." });
      expect(post.sample).toBe(false);
      await f.ds.community.addComment(f.userA, { postId: post.id, body: "Proud of this." });
      expect(await f.ds.community.comments(f.userA, post.id)).toHaveLength(1);
      expect(await f.ds.community.toggleReaction(f.userB, post.id)).toBe(1);
      expect(await f.ds.community.toggleReaction(f.userB, post.id)).toBe(0);
      await rejectsWith(f.ds.community.removePost(f.userB, post.id), "forbidden");
      await f.ds.community.removePost(f.userA, post.id);
      expect(
        (await f.ds.community.feed(f.userA, { limit: 100 })).items.map((p) => p.id),
      ).not.toContain(post.id);
    });

    it("validates posts and keeps squad posts inside the squad", async () => {
      await rejectsWith(f.ds.community.createPost(f.userA, { body: "" }), "invalid");
      await rejectsWith(f.ds.community.createPost(f.userA, { body: "x".repeat(2001) }), "invalid");
      const [theirSquad] = await f.ds.community.squads(f.userB);
      if (!theirSquad) throw new Error("fixture: member B has no squad");
      await rejectsWith(
        f.ds.community.createPost(f.userA, { body: "Hi", squadId: theirSquad.id }),
        "forbidden",
      );
    });

    it("files reports and lists events in date order", async () => {
      const [post] = (await f.ds.community.feed(f.userA)).items;
      if (!post) throw new Error("fixture: empty feed");
      expect(
        (
          await f.ds.community.report(f.userA, {
            targetType: "post",
            targetId: post.id,
            reason: "Spam.",
          })
        ).status,
      ).toBe("open");
      const events = await f.ds.community.events();
      expect(isSortedBy(events, (e) => e.startsAt, "asc")).toBe(true);
    });

    it("only lets partners answer their own partnership", async () => {
      const partnership = await f.ds.community.partnership(f.userB);
      if (!partnership) throw new Error("fixture: member B has no partner");
      await rejectsWith(
        f.ds.community.respondToPartnership(f.userA, partnership.id, false),
        "forbidden",
      );
      expect(
        (await f.ds.community.respondToPartnership(f.userB, partnership.id, true)).status,
      ).toBe("active");
    });
  });

  describe("GamificationRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("lists badges, his badges and XP newest first", async () => {
      const badges = await f.ds.gamification.badges();
      expect(isSortedBy(badges, (b) => b.sort, "asc")).toBe(true);
      expect((await f.ds.gamification.userBadges(f.userA)).every((b) => b.userId === f.userA)).toBe(
        true,
      );
      const xp = await f.ds.gamification.xpEvents(f.userA, { limit: 20 });
      expect(xp.items.every((e) => e.userId === f.userA)).toBe(true);
      expect(isSortedBy(xp.items, (e) => e.createdAt, "desc")).toBe(true);
    });

    it("updates his challenge entry and ranks the leaderboard", async () => {
      const [challenge] = await f.ds.gamification.challenges();
      if (!challenge) throw new Error("fixture: no challenges");
      const entry = await f.ds.gamification.updateEntry(f.userA, {
        challengeId: challenge.id,
        value: 999,
      });
      expect(entry.value).toBe(999);
      const board = await f.ds.gamification.leaderboard(challenge.id);
      expect(isSortedBy(board, (e) => e.value, "desc")).toBe(true);
      await rejectsWith(
        f.ds.gamification.updateEntry(f.userA, { challengeId: challenge.id, value: -5 }),
        "invalid",
      );
    });
  });
}
