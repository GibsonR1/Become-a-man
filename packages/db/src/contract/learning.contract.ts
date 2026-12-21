import { beforeEach, describe, expect, it } from "vitest";
import { isSortedBy, rejectsWith, type ContractFixture, type MakeFixture } from "./harness";

export function runLearningContract(make: MakeFixture): void {
  describe("Curriculum and library", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("lists pillars and tracks in order, and a track's lessons", async () => {
      expect((await f.ds.curriculum.pillars()).map((p) => p.key)).toEqual([
        "mind",
        "strength",
        "character",
        "connection",
        "mission",
        "spirit",
      ]);
      const strength = await f.ds.curriculum.tracks("strength");
      expect(strength.every((t) => t.pillar === "strength")).toBe(true);
      expect(isSortedBy(strength, (t) => t.sort, "asc")).toBe(true);
      const detail = await f.ds.curriculum.track("discipline-and-responsibility");
      expect(detail.levels.map((l) => l.key)).toEqual(["foundation", "builder", "master"]);
      expect(detail.lessons.length).toBe(5);
      const lesson = await f.ds.curriculum.lesson(
        "discipline-and-responsibility",
        "win-the-first-hour",
      );
      expect(lesson.title).toBe("Win the first hour");
      await rejectsWith(f.ds.curriculum.track("no-such-track"), "not_found");
    });

    it("pages and filters the library without bodies", async () => {
      const first = await f.ds.library.list({ limit: 10 });
      expect(first.items).toHaveLength(10);
      expect(first.nextCursor).not.toBeNull();
      expect(first.items.every((i) => !("body" in i))).toBe(true);
      if (first.nextCursor === null) throw new Error("expected a second page");
      const next = await f.ds.library.list({ limit: 10, cursor: first.nextCursor });
      expect(next.items[0]?.id).not.toBe(first.items[0]?.id);
      expect(
        (await f.ds.library.list({ type: "quote" })).items.every((i) => i.type === "quote"),
      ).toBe(true);
      const search = await f.ds.library.list({ query: "stoic" });
      expect(search.items.length).toBeGreaterThan(0);
      const item = await f.ds.library.get("quote", "be-one");
      expect(item.body).toContain("Be one");
      await rejectsWith(f.ds.library.list({ cursor: "not-a-cursor" }), "invalid");
    });
  });

  describe("Progress and programs", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("starts and completes a lesson once", async () => {
      const lesson = await f.ds.curriculum.lesson("fitness-and-training", "sleep-is-training");
      const started = await f.ds.progress.start(f.userA, lesson.id);
      expect(started.completedAt).toBeNull();
      const done = await f.ds.progress.complete(f.userA, {
        lessonId: lesson.id,
        reflection: "Slept 8 hours.",
      });
      expect(done.completedAt).not.toBeNull();
      const list = await f.ds.progress.list(f.userA);
      expect(list.filter((p) => p.lessonId === lesson.id)).toHaveLength(1);
      expect(list.every((p) => p.userId === f.userA)).toBe(true);
      await rejectsWith(f.ds.progress.start(f.userA, "not-a-uuid"), "invalid");
    });

    it("lists programs free first and enrols once", async () => {
      const programs = await f.ds.programs.list();
      expect(programs[0]?.slug).toBe("7-day-reset");
      const detail = await f.ds.programs.get("7-day-reset");
      expect(detail.days.map((d) => d.dayNumber)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      const bootcamp = programs.find((p) => p.slug === "discipline-bootcamp");
      if (!bootcamp) throw new Error("fixture: no Discipline Bootcamp");
      const enrollment = await f.ds.programs.enroll(f.userA, {
        programId: bootcamp.id,
        startedOn: f.today,
      });
      expect(enrollment).toMatchObject({ userId: f.userA, currentDay: 1, status: "active" });
      await rejectsWith(
        f.ds.programs.enroll(f.userA, { programId: bootcamp.id, startedOn: f.today }),
        "conflict",
      );
      const [theirs] = await f.ds.programs.enrollments(f.userB);
      if (!theirs) throw new Error("fixture: member B has no enrollment");
      await rejectsWith(
        f.ds.programs.setEnrollmentStatus(f.userA, theirs.id, "paused"),
        "forbidden",
      );
    });
  });
}
