import { z } from "zod";
import { LEVEL_KEYS } from "../constants/levels";
import { PILLAR_KEYS } from "../constants/pillars";
import { RANK_KEYS } from "../constants/ranks";
import { TIER_KEYS } from "../constants/tiers";
import { TRACKER_TYPES } from "../constants/trackers";

/** Text length caps (BUILD_PLAN §11 item 4) and shared limits for short fields. */
export const TEXT_LIMITS = {
  post: 2000,
  comment: 1000,
  journal: 10000,
  coachMessage: 4000,
  title: 160,
  name: 80,
  short: 280,
  note: 1000,
  longText: 4000,
} as const;

export const id = z.uuid();
/** A calendar day, "2026-12-18". */
export const isoDate = z.iso.date();
/** An instant in time, ISO 8601 with offset or Z. */
export const timestamp = z.iso.datetime({ offset: true });
export const slug = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case letters, numbers and hyphens.");

export const title = z.string().trim().min(1, "Add a title.").max(TEXT_LIMITS.title);
export const name = z.string().trim().min(1, "Add a name.").max(TEXT_LIMITS.name);
export const shortText = z.string().trim().max(TEXT_LIMITS.short);
export const note = z.string().trim().max(TEXT_LIMITS.note);

/** BUILD_PLAN §7.1 enums. */
export const tierSchema = z.enum(TIER_KEYS);
export const pillarSchema = z.enum(PILLAR_KEYS);
export const levelSchema = z.enum(LEVEL_KEYS);
export const rankSchema = z.enum(RANK_KEYS);
export const trackerTypeSchema = z.enum(TRACKER_TYPES);
export const subscriptionStatusSchema = z.enum([
  "trialing",
  "active",
  "past_due",
  "paused",
  "canceled",
  "incomplete",
]);
export const billingSourceSchema = z.enum(["stripe", "app_store", "play_store", "manual"]);
export const billingIntervalSchema = z.enum(["month", "year"]);
export const contentStatusSchema = z.enum(["draft", "published", "archived"]);
export const faithChoiceSchema = z.enum([
  "christian",
  "muslim",
  "jewish",
  "other",
  "none",
  "prefer_not",
]);
export const coachingStyleSchema = z.enum(["drill_sergeant", "older_brother", "mentor", "stoic"]);
export const careerPathSchema = z.enum([
  "trade",
  "corporate",
  "entrepreneur",
  "military",
  "creative",
  "athlete",
  "student",
  "other",
]);
export const missionStatusSchema = z.enum(["pending", "done", "skipped"]);
export const missionSourceSchema = z.enum(["lesson", "program", "ai", "custom"]);
export const journalKindSchema = z.enum([
  "morning",
  "evening",
  "gratitude",
  "confession",
  "free",
  "lesson_reflection",
  "check_in",
]);
export const libraryTypeSchema = z.enum([
  "summary",
  "framework",
  "quote",
  "role_model",
  "passage",
  "glossary",
]);
export const messageRoleSchema = z.enum(["user", "assistant"]);
export const threadKindSchema = z.enum(["coach", "simulator", "detector", "library"]);
export const appRoleSchema = z.enum(["member", "moderator", "admin"]);
export const reportStatusSchema = z.enum(["open", "actioned", "dismissed"]);
export const applicationStatusSchema = z.enum([
  "new",
  "reviewing",
  "call_booked",
  "accepted",
  "declined",
  "withdrawn",
]);

/** A 1–10 rating for each pillar. */
export const selfAssessmentSchema = z.strictObject({
  mind: z.int().min(1).max(10),
  strength: z.int().min(1).max(10),
  character: z.int().min(1).max(10),
  connection: z.int().min(1).max(10),
  mission: z.int().min(1).max(10),
  spirit: z.int().min(1).max(10),
});

const score = z.int().min(0).max(100);

/** A 0–100 score for each pillar. */
export const pillarScoresSchema = z.strictObject({
  mind: score,
  strength: score,
  character: score,
  connection: score,
  mission: score,
  spirit: score,
});

export type PillarScoreMap = z.infer<typeof pillarScoresSchema>;
export type SelfAssessment = z.infer<typeof selfAssessmentSchema>;
export type FaithChoice = z.infer<typeof faithChoiceSchema>;
export type CoachingStyle = z.infer<typeof coachingStyleSchema>;
export type CareerPath = z.infer<typeof careerPathSchema>;
export type AppRole = z.infer<typeof appRoleSchema>;
