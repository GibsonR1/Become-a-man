import * as core from "@bam/core";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { MEMBER_TABLES, type MockStore } from "../store";
import { seedStore } from ".";
import { PERSONA_KEYS, PERSONAS, personaManScore, personaUserId } from "./personas";

const TODAY = new Date("2026-12-18T15:00:00Z");

/** Each table and the schema its rows must satisfy. */
const TABLE_SCHEMAS: readonly [keyof MockStore, z.ZodType][] = [
  ["pillars", core.PillarSchema],
  ["tracks", core.TrackSchema],
  ["levels", core.LevelSchema],
  ["lessons", core.LessonSchema],
  ["programs", core.ProgramSchema],
  ["programDays", core.ProgramDaySchema],
  ["library", core.LibraryItemSchema],
  ["badges", core.BadgeSchema],
  ["challenges", core.ChallengeSchema],
  ["events", core.EventSchema],
  ["roleModels", core.RoleModelSchema],
  ["profiles", core.ProfileSchema],
  ["manProfiles", core.ManProfileSchema],
  ["pillarScores", core.PillarScoreSchema],
  ["dashboardLayouts", core.DashboardLayoutSchema],
  ["notificationPreferences", core.NotificationPreferencesSchema],
  ["notifications", core.NotificationSchema],
  ["subscriptions", core.SubscriptionSchema],
  ["aiUsage", core.AiUsageSchema],
  ["missions", core.MissionSchema],
  ["habits", core.HabitSchema],
  ["habitLogs", core.HabitLogSchema],
  ["trackerEntries", core.TrackerEntrySchema],
  ["goals", core.GoalSchema],
  ["milestones", core.MilestoneSchema],
  ["journal", core.JournalEntrySchema],
  ["visionItems", core.VisionItemSchema],
  ["values", core.PersonalValueSchema],
  ["codes", core.PersonalCodeSchema],
  ["lifePlans", core.LifePlanSchema],
  ["routines", core.RoutineSchema],
  ["templateEntries", core.TemplateEntrySchema],
  ["focusSessions", core.FocusSessionSchema],
  ["lessonProgress", core.LessonProgressSchema],
  ["enrollments", core.EnrollmentSchema],
  ["coachThreads", core.CoachThreadSchema],
  ["coachMessages", core.CoachMessageSchema],
  ["aiMemory", core.AiMemoryFactSchema],
  ["weeklyReviews", core.WeeklyReviewSchema],
  ["briefings", core.DailyBriefingSchema],
  ["userBadges", core.UserBadgeSchema],
  ["xpEvents", core.XpEventSchema],
  ["challengeEntries", core.ChallengeEntrySchema],
  ["posts", core.PostSchema],
  ["comments", core.CommentSchema],
  ["squads", core.SquadSchema],
  ["partnerships", core.PartnershipSchema],
  ["reports", core.ReportSchema],
  ["leads", core.LeadSchema],
  ["forgeApplications", core.ForgeApplicationSchema],
];

function checkInDays(store: MockStore, userId: string): string[] {
  const habitDays = store.habitLogs
    .filter((log) => log.userId === userId && log.done)
    .map((log) => log.date);
  const missionDays = store.missions
    .filter((m) => m.userId === userId && m.status === "done")
    .map((m) => m.date);
  return [...habitDays, ...missionDays];
}

