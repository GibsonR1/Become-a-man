import { beforeEach, describe, expect, it } from "vitest";
import { isSortedBy, rejectsWith, type ContractFixture, type MakeFixture } from "./harness";

export function runToolsContract(make: MakeFixture): void {
  describe("JournalRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("creates, pages newest first, updates and removes entries", async () => {
      const entry = await f.ds.journal.create(f.userA, {
        kind: "gratitude",
        body: "My brother called.",
      });
      const page = await f.ds.journal.list(f.userA, { limit: 5 });
      expect(page.items[0]?.id).toBe(entry.id);
      expect(isSortedBy(page.items, (j) => j.createdAt, "desc")).toBe(true);
      expect((await f.ds.journal.update(f.userA, entry.id, { mood: 5 })).mood).toBe(5);
      await f.ds.journal.remove(f.userA, entry.id);
      await rejectsWith(f.ds.journal.get(f.userA, entry.id), "not_found");
    });

    it("keeps journals private and validated", async () => {
      const [theirs] = (await f.ds.journal.list(f.userB)).items;
      if (!theirs) throw new Error("fixture: member B has no journal");
      await rejectsWith(f.ds.journal.get(f.userA, theirs.id), "forbidden");
      await rejectsWith(f.ds.journal.update(f.userA, theirs.id, { mood: 1 }), "forbidden");
      await rejectsWith(
        f.ds.journal.create(f.userA, { kind: "free", body: "x".repeat(10001) }),
        "invalid",
      );
    });
  });

  describe("ToolsRepository and TemplateRepository", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("manages the vision board, values and personal code", async () => {
      const item = await f.ds.tools.addVisionItem(f.userA, {
        kind: "statement",
        statement: "Strong at fifty.",
      });
      expect((await f.ds.tools.visionItems(f.userA)).map((v) => v.id)).toContain(item.id);
      await f.ds.tools.removeVisionItem(f.userA, item.id);
      const values = await f.ds.tools.setValues(f.userA, { values: ["Courage", "Honesty"] });
      expect(values.map((v) => [v.value, v.rank])).toEqual([
        ["Courage", 1],
        ["Honesty", 2],
      ]);
      await rejectsWith(
        f.ds.tools.setValues(f.userA, { values: ["Honesty", "honesty"] }),
        "invalid",
      );
      expect((await f.ds.tools.saveCode(f.userA, { body: "I keep my word." })).body).toBe(
        "I keep my word.",
      );
    });

    it("lists presets before his own role models and guards them", async () => {
      const mine = await f.ds.tools.addRoleModel(f.userA, {
        name: "My grandfather",
        traits: ["Steady"],
        lessons: "Never complained.",
      });
      const list = await f.ds.tools.roleModels(f.userA);
      expect(list[0]?.userId).toBeNull();
      expect(list.at(-1)?.id).toBe(mine.id);
      const preset = list[0];
      if (!preset) throw new Error("fixture: no presets");
      await rejectsWith(f.ds.tools.removeRoleModel(f.userA, preset.id), "forbidden");
    });

    it("saves life plans, routines, focus sessions and templates", async () => {
      await f.ds.tools.saveLifePlan(f.userA, {
        horizon: "10y",
        pillar: "spirit",
        vision: "Known for keeping my word.",
      });
      const updated = await f.ds.tools.saveLifePlan(f.userA, {
        horizon: "10y",
        pillar: "spirit",
        vision: "A family that trusts me.",
      });
      expect(
        (await f.ds.tools.lifePlans(f.userA)).filter(
          (p) => p.horizon === "10y" && p.pillar === "spirit",
        ),
      ).toEqual([updated]);
      const routine = await f.ds.tools.saveRoutine(f.userA, {
        kind: "night",
        name: "Shut down",
        steps: [{ title: "Plan tomorrow", minutes: 10 }],
      });
      expect(
        (
          await f.ds.tools.saveRoutine(
            f.userA,
            { kind: "night", name: "Shut down well", steps: routine.steps },
            routine.id,
          )
        ).name,
      ).toBe("Shut down well");
      const session = await f.ds.tools.startFocus(f.userA, { plannedMinutes: 25, lockIn: false });
      expect(
        (await f.ds.tools.finishFocus(f.userA, session.id, { actualMinutes: 25, completed: true }))
          .completed,
      ).toBe(true);
      const entry = await f.ds.templates.save(f.userA, {
        templateSlug: "budget",
        data: { rent: "900" },
      });
      expect(await f.ds.templates.get(f.userA, "budget")).toEqual(entry);
      await rejectsWith(
        f.ds.templates.save(f.userA, { templateSlug: "not-a-template", data: {} }),
        "not_found",
      );
      expect(await f.ds.templates.get(f.userB, "budget")).toBeNull();
    });
  });
}
