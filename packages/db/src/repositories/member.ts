import type {
  AppRole,
  DashboardLayout,
  ManProfile,
  Notification,
  NotificationPreferences,
  PillarScore,
  PillarScoreMap,
  Profile,
  SaveDashboardLayoutInput,
  SaveManProfileInput,
  Subscription,
  TierKey,
  UpdateNotificationPreferencesInput,
  UpdateProfileInput,
} from "@bam/core";

/** Who is signed in. Mock mode reads the persona cookie; Stage D reads the Supabase session. */
export interface Session {
  readonly userId: string;
  readonly role: AppRole;
  readonly tier: TierKey;
  readonly onboarded: boolean;
  readonly displayName: string;
  readonly timezone: string;
}

export interface AuthRepository {
  getSession(): Promise<Session | null>;
}

export interface ProfileRepository {
  get(userId: string): Promise<Profile>;
  update(userId: string, input: UpdateProfileInput): Promise<Profile>;
  completeOnboarding(userId: string): Promise<Profile>;
}

export interface ManProfileRepository {
  /** Null until onboarding saves it. */
  get(userId: string): Promise<ManProfile | null>;
  save(userId: string, input: SaveManProfileInput): Promise<ManProfile>;
}

export interface ScoreRepository {
  /** Weekly pillar scores, oldest week first. */
  history(userId: string, weeks: number): Promise<PillarScore[]>;
  /** The latest week's six scores, or null before onboarding. */
  latest(userId: string): Promise<PillarScoreMap | null>;
}

export interface DashboardRepository {
  getLayout(userId: string): Promise<DashboardLayout>;
  saveLayout(userId: string, input: SaveDashboardLayoutInput): Promise<DashboardLayout>;
}

export interface NotificationRepository {
  /** Newest first. */
  list(userId: string): Promise<Notification[]>;
  markRead(userId: string, id: string): Promise<Notification>;
  markAllRead(userId: string): Promise<number>;
  preferences(userId: string): Promise<NotificationPreferences>;
  updatePreferences(
    userId: string,
    input: UpdateNotificationPreferencesInput,
  ): Promise<NotificationPreferences>;
}

export interface BillingRepository {
  /** Every member has one; Free members get a free, active subscription row. */
  subscription(userId: string): Promise<Subscription>;
}
