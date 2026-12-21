import {
  CreateGoalInput,
  CreateHabitInput,
  CreateMilestoneInput,
  CreateMissionInput,
  CreateTrackerEntryInput,
  isoDate,
  limitFor,
  SetHabitLogInput,
  UpdateGoalInput,
  UpdateHabitInput,
  UpdateMilestoneInput,
  UpdateMissionInput,
  UpdateTrackerEntryInput,
  type TrackerEntry,
} from "@bam/core";
import { DataError } from "../../errors";
import type {
  GoalRepository,
  HabitRepository,
  MissionRepository,
  TrackerRepository,
} from "../../repositories";
import type { DateRange } from "../../types";
import {
  defined,
  newId,
  now,
  owned,
  parse,
  removeWhere,
  replace,
  type MockContext,
} from "../context";

function inRange(day: string, range: DateRange): boolean {
  return day >= range.from && day <= range.to;
}

function checkRange(range: DateRange): DateRange {
  parse(isoDate, range.from);
  parse(isoDate, range.to);
  if (range.from > range.to) throw new DataError("invalid", "The range ends before it starts.");
  return range;
}

export function missionRepository({ store }: MockContext): MissionRepository {
  return {
    listForDay(userId, date) {
      parse(isoDate, date);
      return Promise.resolve(store.missions.filter((m) => m.userId === userId && m.date === date));
    },
    listRange(userId, range) {
      checkRange(range);
      return Promise.resolve(
        store.missions
          .filter((m) => m.userId === userId && inRange(m.date, range))
          .sort((a, b) => a.date.localeCompare(b.date)),
      );
    },
    create(userId, input) {
      const data = parse(CreateMissionInput, input);
      const mission = {
        id: newId(store, "mission"),
        userId,
        ...data,
        source: "custom" as const,
        sourceId: null,
        sourceLabel: null,
        status: "pending" as const,
        completedAt: null,
        notes: null,
      };
      store.missions.push(mission);
      return Promise.resolve(mission);
    },
    update(userId, id, input) {
      const changes = defined(parse(UpdateMissionInput, input));
      const row = owned(
        store.missions.find((m) => m.id === id),
        userId,
        "mission",
      );
      const completedAt =
        changes.status === undefined
          ? row.completedAt
          : changes.status === "done"
            ? (row.completedAt ?? now(store))
            : null;
      return Promise.resolve(replace(store.missions, row, { ...row, ...changes, completedAt }));
    },
    remove(userId, id) {
      owned(
        store.missions.find((m) => m.id === id),
        userId,
        "mission",
      );
      removeWhere(store.missions, (m) => m.id === id);
      return Promise.resolve();
    },
  };
}

export function habitRepository({ store }: MockContext): HabitRepository {
  const tierOf = (userId: string) =>
    store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
  return {
    list(userId) {
      return Promise.resolve(
        store.habits
          .filter((h) => h.userId === userId && h.archivedAt === null)
          .sort((a, b) => a.sort - b.sort),
      );
    },
    create(userId, input) {
      const data = parse(CreateHabitInput, input);
      const active = store.habits.filter((h) => h.userId === userId && h.archivedAt === null);
      const limit = limitFor(tierOf(userId), "activeHabits");
      if (limit !== null && active.length >= limit) {
        throw new DataError(
          "forbidden",
          `Free members can keep ${String(limit)} habits. Upgrade to Core for more.`,
        );
      }
      const habit = {
        id: newId(store, "habit"),
        userId,
        ...data,
        sort: active.length,
        archivedAt: null,
        createdAt: now(store),
      };
      store.habits.push(habit);
      return Promise.resolve(habit);
    },
    update(userId, id, input) {
      const changes = defined(parse(UpdateHabitInput, input));
      const row = owned(
        store.habits.find((h) => h.id === id),
        userId,
        "habit",
      );
      return Promise.resolve(replace(store.habits, row, { ...row, ...changes }));
    },
    archive(userId, id) {
      const row = owned(
        store.habits.find((h) => h.id === id),
        userId,
        "habit",
      );
      replace(store.habits, row, { ...row, archivedAt: row.archivedAt ?? now(store) });
      return Promise.resolve();
    },
    logs(userId, range) {
      checkRange(range);
      return Promise.resolve(
        store.habitLogs
          .filter((l) => l.userId === userId && inRange(l.date, range))
          .sort((a, b) => a.date.localeCompare(b.date)),
      );
    },
    setLog(userId, habitId, date, done) {
      const data = parse(SetHabitLogInput, { habitId, date, done });
      const habit = owned(
        store.habits.find((h) => h.id === data.habitId),
        userId,
        "habit",
      );
      const existing = store.habitLogs.find((l) => l.habitId === habit.id && l.date === data.date);
      if (existing)
        return Promise.resolve(
          replace(store.habitLogs, existing, { ...existing, done: data.done }),
        );
      const log = {
        id: newId(store, "habit-log"),
        habitId: habit.id,
        userId,
        date: data.date,
        done: data.done,
      };
      store.habitLogs.push(log);
      return Promise.resolve(log);
    },
  };
}

