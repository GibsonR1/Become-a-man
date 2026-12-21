import { z } from "zod";
import {
  id,
  isoDate,
  messageRoleSchema,
  pillarScoresSchema,
  pillarSchema,
  threadKindSchema,
  timestamp,
  title,
  TEXT_LIMITS,
} from "./common";

export const CoachThreadSchema = z.strictObject({
  id,
  userId: id,
  kind: threadKindSchema,
  title,
  scenarioSlug: z.string().max(80).nullable(),
  updatedAt: timestamp,
});
export type CoachThread = z.infer<typeof CoachThreadSchema>;

export const CoachMessageSchema = z.strictObject({
  id,
  threadId: id,
  userId: id,
  role: messageRoleSchema,
  content: z.string().max(20000),
  crisisFlag: z.boolean(),
  createdAt: timestamp,
});
export type CoachMessage = z.infer<typeof CoachMessageSchema>;

export const SendCoachMessageInput = z.strictObject({
  threadId: id.nullable(),
  kind: threadKindSchema,
  text: z.string().trim().min(1, "Write a message first.").max(TEXT_LIMITS.coachMessage),
});
export type SendCoachMessageInput = z.infer<typeof SendCoachMessageInput>;

export const AiMemoryFactSchema = z.strictObject({
  id,
  userId: id,
  fact: z.string().max(TEXT_LIMITS.short),
  sourceMessageId: id.nullable(),
  createdAt: timestamp,
});
export type AiMemoryFact = z.infer<typeof AiMemoryFactSchema>;

export const WeeklyReviewSchema = z.strictObject({
  id,
  userId: id,
  weekStart: isoDate,
  scores: pillarScoresSchema,
  win: z.string().max(TEXT_LIMITS.short),
  weakness: z.string().max(TEXT_LIMITS.short),
  nextFocus: z.string().max(TEXT_LIMITS.short),
  focusPillar: pillarSchema,
  acceptedAt: timestamp.nullable(),
});
export type WeeklyReview = z.infer<typeof WeeklyReviewSchema>;

export const DailyBriefingSchema = z.strictObject({
  id,
  userId: id,
  date: isoDate,
  content: z.strictObject({
    missionIds: z.array(id).max(5),
    lessonId: id.nullable(),
    quote: z.strictObject({
      text: z.string().max(400),
      author: z.string().max(80),
      source: z.string().max(120).nullable(),
    }),
    streak: z.int().min(0),
  }),
});
export type DailyBriefing = z.infer<typeof DailyBriefingSchema>;
