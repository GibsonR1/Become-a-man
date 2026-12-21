import { z } from "zod";
import {
  contentStatusSchema,
  faithChoiceSchema,
  id,
  isoDate,
  levelSchema,
  libraryTypeSchema,
  pillarSchema,
  slug,
  tierSchema,
  timestamp,
  title,
  trackerTypeSchema,
  TEXT_LIMITS,
} from "./common";

const summary = z.string().max(600);

export const PillarSchema = z.strictObject({
  id,
  key: pillarSchema,
  slug,
  title,
  description: summary,
  sort: z.int().min(0),
});
export type Pillar = z.infer<typeof PillarSchema>;

export const TrackSchema = z.strictObject({
  id,
  pillarId: id,
  pillar: pillarSchema,
  slug,
  title,
  summary,
  sort: z.int().min(0),
  freePreview: z.boolean(),
  status: contentStatusSchema,
});
export type Track = z.infer<typeof TrackSchema>;

export const LevelSchema = z.strictObject({
  id,
  trackId: id,
  key: levelSchema,
  title,
  sort: z.int().min(0),
  tierRequired: tierSchema,
});
export type Level = z.infer<typeof LevelSchema>;

/** What the lesson's Track part adds to the dashboard. */
export const TrackerTemplateSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("habit"), name: z.string().trim().min(1).max(80) }),
  z.strictObject({
    kind: z.literal("metric"),
    type: trackerTypeSchema,
    metric: z.string().max(40),
    unit: z.string().max(12),
  }),
  z.strictObject({
    kind: z.literal("checklist"),
    items: z.array(z.string().trim().min(1).max(120)).min(1).max(10),
  }),
]);
export type TrackerTemplate = z.infer<typeof TrackerTemplateSchema>;

export const LessonSchema = z.strictObject({
  id,
  levelId: id,
  trackId: id,
  pillar: pillarSchema,
  level: levelSchema,
  slug,
  title,
  summary,
  sort: z.int().min(0),
  tierRequired: tierSchema,
  durationMinutes: z.int().min(1).max(60),
  instructor: z.string().max(80),
  videoPlaybackId: z.string().max(120).nullable(),
  missionText: z.string().max(TEXT_LIMITS.short),
  trackerTemplate: TrackerTemplateSchema.nullable(),
  reflectPrompt: z.string().max(TEXT_LIMITS.short),
  xp: z.int().min(0).max(500),
  status: contentStatusSchema,
});
export type Lesson = z.infer<typeof LessonSchema>;

export const ProgramSchema = z.strictObject({
  id,
  slug,
  title,
  summary,
  durationDays: z.int().min(1).max(120),
  tierRequired: tierSchema,
  earlyAccessUntil: timestamp.nullable(),
  status: contentStatusSchema,
  ownerUserId: id.nullable(),
  source: z.enum(["catalog", "generated"]),
});
export type Program = z.infer<typeof ProgramSchema>;

export const ProgramDaySchema = z.strictObject({
  id,
  programId: id,
  dayNumber: z.int().min(1).max(120),
  title,
  focusPillar: pillarSchema,
  lessonIds: z.array(id).max(5),
  missions: z
    .array(
      z.strictObject({ title, pillar: pillarSchema, tracker: TrackerTemplateSchema.nullable() }),
    )
    .max(5),
});
export type ProgramDay = z.infer<typeof ProgramDaySchema>;

export const LessonProgressSchema = z.strictObject({
  userId: id,
  lessonId: id,
  startedAt: timestamp,
  completedAt: timestamp.nullable(),
  reflection: z.string().max(TEXT_LIMITS.journal).nullable(),
  debrief: z.string().max(TEXT_LIMITS.longText).nullable(),
});
export type LessonProgress = z.infer<typeof LessonProgressSchema>;

export const CompleteLessonInput = z.strictObject({
  lessonId: id,
  reflection: z.string().trim().max(TEXT_LIMITS.journal).optional(),
});
export type CompleteLessonInput = z.infer<typeof CompleteLessonInput>;

export const EnrollmentSchema = z.strictObject({
  id,
  userId: id,
  programId: id,
  startedOn: isoDate,
  currentDay: z.int().min(1).max(120),
  status: z.enum(["active", "paused", "completed", "abandoned"]),
});
export type Enrollment = z.infer<typeof EnrollmentSchema>;

export const StartEnrollmentInput = z.strictObject({ programId: id, startedOn: isoDate });
export type StartEnrollmentInput = z.infer<typeof StartEnrollmentInput>;

export const LibraryItemSchema = z.strictObject({
  id,
  type: libraryTypeSchema,
  slug,
  title,
  summary,
  /** Markdown, served only after a tier check. */
  body: z.string().max(40000),
  pillars: z.array(pillarSchema).min(1).max(6),
  topics: z.array(z.string().max(60)).max(12),
  tierRequired: tierSchema,
  /** Faith passages are tagged by tradition (Q05); null for everything else. */
  faith: faithChoiceSchema.nullable(),
  source: z.string().max(200),
  status: contentStatusSchema,
});
export type LibraryItem = z.infer<typeof LibraryItemSchema>;
