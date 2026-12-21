import { z } from "zod";
import {
  contentStatusSchema,
  id,
  isoDate,
  pillarSchema,
  slug,
  tierSchema,
  timestamp,
  title,
} from "./common";

export const BadgeSchema = z.strictObject({
  id,
  slug,
  title,
  description: z.string().max(200),
  icon: z.string().max(40),
  pillar: pillarSchema.nullable(),
  sort: z.int().min(0),
});
export type Badge = z.infer<typeof BadgeSchema>;

export const UserBadgeSchema = z.strictObject({
  userId: id,
  badgeId: id,
  earnedAt: timestamp,
});
export type UserBadge = z.infer<typeof UserBadgeSchema>;

export const XpEventSchema = z.strictObject({
  id,
  userId: id,
  amount: z.int().min(0),
  reason: z.string().max(80),
  sourceId: id.nullable(),
  createdAt: timestamp,
});
export type XpEvent = z.infer<typeof XpEventSchema>;

export const ChallengeSchema = z.strictObject({
  id,
  slug,
  title,
  description: z.string().max(600),
  metric: z.string().max(40),
  unit: z.string().max(12),
  startsOn: isoDate,
  endsOn: isoDate,
  tierRequired: tierSchema,
  status: contentStatusSchema,
});
export type Challenge = z.infer<typeof ChallengeSchema>;

export const ChallengeEntrySchema = z.strictObject({
  id,
  challengeId: id,
  userId: id,
  value: z.number().min(0),
  updatedAt: timestamp,
});
export type ChallengeEntry = z.infer<typeof ChallengeEntrySchema>;

export const UpdateChallengeEntryInput = z.strictObject({
  challengeId: id,
  value: z.number().min(0).max(1_000_000),
});
export type UpdateChallengeEntryInput = z.infer<typeof UpdateChallengeEntryInput>;
