import { z } from "zod";
import { id, journalKindSchema, name, pillarSchema, slug, timestamp, TEXT_LIMITS } from "./common";

const rating = z.int().min(1).max(5);

export const JournalEntrySchema = z.strictObject({
  id,
  userId: id,
  kind: journalKindSchema,
  prompt: z.string().max(TEXT_LIMITS.short).nullable(),
  body: z.string().max(TEXT_LIMITS.journal),
  mood: rating.nullable(),
  energy: rating.nullable(),
  lessonId: id.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;

export const CreateJournalEntryInput = z.strictObject({
  kind: journalKindSchema,
  prompt: z.string().max(TEXT_LIMITS.short).nullable().optional(),
  body: z.string().trim().min(1, "Write something first.").max(TEXT_LIMITS.journal),
  mood: rating.nullable().optional(),
  energy: rating.nullable().optional(),
  lessonId: id.nullable().optional(),
});
export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntryInput>;

export const UpdateJournalEntryInput = z.strictObject({
  body: z.string().trim().min(1).max(TEXT_LIMITS.journal).optional(),
  mood: rating.nullable().optional(),
  energy: rating.nullable().optional(),
});
export type UpdateJournalEntryInput = z.infer<typeof UpdateJournalEntryInput>;

export const VisionItemSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    id,
    userId: id,
    kind: z.literal("image"),
    imagePath: z.string().min(1).max(300),
    statement: z.string().max(TEXT_LIMITS.short).nullable(),
    pillar: pillarSchema.nullable(),
    sort: z.int().min(0),
  }),
  z.strictObject({
    id,
    userId: id,
    kind: z.literal("statement"),
    imagePath: z.null(),
    statement: z.string().trim().min(1).max(TEXT_LIMITS.short),
    pillar: pillarSchema.nullable(),
    sort: z.int().min(0),
  }),
]);
export type VisionItem = z.infer<typeof VisionItemSchema>;

export const CreateVisionItemInput = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("image"),
    imagePath: z.string().min(1).max(300),
    statement: z.string().max(TEXT_LIMITS.short).optional(),
    pillar: pillarSchema.nullable().optional(),
  }),
  z.strictObject({
    kind: z.literal("statement"),
    statement: z.string().trim().min(1).max(TEXT_LIMITS.short),
    pillar: pillarSchema.nullable().optional(),
  }),
]);
export type CreateVisionItemInput = z.infer<typeof CreateVisionItemInput>;

export const PersonalValueSchema = z.strictObject({
  id,
  userId: id,
  value: z.string().trim().min(1).max(40),
  rank: z.int().min(1).max(20),
});
export type PersonalValue = z.infer<typeof PersonalValueSchema>;

/** The Values Finder saves the ranked list as a whole. */
export const SetPersonalValuesInput = z.strictObject({
  values: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
});
export type SetPersonalValuesInput = z.infer<typeof SetPersonalValuesInput>;

export const PersonalCodeSchema = z.strictObject({
  userId: id,
  body: z.string().max(TEXT_LIMITS.longText),
  updatedAt: timestamp,
});
export type PersonalCode = z.infer<typeof PersonalCodeSchema>;

export const SavePersonalCodeInput = z.strictObject({
  body: z.string().trim().min(1).max(TEXT_LIMITS.longText),
});
export type SavePersonalCodeInput = z.infer<typeof SavePersonalCodeInput>;

export const RoleModelSchema = z.strictObject({
  id,
  /** Null for a curated preset. */
  userId: id.nullable(),
  name,
  traits: z.array(z.string().trim().min(1).max(40)).max(10),
  lessons: z.string().max(TEXT_LIMITS.note),
  libraryItemId: id.nullable(),
});
export type RoleModel = z.infer<typeof RoleModelSchema>;

export const CreateRoleModelInput = z.strictObject({
  name,
  traits: z.array(z.string().trim().min(1).max(40)).max(10),
  lessons: z.string().trim().max(TEXT_LIMITS.note),
});
export type CreateRoleModelInput = z.infer<typeof CreateRoleModelInput>;

export const lifePlanHorizonSchema = z.enum(["1y", "5y", "10y"]);

export const LifePlanSchema = z.strictObject({
  id,
  userId: id,
  horizon: lifePlanHorizonSchema,
  pillar: pillarSchema,
  vision: z.string().max(TEXT_LIMITS.note),
});
export type LifePlan = z.infer<typeof LifePlanSchema>;

export const SaveLifePlanInput = z.strictObject({
  horizon: lifePlanHorizonSchema,
  pillar: pillarSchema,
  vision: z.string().trim().max(TEXT_LIMITS.note),
});
export type SaveLifePlanInput = z.infer<typeof SaveLifePlanInput>;

const routineStep = z.strictObject({
  title: z.string().trim().min(1).max(80),
  minutes: z.int().min(1).max(180),
});

export const RoutineSchema = z.strictObject({
  id,
  userId: id,
  kind: z.enum(["morning", "night", "custom"]),
  name,
  steps: z.array(routineStep).min(1).max(30),
});
export type Routine = z.infer<typeof RoutineSchema>;

export const SaveRoutineInput = RoutineSchema.omit({ id: true, userId: true });
export type SaveRoutineInput = z.infer<typeof SaveRoutineInput>;

export const TemplateEntrySchema = z.strictObject({
  id,
  userId: id,
  templateSlug: slug,
  /** The filled-in fields, keyed by field name. */
  data: z.record(z.string().max(60), z.string().max(TEXT_LIMITS.longText)),
  updatedAt: timestamp,
});
export type TemplateEntry = z.infer<typeof TemplateEntrySchema>;

export const SaveTemplateEntryInput = TemplateEntrySchema.pick({ templateSlug: true, data: true });
export type SaveTemplateEntryInput = z.infer<typeof SaveTemplateEntryInput>;

export const FocusSessionSchema = z.strictObject({
  id,
  userId: id,
  startedAt: timestamp,
  plannedMinutes: z.int().min(1).max(240),
  actualMinutes: z.int().min(0).max(600).nullable(),
  completed: z.boolean(),
  lockIn: z.boolean(),
});
export type FocusSession = z.infer<typeof FocusSessionSchema>;

export const StartFocusSessionInput = z.strictObject({
  plannedMinutes: z.int().min(1).max(240),
  lockIn: z.boolean(),
});
export type StartFocusSessionInput = z.infer<typeof StartFocusSessionInput>;

export const FinishFocusSessionInput = z.strictObject({
  actualMinutes: z.int().min(0).max(600),
  completed: z.boolean(),
});
export type FinishFocusSessionInput = z.infer<typeof FinishFocusSessionInput>;
