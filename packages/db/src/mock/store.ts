import type {
  AiMemoryFact,
  AiUsage,
  Badge,
  Challenge,
  ChallengeEntry,
  CoachMessage,
  CoachThread,
  Comment,
  DailyBriefing,
  DashboardLayout,
  Enrollment,
  Event,
  FocusSession,
  ForgeApplication,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  Lead,
  Lesson,
  LessonProgress,
  Level,
  LibraryItem,
  LifePlan,
  ManProfile,
  Milestone,
  Mission,
  Notification,
  NotificationPreferences,
  Partnership,
  PersonalCode,
  PersonalValue,
  Pillar,
  PillarScore,
  Post,
  Profile,
  Program,
  ProgramDay,
  Report,
  RoleModel,
  Routine,
  Squad,
  Subscription,
  TemplateEntry,
  Track,
  TrackerEntry,
  UserBadge,
  VisionItem,
  WeeklyReview,
  XpEvent,
} from "@bam/core";

/** The in-memory database behind the mock data source: one array per table. */
export interface MockStore {
  /** The "today" the seed was built for. */
  readonly today: Date;
  pillars: Pillar[];
  tracks: Track[];
  levels: Level[];
  lessons: Lesson[];
  programs: Program[];
  programDays: ProgramDay[];
  library: LibraryItem[];
  badges: Badge[];
  challenges: Challenge[];
  events: Event[];
  roleModels: RoleModel[];
  profiles: Profile[];
  manProfiles: ManProfile[];
  pillarScores: PillarScore[];
  dashboardLayouts: DashboardLayout[];
  notificationPreferences: NotificationPreferences[];
  notifications: Notification[];
  subscriptions: Subscription[];
  aiUsage: AiUsage[];
  missions: Mission[];
  habits: Habit[];
  habitLogs: HabitLog[];
  trackerEntries: TrackerEntry[];
  goals: Goal[];
  milestones: Milestone[];
  journal: JournalEntry[];
  visionItems: VisionItem[];
  values: PersonalValue[];
  codes: PersonalCode[];
  lifePlans: LifePlan[];
  routines: Routine[];
  templateEntries: TemplateEntry[];
  focusSessions: FocusSession[];
  lessonProgress: LessonProgress[];
  enrollments: Enrollment[];
  coachThreads: CoachThread[];
  coachMessages: CoachMessage[];
  aiMemory: AiMemoryFact[];
  weeklyReviews: WeeklyReview[];
  briefings: DailyBriefing[];
  userBadges: UserBadge[];
  xpEvents: XpEvent[];
  challengeEntries: ChallengeEntry[];
  posts: Post[];
  comments: Comment[];
  reactions: { postId: string; userId: string }[];
  squads: Squad[];
  partnerships: Partnership[];
  reports: Report[];
  leads: Lead[];
  forgeApplications: ForgeApplication[];
  /** A counter for ids created after seeding (deterministic within a store). */
  sequence: number;
}

export function emptyStore(today: Date): MockStore {
  return {
    today,
    pillars: [],
    tracks: [],
    levels: [],
    lessons: [],
    programs: [],
    programDays: [],
    library: [],
    badges: [],
    challenges: [],
    events: [],
    roleModels: [],
    profiles: [],
    manProfiles: [],
    pillarScores: [],
    dashboardLayouts: [],
    notificationPreferences: [],
    notifications: [],
    subscriptions: [],
    aiUsage: [],
    missions: [],
    habits: [],
    habitLogs: [],
    trackerEntries: [],
    goals: [],
    milestones: [],
    journal: [],
    visionItems: [],
    values: [],
    codes: [],
    lifePlans: [],
    routines: [],
    templateEntries: [],
    focusSessions: [],
    lessonProgress: [],
    enrollments: [],
    coachThreads: [],
    coachMessages: [],
    aiMemory: [],
    weeklyReviews: [],
    briefings: [],
    userBadges: [],
    xpEvents: [],
    challengeEntries: [],
    posts: [],
    comments: [],
    reactions: [],
    squads: [],
    partnerships: [],
    reports: [],
    leads: [],
    forgeApplications: [],
    sequence: 0,
  };
}

/** Member-owned tables: cleared for the `empty` scenario. */
export const MEMBER_TABLES = [
  "pillarScores",
  "notifications",
  "missions",
  "habits",
  "habitLogs",
  "trackerEntries",
  "goals",
  "milestones",
  "journal",
  "visionItems",
  "values",
  "codes",
  "lifePlans",
  "routines",
  "templateEntries",
  "focusSessions",
  "lessonProgress",
  "enrollments",
  "coachThreads",
  "coachMessages",
  "aiMemory",
  "weeklyReviews",
  "briefings",
  "userBadges",
  "xpEvents",
  "challengeEntries",
] as const satisfies readonly (keyof MockStore)[];