describe("mock seed", () => {
  const store = seedStore(TODAY);

  it("is deterministic: the same today gives deep-equal stores", () => {
    expect(seedStore(TODAY)).toEqual(store);
    expect(seedStore(new Date("2026-12-19T15:00:00Z"))).not.toEqual(store);
  });

  it.each(TABLE_SCHEMAS)("every %s row matches its schema", (table, schema) => {
    const rows = store[table];
    expect(Array.isArray(rows)).toBe(true);
    for (const row of rows as unknown[]) {
      const result = schema.safeParse(row);
      expect(result.success, `${table}: ${JSON.stringify(result.error?.issues[0])}`).toBe(true);
    }
  });

  it("has unique ids in every table that has them", () => {
    for (const [table] of TABLE_SCHEMAS) {
      const ids = (store[table] as { id?: string }[]).map((row) => row.id).filter(Boolean);
      expect(new Set(ids).size, table).toBe(ids.length);
    }
  });

  it("covers the content BUILD_PLAN §8 asks for", () => {
    expect(store.pillars).toHaveLength(6);
    expect(store.tracks).toHaveLength(34);
    expect(store.levels).toHaveLength(34 * 3);
    for (const slug of [
      "discipline-and-responsibility",
      "mindset-and-psychology",
      "fitness-and-training",
    ]) {
      const track = store.tracks.find((t) => t.slug === slug);
      const lessons = store.lessons.filter((l) => l.trackId === track?.id);
      expect(lessons, slug).toHaveLength(5);
      for (const lesson of lessons) {
        expect(lesson.missionText.length).toBeGreaterThan(20);
        expect(lesson.reflectPrompt.length).toBeGreaterThan(10);
      }
    }
    expect(store.programs).toHaveLength(7);
    expect(store.programDays.filter((d) => d.programId === store.programs[0]?.id)).toHaveLength(7);
    expect(store.library.length).toBeGreaterThanOrEqual(40);
    expect(new Set(store.library.map((i) => i.type)).size).toBe(6);
    expect(new Set(store.library.filter((i) => i.type === "passage").map((i) => i.faith))).toEqual(
      new Set(["christian", "muslim", "jewish", "other"]),
    );
    expect(store.badges.length).toBeGreaterThanOrEqual(20);
    expect(store.challenges).toHaveLength(3);
    expect(store.squads).toHaveLength(4);
    expect(store.posts.length).toBeGreaterThanOrEqual(30);
    expect(store.posts.every((post) => post.sample)).toBe(true);
  });
});

describe.each(PERSONA_KEYS)("persona %s", (key) => {
  const store = seedStore(TODAY);
  const def = PERSONAS[key];
  const userId = personaUserId(key);
  const profile = store.profiles.find((p) => p.id === userId);

  it("has a profile, subscription and the declared tier and role", () => {
    expect(profile?.displayName).toBe(def.displayName);
    expect(profile?.role).toBe(def.role);
    expect(store.subscriptions.find((s) => s.userId === userId)?.tier).toBe(def.tier);
    expect(Boolean(profile?.onboardingCompletedAt)).toBe(def.onboarded);
  });

  it("has the declared streak, computed from his logs", () => {
    const summary = core.streakSummary(checkInDays(store, userId), TODAY, def.timezone);
    expect(summary.current).toBe(def.streak);
    expect(summary.loggedToday).toBe(def.loggedToday);
  });

  it("has a Man Score equal to manScore() of his latest scores", () => {
    expect(personaManScore(store, key)).toBe(
      def.latestScores ? core.manScore(def.latestScores) : null,
    );
  });

  it("has XP equal to the sum of his XP events, and the matching rank", () => {
    const total = store.xpEvents
      .filter((e) => e.userId === userId)
      .reduce((sum, e) => sum + e.amount, 0);
    expect(profile?.xp).toBe(total);
    expect(profile?.rank).toBe(core.rankForXp(total));
  });

  it("only has data if he has onboarded, and up to 120 days of trackers", () => {
    const owned = MEMBER_TABLES.flatMap((table) =>
      (store[table] as { userId?: string }[]).filter((row) => row.userId === userId),
    );
    if (!def.onboarded) expect(owned).toHaveLength(0);
    else expect(owned.length).toBeGreaterThan(10);
    const days = new Set(
      store.trackerEntries.filter((e) => e.userId === userId).map((e) => e.date),
    );
    expect(days.size).toBeLessThanOrEqual(120);
  });
});
