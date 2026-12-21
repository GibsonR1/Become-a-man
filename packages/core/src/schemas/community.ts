import { z } from "zod";
import {
  contentStatusSchema,
  id,
  name,
  pillarSchema,
  reportStatusSchema,
  tierSchema,
  timestamp,
  title,
  TEXT_LIMITS,
} from "./common";

export const PostSchema = z.strictObject({
  id,
  userId: id,
  squadId: id.nullable(),
  body: z.string().max(TEXT_LIMITS.post),
  mediaPath: z.string().max(300).nullable(),
  /** Development sample content, always labelled "Sample" (Q26). */
  sample: z.boolean(),
  reactionCount: z.int().min(0),
  commentCount: z.int().min(0),
  hiddenAt: timestamp.nullable(),
  deletedAt: timestamp.nullable(),
  createdAt: timestamp,
});
export type Post = z.infer<typeof PostSchema>;

export const CreatePostInput = z.strictObject({
  squadId: id.nullable().optional(),
  body: z.string().trim().min(1, "Write something first.").max(TEXT_LIMITS.post),
});
export type CreatePostInput = z.infer<typeof CreatePostInput>;

export const CommentSchema = z.strictObject({
  id,
  postId: id,
  userId: id,
  body: z.string().max(TEXT_LIMITS.comment),
  hiddenAt: timestamp.nullable(),
  deletedAt: timestamp.nullable(),
  createdAt: timestamp,
});
export type Comment = z.infer<typeof CommentSchema>;

export const CreateCommentInput = z.strictObject({
  postId: id,
  body: z.string().trim().min(1, "Write something first.").max(TEXT_LIMITS.comment),
});
export type CreateCommentInput = z.infer<typeof CreateCommentInput>;

export const SquadSchema = z.strictObject({
  id,
  name,
  goal: z.string().max(TEXT_LIMITS.short),
  pillar: pillarSchema,
  capacity: z.int().min(5).max(8),
  memberIds: z.array(id).max(8),
});
export type Squad = z.infer<typeof SquadSchema>;

export const PartnershipSchema = z.strictObject({
  id,
  userA: id,
  userB: id,
  status: z.enum(["proposed", "active", "ended"]),
  matchedOn: z.array(z.string().max(60)).max(6),
});
export type Partnership = z.infer<typeof PartnershipSchema>;

export const RespondToPartnershipInput = z.strictObject({
  partnershipId: id,
  accept: z.boolean(),
});
export type RespondToPartnershipInput = z.infer<typeof RespondToPartnershipInput>;

export const ReportSchema = z.strictObject({
  id,
  reporterId: id,
  targetType: z.enum(["post", "comment", "member"]),
  targetId: id,
  reason: z.string().max(TEXT_LIMITS.note),
  status: reportStatusSchema,
  resolvedBy: id.nullable(),
  resolvedAt: timestamp.nullable(),
  createdAt: timestamp,
});
export type Report = z.infer<typeof ReportSchema>;

export const CreateReportInput = z.strictObject({
  targetType: z.enum(["post", "comment", "member"]),
  targetId: id,
  reason: z.string().trim().min(1, "Say what's wrong.").max(TEXT_LIMITS.note),
});
export type CreateReportInput = z.infer<typeof CreateReportInput>;

export const EventSchema = z.strictObject({
  id,
  title,
  description: z.string().max(TEXT_LIMITS.note),
  startsAt: timestamp,
  endsAt: timestamp,
  /** Revealed only to members whose tier allows it (server). */
  url: z.url().nullable(),
  tierRequired: tierSchema,
  status: contentStatusSchema,
});
export type Event = z.infer<typeof EventSchema>;
