import type {
  CreateGoalInput,
  CreateHabitInput,
  CreateMilestoneInput,
  CreateMissionInput,
  CreateTrackerEntryInput,
  Goal,
  Habit,
  HabitLog,
  IsoDate,
  Milestone,
  Mission,
  TrackerEntry,
  TrackerType,
  UpdateGoalInput,
  UpdateHabitInput,
  UpdateMilestoneInput,
  UpdateMissionInput,
  UpdateTrackerEntryInput,
} from "@bam/core";
import type { DateRange } from "../types";

export interface MissionRepository {
  /** Missions on a day, in creation order. */
  listForDay(userId: string, date: IsoDate): Promise<Mission[]>;
  listRange(userId: string, range: DateRange): Promise<Mission[]>;
  create(userId: string, input: CreateMissionInput): Promise<Mission>;
  update(userId: string, id: string, input: UpdateMissionInput): Promise<Mission>;
  remove(userId: string, id: string): Promise<void>;
}

export interface HabitRepository {
  /** Active habits by `sort`. */
  list(userId: string): Promise<Habit[]>;
  create(userId: string, input: CreateHabitInput): Promise<Habit>;
  update(userId: string, id: string, input: UpdateHabitInput): Promise<Habit>;
  archive(userId: string, id: string): Promise<void>;
  logs(userId: string, range: DateRange): Promise<HabitLog[]>;
  setLog(userId: string, habitId: string, date: IsoDate, done: boolean): Promise<HabitLog>;
}

export interface TrackerQuery {
  readonly type?: TrackerType;
  readonly range?: DateRange;
}

export interface TrackerRepository {
  /** Newest day first. */
  list(userId: string, query?: TrackerQuery): Promise<TrackerEntry[]>;
  create(userId: string, input: CreateTrackerEntryInput): Promise<TrackerEntry>;
  update(userId: string, id: string, input: UpdateTrackerEntryInput): Promise<TrackerEntry>;
  remove(userId: string, id: string): Promise<void>;
}

export interface GoalRepository {
  list(userId: string): Promise<Goal[]>;
  create(userId: string, input: CreateGoalInput): Promise<Goal>;
  update(userId: string, id: string, input: UpdateGoalInput): Promise<Goal>;
  remove(userId: string, id: string): Promise<void>;
  milestones(userId: string, goalId: string): Promise<Milestone[]>;
  addMilestone(userId: string, input: CreateMilestoneInput): Promise<Milestone>;
  updateMilestone(userId: string, id: string, input: UpdateMilestoneInput): Promise<Milestone>;
}
