import type { CoachRepository, ReviewRepository } from "./ai";
import type { CommunityRepository, GamificationRepository } from "./community";
import type {
  GoalRepository,
  HabitRepository,
  MissionRepository,
  TrackerRepository,
} from "./daily";
import type { AdminRepository, ForgeRepository, LeadRepository } from "./growth";
import type {
  CurriculumRepository,
  LibraryRepository,
  ProgramRepository,
  ProgressRepository,
} from "./learning";
import type {
  AuthRepository,
  BillingRepository,
  DashboardRepository,
  ManProfileRepository,
  NotificationRepository,
  ProfileRepository,
  ScoreRepository,
} from "./member";
import type { JournalRepository, TemplateRepository, ToolsRepository } from "./tools";

export type * from "./ai";
export type * from "./community";
export type * from "./daily";
export type * from "./growth";
export type * from "./learning";
export type * from "./member";
export type * from "./tools";

/** Every repository, one per area (docs/BUILD_PLAN.md §8 point 2). */
export interface DataSource {
  readonly auth: AuthRepository;
  readonly profiles: ProfileRepository;
  readonly manProfile: ManProfileRepository;
  readonly scores: ScoreRepository;
  readonly dashboard: DashboardRepository;
  readonly missions: MissionRepository;
  readonly curriculum: CurriculumRepository;
  readonly progress: ProgressRepository;
  readonly programs: ProgramRepository;
  readonly habits: HabitRepository;
  readonly trackers: TrackerRepository;
  readonly goals: GoalRepository;
  readonly journal: JournalRepository;
  readonly tools: ToolsRepository;
  readonly templates: TemplateRepository;
  readonly library: LibraryRepository;
  readonly coach: CoachRepository;
  readonly reviews: ReviewRepository;
  readonly gamification: GamificationRepository;
  readonly community: CommunityRepository;
  readonly billing: BillingRepository;
  readonly notifications: NotificationRepository;
  readonly leads: LeadRepository;
  readonly forge: ForgeRepository;
  readonly admin: AdminRepository;
}
