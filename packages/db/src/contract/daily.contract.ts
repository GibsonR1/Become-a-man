import { addDays } from "@bam/core";
import { beforeEach, describe, expect, it } from "vitest";
import {
  isSortedBy,
  rejectsWith,
  unchecked,
  type ContractFixture,
  type MakeFixture,
} from "./harness";

export function runMissionContract(make: MakeFixture): void {
  describe("MissionRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("creates, reads, updates and removes his missions", async () => {
      const created = await f.ds.missions.create(f.userA, {
        date: f.today,
        title: "Call your father",
        pillar: "connection",
      });
      expect(created).toMatchObject({ userId: f.userA, status: "pending", source: "custom" });
      expect((await f.ds.missions.listForDay(f.userA, f.today)).map((m) => m.id)).toContain(
        created.id,
      );
      const done = await f.ds.missions.update(f.userA, created.id, { status: "done" });
      expect(done.status).toBe("done");
      expect(done.completedAt).not.toBeNull();
      const undone = await f.ds.missions.update(f.userA, created.id, { status: "pending" });
      expect(undone.completedAt).toBeNull();
      await f.ds.missions.remove(f.userA, created.id);
      expect((await f.ds.missions.listForDay(f.userA, f.today)).map((m) => m.id)).not.toContain(
        created.id,
      );
    });

    it("never lets another member read or change them", async () => {
      const theirs = await f.ds.missions.create(f.userB, {
        date: f.today,
        title: "Train",
        pillar: "strength",
      });
      expect((await f.ds.missions.listForDay(f.userA, f.today)).map((m) => m.id)).not.toContain(
        theirs.id,
      );
      await rejectsWith(f.ds.missions.update(f.userA, theirs.id, { status: "done" }), "forbidden");
      await rejectsWith(f.ds.missions.remove(f.userA, theirs.id), "forbidden");
    });

    it("rejects invalid input and unknown ids", async () => {
      await rejectsWith(
        f.ds.missions.create(f.userA, { date: "tomorrow", title: "x", pillar: "mind" }),
        "invalid",
      );
      await rejectsWith(
        f.ds.missions.create(f.userA, { date: f.today, title: "", pillar: "mind" }),
        "invalid",
      );
      await rejectsWith(
        f.ds.missions.update(f.userA, "6f1c2b8e-4a5d-4e7f-9a0b-1c2d3e4f5a6b", { status: "done" }),
        "not_found",
      );
    });

    it("lists a range oldest day first", async () => {
      const rows = await f.ds.missions.listRange(f.userA, {
        from: addDays(f.today, -13),
        to: f.today,
      });
      expect(rows.length).toBeGreaterThan(0);
      expect(isSortedBy(rows, (m) => m.date, "asc")).toBe(true);
      await rejectsWith(
        f.ds.missions.listRange(f.userA, { from: f.today, to: addDays(f.today, -1) }),
        "invalid",
      );
    });
  });
}

export function runHabitContract(make: MakeFixture): void {
  describe("HabitRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("creates, updates, archives and logs his habits", async () => {
      const habit = await f.ds.habits.create(f.userA, {
        name: "Cold shower",
        pillar: "character",
        schedule: { type: "daily" },
      });
      const renamed = await f.ds.habits.update(f.userA, habit.id, { name: "Cold shower, 2 min" });
      expect(renamed.name).toBe("Cold shower, 2 min");
      const log = await f.ds.habits.setLog(f.userA, habit.id, f.today, true);
      expect(log).toMatchObject({ habitId: habit.id, date: f.today, done: true });
      const again = await f.ds.habits.setLog(f.userA, habit.id, f.today, false);
      expect(again.id).toBe(log.id);
      expect(again.done).toBe(false);
      const logs = await f.ds.habits.logs(f.userA, { from: f.today, to: f.today });
      expect(logs.filter((l) => l.habitId === habit.id)).toHaveLength(1);
      await f.ds.habits.archive(f.userA, habit.id);
      expect((await f.ds.habits.list(f.userA)).map((h) => h.id)).not.toContain(habit.id);
    });

    it("lists active habits by sort order", async () => {
      const habits = await f.ds.habits.list(f.userA);
      expect(habits.length).toBeGreaterThan(0);
      expect(isSortedBy(habits, (h) => h.sort, "asc")).toBe(true);
    });

    it("never lets another member log or change them", async () => {
      const [theirs] = await f.ds.habits.list(f.userB);
      if (!theirs) throw new Error("fixture: member B has no habits");
      expect((await f.ds.habits.list(f.userA)).map((h) => h.id)).not.toContain(theirs.id);
      await rejectsWith(f.ds.habits.setLog(f.userA, theirs.id, f.today, true), "forbidden");
      await rejectsWith(f.ds.habits.update(f.userA, theirs.id, { name: "Mine now" }), "forbidden");
      await rejectsWith(f.ds.habits.archive(f.userA, theirs.id), "forbidden");
    });

    it("rejects invalid habits", async () => {
      await rejectsWith(
        f.ds.habits.create(f.userA, { name: "", pillar: "mind", schedule: { type: "daily" } }),
        "invalid",
      );
      await rejectsWith(
        f.ds.habits.create(f.userA, {
          name: "x",
          pillar: "mind",
          schedule: { type: "days", days: [9] },
        }),
        "invalid",
      );
    });
  });
}