export function trackerRepository({ store }: MockContext): TrackerRepository {
  return {
    list(userId, query = {}) {
      if (query.range) checkRange(query.range);
      return Promise.resolve(
        store.trackerEntries
          .filter(
            (e) =>
              e.userId === userId &&
              (!query.type || e.type === query.type) &&
              (!query.range || inRange(e.date, query.range)),
          )
          .sort((a, b) => b.date.localeCompare(a.date) || a.metric.localeCompare(b.metric)),
      );
    },
    create(userId, input) {
      const data = parse(CreateTrackerEntryInput, input);
      const base = {
        id: newId(store, "tracker"),
        userId,
        metric: data.metric,
        value: data.value,
        unit: data.unit,
        date: data.date,
        notes: data.notes ?? null,
      };
      const entry: TrackerEntry =
        data.type === "workout"
          ? { ...base, type: "workout", data: data.data }
          : { ...base, type: data.type, data: null };
      store.trackerEntries.push(entry);
      return Promise.resolve(entry);
    },
    update(userId, id, input) {
      const changes = defined(parse(UpdateTrackerEntryInput, input));
      const row = owned(
        store.trackerEntries.find((e) => e.id === id),
        userId,
        "entry",
      );
      const { data, ...rest } = changes;
      if (data && row.type !== "workout")
        throw new DataError("invalid", "Only workouts have sets.");
      const next: TrackerEntry =
        row.type === "workout" ? { ...row, ...rest, data: data ?? row.data } : { ...row, ...rest };
      return Promise.resolve(replace(store.trackerEntries, row, next));
    },
    remove(userId, id) {
      owned(
        store.trackerEntries.find((e) => e.id === id),
        userId,
        "entry",
      );
      removeWhere(store.trackerEntries, (e) => e.id === id);
      return Promise.resolve();
    },
  };
}

export function goalRepository({ store }: MockContext): GoalRepository {
  return {
    list(userId) {
      return Promise.resolve(
        store.goals
          .filter((g) => g.userId === userId)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      );
    },
    create(userId, input) {
      const data = parse(CreateGoalInput, input);
      const goal = {
        id: newId(store, "goal"),
        userId,
        title: data.title,
        pillar: data.pillar,
        targetDate: data.targetDate ?? null,
        percent: 0,
        status: "active" as const,
        createdAt: now(store),
      };
      store.goals.push(goal);
      return Promise.resolve(goal);
    },
    update(userId, id, input) {
      const changes = defined(parse(UpdateGoalInput, input));
      const row = owned(
        store.goals.find((g) => g.id === id),
        userId,
        "goal",
      );
      return Promise.resolve(replace(store.goals, row, { ...row, ...changes }));
    },
    remove(userId, id) {
      owned(
        store.goals.find((g) => g.id === id),
        userId,
        "goal",
      );
      removeWhere(store.goals, (g) => g.id === id);
      removeWhere(store.milestones, (m) => m.goalId === id);
      return Promise.resolve();
    },
    milestones(userId, goalId) {
      owned(
        store.goals.find((g) => g.id === goalId),
        userId,
        "goal",
      );
      return Promise.resolve(
        store.milestones.filter((m) => m.goalId === goalId).sort((a, b) => a.sort - b.sort),
      );
    },
    addMilestone(userId, input) {
      const data = parse(CreateMilestoneInput, input);
      owned(
        store.goals.find((g) => g.id === data.goalId),
        userId,
        "goal",
      );
      const sort = store.milestones.filter((m) => m.goalId === data.goalId).length;
      const milestone = {
        id: newId(store, "milestone"),
        goalId: data.goalId,
        userId,
        title: data.title,
        sort,
        doneAt: null,
      };
      store.milestones.push(milestone);
      return Promise.resolve(milestone);
    },
    updateMilestone(userId, id, input) {
      const { done, ...changes } = defined(parse(UpdateMilestoneInput, input));
      const row = owned(
        store.milestones.find((m) => m.id === id),
        userId,
        "milestone",
      );
      const doneAt = done === undefined ? row.doneAt : done ? (row.doneAt ?? now(store)) : null;
      return Promise.resolve(replace(store.milestones, row, { ...row, ...changes, doneAt }));
    },
  };
}
