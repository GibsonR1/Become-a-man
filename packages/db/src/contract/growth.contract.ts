import { beforeEach, describe, expect, it } from "vitest";
import { rejectsWith, type ContractFixture, type MakeFixture } from "./harness";

const ANSWERS = {
  whereYouAre: "Stuck.",
  whereYouWantToBe: "Leading.",
  whatStopsYou: "Me.",
  commitment: "All in.",
};

export function runGrowthContract(make: MakeFixture): void {
  describe("Leads, Forge and admin", () => {
    let f: ContractFixture;
    beforeEach(async () => {
      f = await make();
    });

    it("saves a lead once per email, normalised", async () => {
      const lead = await f.ds.leads.create({
        email: " New.Man@Example.com ",
        source: "waitlist",
        consent: true,
      });
      expect(lead.email).toBe("new.man@example.com");
      expect(
        (
          await f.ds.leads.create({
            email: "new.man@example.com",
            source: "newsletter",
            consent: false,
          })
        ).id,
      ).toBe(lead.id);
      await rejectsWith(
        f.ds.leads.create({ email: "nope", source: "waitlist", consent: false }),
        "invalid",
      );
    });

    it("takes Forge applications and shows each member only his own", async () => {
      const application = await f.ds.forge.apply(f.userA, {
        name: "James",
        email: "james@example.com",
        answers: ANSWERS,
      });
      expect(application.status).toBe("new");
      expect((await f.ds.forge.mine(f.userA)).map((a) => a.id)).toEqual([application.id]);
      expect((await f.ds.forge.mine(f.userB)).map((a) => a.id)).not.toContain(application.id);
    });

    it("lets only admins read the overview, members and applications", async () => {
      await rejectsWith(f.ds.admin.overview(f.userA), "forbidden");
      await rejectsWith(f.ds.admin.members(f.userA), "forbidden");
      const overview = await f.ds.admin.overview(f.adminId);
      expect(overview.members).toBeGreaterThan(0);
      expect(overview.payingMembers).toBeLessThanOrEqual(overview.members);
      const members = await f.ds.admin.members(f.adminId, { limit: 5 });
      expect(members.items).toHaveLength(5);
      // Privacy: summaries carry no journal, coach or memory content.
      expect(Object.keys(members.items[0] ?? {})).toEqual(["profile", "subscription"]);
      const [application] = await f.ds.admin.applications(f.adminId);
      if (!application) throw new Error("fixture: no applications");
      expect(
        (await f.ds.admin.setApplicationStatus(f.adminId, application.id, "reviewing")).status,
      ).toBe("reviewing");
    });

    it("lets moderators and admins resolve reports", async () => {
      await rejectsWith(f.ds.admin.reports(f.userA), "forbidden");
      const [report] = await f.ds.admin.reports(f.adminId);
      if (!report) throw new Error("fixture: no reports");
      const resolved = await f.ds.admin.resolveReport(f.adminId, report.id, "dismissed");
      expect(resolved).toMatchObject({ status: "dismissed", resolvedBy: f.adminId });
    });
  });
}