export function runTrackerContract(make: MakeFixture): void {
  describe("TrackerRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("creates, filters, updates and removes entries, newest first", async () => {
      const entry = await f.ds.trackers.create(f.userA, {
        type: "body",
        metric: "sleep",
        value: 7.5,
        unit: "h",
        date: f.today,
      });
      const workout = await f.ds.trackers.create(f.userA, {
        type: "workout",
        metric: "session",
        value: 1,
        unit: "",
        date: f.today,
        data: { sets: [{ exercise: "Squat", reps: 5, weightKg: 100, personalRecord: false }] },
      });
      expect(workout.type === "workout" && workout.data.sets).toHaveLength(1);
      const body = await f.ds.trackers.list(f.userA, { type: "body" });
      expect(body.every((e) => e.type === "body")).toBe(true);
      expect(isSortedBy(body, (e) => e.date, "desc")).toBe(true);
      expect((await f.ds.trackers.update(f.userA, entry.id, { value: 8 })).value).toBe(8);
      await rejectsWith(
        f.ds.trackers.update(f.userA, entry.id, {
          data: { sets: [{ exercise: "x", reps: 1, weightKg: null, personalRecord: false }] },
        }),
        "invalid",
      );
      await f.ds.trackers.remove(f.userA, entry.id);
      expect((await f.ds.trackers.list(f.userA)).map((e) => e.id)).not.toContain(entry.id);
    });

    it("never shows or changes another member's entries", async () => {
      const [theirs] = await f.ds.trackers.list(f.userB);
      if (!theirs) throw new Error("fixture: member B has no entries");
      expect((await f.ds.trackers.list(f.userA)).map((e) => e.id)).not.toContain(theirs.id);
      await rejectsWith(f.ds.trackers.update(f.userA, theirs.id, { value: 1 }), "forbidden");
      await rejectsWith(f.ds.trackers.remove(f.userA, theirs.id), "forbidden");
    });

    it("rejects invalid entries", async () => {
      await rejectsWith(
        f.ds.trackers.create(
          f.userA,
          unchecked({ type: "workout", metric: "session", value: 1, unit: "", date: f.today }),
        ),
        "invalid",
      );
      await rejectsWith(
        f.ds.trackers.create(
          f.userA,
          unchecked({ type: "dreams", metric: "x", value: 1, unit: "", date: f.today }),
        ),
        "invalid",
      );
    });
  });
}

export function runGoalContract(make: MakeFixture): void {
  describe("GoalRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("creates goals with milestones, updates and removes them", async () => {
      const goal = await f.ds.goals.create(f.userA, { title: "Run a 10k", pillar: "strength" });
      expect(goal.percent).toBe(0);
      const first = await f.ds.goals.addMilestone(f.userA, { goalId: goal.id, title: "5k" });
      const second = await f.ds.goals.addMilestone(f.userA, { goalId: goal.id, title: "8k" });
      expect((await f.ds.goals.milestones(f.userA, goal.id)).map((m) => m.id)).toEqual([
        first.id,
        second.id,
      ]);
      expect(
        (await f.ds.goals.updateMilestone(f.userA, first.id, { done: true })).doneAt,
      ).not.toBeNull();
      expect((await f.ds.goals.update(f.userA, goal.id, { percent: 50 })).percent).toBe(50);
      await f.ds.goals.remove(f.userA, goal.id);
      expect((await f.ds.goals.list(f.userA)).map((g) => g.id)).not.toContain(goal.id);
    });

    it("keeps another member's goals private", async () => {
      const [theirs] = await f.ds.goals.list(f.userB);
      if (!theirs) throw new Error("fixture: member B has no goals");
      await rejectsWith(f.ds.goals.milestones(f.userA, theirs.id), "forbidden");
      await rejectsWith(
        f.ds.goals.addMilestone(f.userA, { goalId: theirs.id, title: "x" }),
        "forbidden",
      );
      await rejectsWith(f.ds.goals.update(f.userA, theirs.id, { percent: 100 }), "forbidden");
    });

    it("rejects invalid goals", async () => {
      await rejectsWith(f.ds.goals.create(f.userA, { title: "", pillar: "mind" }), "invalid");
      const goal = await f.ds.goals.create(f.userA, { title: "Save", pillar: "mission" });
      await rejectsWith(f.ds.goals.update(f.userA, goal.id, { percent: 140 }), "invalid");
    });
  });
}
