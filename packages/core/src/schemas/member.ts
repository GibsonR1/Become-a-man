import { z } from "zod";
import {
  appRoleSchema,
  billingIntervalSchema,
  billingSourceSchema,
  careerPathSchema,
  coachingStyleSchema,
  faithChoiceSchema,
  id,
  isoDate,
  name,
  pillarSchema,
  rankSchema,
  selfAssessmentSchema,
  shortText,
  subscriptionStatusSchema,
  tierSchema,
  timestamp,
  title,
  TEXT_LIMITS,
} from "./common";

/** An IANA time zone such as "Europe/London". */
export const timeZoneSchema = z.string().refine((zone) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}, "Choose a valid time zone.");

export const ProfileSchema = z.strictObject({
  id,
  displayName: name,
  avatarPath: z.string().max(300).nullable(),
  timezone: timeZoneSchema,
  birthYear: z.int().min(1900).max(2100).nullable(),
  ageConfirmedAt: timestamp.nullable(),
  xp: z.int().min(0),
  rank: rankSchema,
  role: appRoleSchema,
  referralCode: z.string().min(4).max(32),
  onboardingCompletedAt: timestamp.nullable(),
  faithVisible: z.boolean(),
  analyticsConsent: z.boolean(),
  createdAt: timestamp,
  updatedAt: timestamp,
});
export type Profile = z.infer<typeof ProfileSchema>;

export const UpdateProfileInput = z.strictObject({
  displayName: name.optional(),
  timezone: timeZoneSchema.optional(),
  faithVisible: z.boolean().optional(),
  analyticsConsent: z.boolean().optional(),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileInput>;

export const ManProfileSchema = z.strictObject({
  userId: id,
  ageRange: z.enum(["18-24", "25-34", "35-44", "45-54", "55+"]),
  workStatus: z.enum(["student", "working", "self_employed", "between_jobs", "retired"]),
  relationshipStatus: z.enum(["single", "dating", "engaged", "married", "divorced", "widowed"]),
  isFather: z.boolean(),
  selfAssessment: selfAssessmentSchema,
  goals: z.strictObject({
    body: shortText,
    income: shortText,
    relationship: shortText,
    vision1y: z.string().trim().max(1000),
  }),
  faith: faithChoiceSchema,
  roleModels: z.array(name).max(12),
  idealPartner: z.strictObject({
    values: z.array(z.string().trim().min(1).max(40)).max(10),
    lifestyle: shortText,
    faith: shortText,
    familyPlans: shortText,
  }),
  careerPath: careerPathSchema,
  skillsToBuild: z.array(z.string().trim().min(1).max(60)).max(10),
  coachingStyle: coachingStyleSchema,
  minutesPerDay: z.union([z.literal(10), z.literal(20), z.literal(45), z.literal(60)]),
  updatedAt: timestamp,
});
export type ManProfile = z.infer<typeof ManProfileSchema>;

/** Onboarding and Settings save the whole Man Profile (Part 16, Part 35). */
export const SaveManProfileInput = ManProfileSchema.omit({ userId: true, updatedAt: true });
export type SaveManProfileInput = z.infer<typeof SaveManProfileInput>;

export const PillarScoreSchema = z.strictObject({
  id,
  userId: id,
  weekStart: isoDate,
  pillar: pillarSchema,
  score: z.int().min(0).max(100),
  source: z.enum(["self", "activity", "review"]),
});
export type PillarScore = z.infer<typeof PillarScoreSchema>;

export const DASHBOARD_CARD_IDS = [
  "man-score",
  "today",
  "briefing",
  "streaks",
  "continue-learning",
  "rank",
  "habits",
  "faith",
  "business",
] as const;

export const DashboardLayoutSchema = z.strictObject({
  userId: id,
  cards: z
    .array(
      z.strictObject({
        id: z.enum(DASHBOARD_CARD_IDS),
        visible: z.boolean(),
        pinned: z.boolean(),
        order: z.int().min(0),
      }),
    )
    .max(DASHBOARD_CARD_IDS.length),
  updatedAt: timestamp,
});
export type DashboardLayout = z.infer<typeof DashboardLayoutSchema>;

export const SaveDashboardLayoutInput = DashboardLayoutSchema.pick({ cards: true });
export type SaveDashboardLayoutInput = z.infer<typeof SaveDashboardLayoutInput>;

const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, like 22:00.");

export const NotificationPreferencesSchema = z.strictObject({
  userId: id,
  emailStreak: z.boolean(),
  emailWeekly: z.boolean(),
  emailProduct: z.boolean(),
  pushMissions: z.boolean(),
  pushStreak: z.boolean(),
  pushWeekly: z.boolean(),
  quietStart: clock.nullable(),
  quietEnd: clock.nullable(),
});
export type NotificationPreferences = z.infer<typeof NotificationPreferencesSchema>;

export const UpdateNotificationPreferencesInput = NotificationPreferencesSchema.omit({
  userId: true,
}).partial();
export type UpdateNotificationPreferencesInput = z.infer<typeof UpdateNotificationPreferencesInput>;

export const NotificationSchema = z.strictObject({
  id,
  userId: id,
  type: z.enum([
    "mission_reminder",
    "streak_warning",
    "weekly_review_ready",
    "badge_earned",
    "rank_up",
    "community",
    "system",
  ]),
  title,
  body: z.string().max(TEXT_LIMITS.short),
  href: z.string().max(300).nullable(),
  readAt: timestamp.nullable(),
  createdAt: timestamp,
});
export type Notification = z.infer<typeof NotificationSchema>;

export const SubscriptionSchema = z.strictObject({
  id,
  userId: id,
  tier: tierSchema,
  status: subscriptionStatusSchema,
  source: billingSourceSchema,
  interval: billingIntervalSchema.nullable(),
  trialEndsAt: timestamp.nullable(),
  currentPeriodEnd: timestamp.nullable(),
  cancelAtPeriodEnd: z.boolean(),
  pausedUntil: timestamp.nullable(),
  updatedAt: timestamp,
});
export type Subscription = z.infer<typeof SubscriptionSchema>;

export const AiUsageSchema = z.strictObject({
  userId: id,
  periodStart: isoDate,
  messagesUsed: z.int().min(0),
  tokensIn: z.int().min(0),
  tokensOut: z.int().min(0),
});
export type AiUsage = z.infer<typeof AiUsageSchema>;
