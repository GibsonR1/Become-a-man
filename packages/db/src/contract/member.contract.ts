import { beforeEach, describe, expect, it } from "vitest";
import {
  isSortedBy,
  rejectsWith,
  unchecked,
  type ContractFixture,
  type MakeFixture,
} from "./harness";

export function runMemberContract(make: MakeFixture): void {
  describe("Auth, profile and Man Profile", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("returns the signed-in member's session", async () => {
      const session = await f.ds.auth.getSession();
      expect(session).toMatchObject({
        userId: f.userA,
        tier: "core",
        onboarded: true,
        role: "member",
      });
    });

    it("reads and updates his profile, but never xp or rank", async () => {
      const profile = await f.ds.profiles.get(f.userA);
      const updated = await f.ds.profiles.update(f.userA, {
        displayName: "Jim",
        timezone: "Europe/Dublin",
      });
      expect(updated).toMatchObject({
        displayName: "Jim",
        timezone: "Europe/Dublin",
        xp: profile.xp,
        rank: profile.rank,
      });
      await rejectsWith(f.ds.profiles.update(f.userA, unchecked({ xp: 999999 })), "invalid");
      await rejectsWith(f.ds.profiles.update(f.userA, { timezone: "Mars/Base" }), "invalid");
    });

    it("saves the Man Profile and validates it", async () => {
      const current = await f.ds.manProfile.get(f.userA);
      if (!current) throw new Error("fixture: member A has no Man Profile");
      const { userId, updatedAt, ...input } = current;
      const saved = await f.ds.manProfile.save(f.userA, { ...input, coachingStyle: "stoic" });
      expect(saved.coachingStyle).toBe("stoic");
      await rejectsWith(
        f.ds.manProfile.save(f.userA, { ...input, minutesPerDay: unchecked(30) }),
        "invalid",
      );
    });

    it("keeps pillar scores oldest week first, with the latest six", async () => {
      const history = await f.ds.scores.history(f.userA, 4);
      expect(new Set(history.map((s) => s.weekStart)).size).toBeLessThanOrEqual(4);
      expect(isSortedBy(history, (s) => s.weekStart, "asc")).toBe(true);
      expect(history.every((s) => s.userId === f.userA)).toBe(true);
      expect(Object.keys((await f.ds.scores.latest(f.userA)) ?? {})).toHaveLength(6);
    });

    it("saves the dashboard layout", async () => {
      const saved = await f.ds.dashboard.saveLayout(f.userA, {
        cards: [{ id: "today", visible: true, pinned: true, order: 0 }],
      });
      expect((await f.ds.dashboard.getLayout(f.userA)).cards).toEqual(saved.cards);
      await rejectsWith(
        f.ds.dashboard.saveLayout(
          f.userA,
          unchecked({ cards: [{ id: "weather", visible: true, pinned: false, order: 0 }] }),
        ),
        "invalid",
      );
    });
  });

  describe("Notifications and billing", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("lists newest first, marks read, and keeps others' notifications private", async () => {
      const mine = await f.ds.notifications.list(f.userA);
      expect(mine.length).toBeGreaterThan(0);
      expect(isSortedBy(mine, (n) => n.createdAt, "desc")).toBe(true);
      const unread = mine.find((n) => n.readAt === null);
      if (unread)
        expect((await f.ds.notifications.markRead(f.userA, unread.id)).readAt).not.toBeNull();
      await f.ds.notifications.markAllRead(f.userA);
      expect((await f.ds.notifications.list(f.userA)).every((n) => n.readAt !== null)).toBe(true);
      const [theirs] = await f.ds.notifications.list(f.userB);
      if (!theirs) throw new Error("fixture: member B has no notifications");
      await rejectsWith(f.ds.notifications.markRead(f.userA, theirs.id), "forbidden");
    });

    it("updates notification preferences with validation", async () => {
      expect(
        (await f.ds.notifications.updatePreferences(f.userA, { emailProduct: true })).emailProduct,
      ).toBe(true);
      await rejectsWith(
        f.ds.notifications.updatePreferences(f.userA, { quietStart: "25:00" }),
        "invalid",
      );
    });

    it("returns each member's own subscription", async () => {
      expect((await f.ds.billing.subscription(f.userA)).tier).toBe("core");
      expect((await f.ds.billing.subscription(f.userB)).tier).toBe("pro");
    });
  });
}
