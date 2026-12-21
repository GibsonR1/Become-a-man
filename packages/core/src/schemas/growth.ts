import { z } from "zod";
import { emailSchema } from "./email";
import {
  applicationStatusSchema,
  id,
  name,
  pillarScoresSchema,
  timestamp,
  TEXT_LIMITS,
} from "./common";

export const leadSourceSchema = z.union([
  z.enum(["waitlist", "man_score", "newsletter"]),
  z.string().regex(/^resource:[a-z0-9-]+$/),
]);

export const LeadSchema = z.strictObject({
  id,
  email: emailSchema,
  source: leadSourceSchema,
  quizResult: pillarScoresSchema.nullable(),
  consent: z.boolean(),
  createdAt: timestamp,
});
export type Lead = z.infer<typeof LeadSchema>;

export const CreateLeadInput = z.strictObject({
  email: emailSchema,
  source: leadSourceSchema,
  consent: z.boolean(),
  quizResult: pillarScoresSchema.nullable().optional(),
});
export type CreateLeadInput = z.infer<typeof CreateLeadInput>;

const answer = z.string().trim().max(TEXT_LIMITS.note);

export const ForgeApplicationSchema = z.strictObject({
  id,
  userId: id.nullable(),
  name,
  email: emailSchema,
  answers: z.strictObject({
    whereYouAre: answer,
    whereYouWantToBe: answer,
    whatStopsYou: answer,
    commitment: answer,
  }),
  status: applicationStatusSchema,
  notes: z.string().max(TEXT_LIMITS.note).nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});
export type ForgeApplication = z.infer<typeof ForgeApplicationSchema>;

export const CreateForgeApplicationInput = ForgeApplicationSchema.pick({
  name: true,
  email: true,
  answers: true,
});
export type CreateForgeApplicationInput = z.infer<typeof CreateForgeApplicationInput>;
