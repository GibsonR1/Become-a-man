import { z } from "zod";
import {
  id,
  isoDate,
  missionSourceSchema,
  missionStatusSchema,
  name,
  note,
  pillarSchema,
  timestamp,
  title,
  trackerTypeSchema,
} from "./common";

export const MissionSchema = z.strictObject({
  id,
  userId: id,
  date: isoDate,
  title,
  pillar: pillarSchema,
  source: missionSourceSchema,
  sourceId: id.nullable(),
  /** Shown as "From lesson: …". */
  sourceLabel: z.string().max(160).nullable(),
  status: missionStatusSchema,
  completedAt: timestamp.nullable(),
  notes: note.nullable(),
});
export type Mission = z.infer<typeof MissionSchema>;

export const CreateMissionInput = z.strictObject({
  date: isoDate,
  title,
  pillar: pillarSchema,
});
export type CreateMissionInput = z.infer<typeof CreateMissionInput>;

export const UpdateMissionInput = z.strictObject({
  status: missionStatusSchema.optional(),
  notes: note.nullable().optional(),
});
export type UpdateMissionInput = z.infer<typeof UpdateMissionInput>;

const weekday = z.int().min(1).max(7);

/** daily; weekly (n times a week); or on chosen weekdays (1 = Monday … 7 = Sunday). */
export const HabitScheduleSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("daily") }),
  z.strictObject({ type: z.literal("weekly"), timesPerWeek: z.int().min(1).max(7) }),
  z.strictObject({ type: z.literal("days"), days: z.array(weekday).min(1).max(7) }),
]);
export type HabitSchedule = z.infer<typeof HabitScheduleSchema>;

export const HabitSchema = z.strictObject({
  id,
  userId: id,
  name,
  pillar: pillarSchema,
  schedule: HabitScheduleSchema,
  sort: z.int().min(0),
  archivedAt: timestamp.nullable(),
  createdAt: timestamp,
});
export type Habit = z.infer<typeof HabitSchema>;

export const CreateHabitInput = z.strictObject({
  name,
  pillar: pillarSchema,
  schedule: HabitScheduleSchema,
});
export type CreateHabitInput = z.infer<typeof CreateHabitInput>;

export const UpdateHabitInput = z.strictObject({
  name: name.optional(),
  pillar: pillarSchema.optional(),
  schedule: HabitScheduleSchema.optional(),
  sort: z.int().min(0).optional(),
});
export type UpdateHabitInput = z.infer<typeof UpdateHabitInput>;

export const HabitLogSchema = z.strictObject({
  id,
  habitId: id,
  userId: id,
  date: isoDate,
  done: z.boolean(),
});
export type HabitLog = z.infer<typeof HabitLogSchema>;

export const SetHabitLogInput = z.strictObject({
  habitId: id,
  date: isoDate,
  done: z.boolean(),
});
export type SetHabitLogInput = z.infer<typeof SetHabitLogInput>;

export const WorkoutSetSchema = z.strictObject({
  exercise: z.string().trim().min(1).max(80),
  reps: z.int().min(0).max(1000),
  weightKg: z.number().min(0).max(1000).nullable(),
  personalRecord: z.boolean(),
});
export type WorkoutSet = z.infer<typeof WorkoutSetSchema>;

const trackerBase = {
  id,
  userId: id,
  metric: z.string().trim().min(1).max(40),
  value: z.number(),
  unit: z.string().max(12),
  date: isoDate,
  notes: note.nullable(),
};

/** A tracker entry; workouts carry their sets in `data`. */
export const TrackerEntrySchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...trackerBase,
    type: z.literal("workout"),
    data: z.strictObject({ sets: z.array(WorkoutSetSchema).min(1).max(60) }),
  }),
  z.strictObject({
    ...trackerBase,
    type: trackerTypeSchema.exclude(["workout"]),
    data: z.null(),
  }),
]);
export type TrackerEntry = z.infer<typeof TrackerEntrySchema>;

const trackerInputBase = {
  metric: trackerBase.metric,
  value: trackerBase.value,
  unit: trackerBase.unit,
  date: isoDate,
  notes: note.nullable().optional(),
};

export const CreateTrackerEntryInput = z.discriminatedUnion("type", [
  z.strictObject({
    ...trackerInputBase,
    type: z.literal("workout"),
    data: z.strictObject({ sets: z.array(WorkoutSetSchema).min(1).max(60) }),
  }),
  z.strictObject({ ...trackerInputBase, type: trackerTypeSchema.exclude(["workout"]) }),
]);
export type CreateTrackerEntryInput = z.infer<typeof CreateTrackerEntryInput>;

export const UpdateTrackerEntryInput = z.strictObject({
  value: trackerBase.value.optional(),
  date: isoDate.optional(),
  notes: note.nullable().optional(),
  data: z.strictObject({ sets: z.array(WorkoutSetSchema).min(1).max(60) }).optional(),
});
export type UpdateTrackerEntryInput = z.infer<typeof UpdateTrackerEntryInput>;

export const GoalSchema = z.strictObject({
  id,
  userId: id,
  title,
  pillar: pillarSchema,
  targetDate: isoDate.nullable(),
  percent: z.int().min(0).max(100),
  status: z.enum(["active", "done", "dropped"]),
  createdAt: timestamp,
});
export type Goal = z.infer<typeof GoalSchema>;

export const CreateGoalInput = z.strictObject({
  title,
  pillar: pillarSchema,
  targetDate: isoDate.nullable().optional(),
});
export type CreateGoalInput = z.infer<typeof CreateGoalInput>;

export const UpdateGoalInput = z.strictObject({
  title: title.optional(),
  targetDate: isoDate.nullable().optional(),
  percent: z.int().min(0).max(100).optional(),
  status: z.enum(["active", "done", "dropped"]).optional(),
});
export type UpdateGoalInput = z.infer<typeof UpdateGoalInput>;

export const MilestoneSchema = z.strictObject({
  id,
  goalId: id,
  userId: id,
  title,
  sort: z.int().min(0),
  doneAt: timestamp.nullable(),
});
export type Milestone = z.infer<typeof MilestoneSchema>;

export const CreateMilestoneInput = z.strictObject({ goalId: id, title });
export type CreateMilestoneInput = z.infer<typeof CreateMilestoneInput>;

export const UpdateMilestoneInput = z.strictObject({
  title: title.optional(),
  done: z.boolean().optional(),
  sort: z.int().min(0).optional(),
});
export type UpdateMilestoneInput = z.infer<typeof UpdateMilestoneInput>;
