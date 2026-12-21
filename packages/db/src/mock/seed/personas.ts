import {
  addDays,
  bestStreak,
  daysBetween,
  localDay,
  manScore,
  PILLAR_KEYS,
  rankForXp,
  startingPillarScores,
  weekStart,
  type AppRole,
  type HabitSchedule,
  type IsoDate,
  type PillarKey,
  type PillarScoreMap,
  type SelfAssessment,
  type TierKey,
  type TrackerEntry,
} from "@bam/core";
import { createRng, seedFrom, stableId } from "../ids";
import type { MockStore } from "../store";

export const PERSONA_KEYS = ["new", "free", "core", "pro", "forge", "admin"] as const;

export type PersonaKey = (typeof PERSONA_KEYS)[number];

export interface PersonaDefinition {
  readonly key: PersonaKey;
  readonly displayName: string;
  readonly timezone: string;
  readonly tier: TierKey;
  readonly role: AppRole;
  /** Days since he joined; 0 = joined today. */
  readonly daysSinceJoin: number;
  readonly onboarded: boolean;
  /** The check-in streak the seed must produce. */
  readonly streak: number;
  /** Whether today is already logged (otherwise the streak is at risk). */
  readonly loggedToday: boolean;
  readonly selfAssessment: SelfAssessment | null;
  /** This week's pillar scores; the seed's latest week must equal these. */
  readonly latestScores: PillarScoreMap | null;
  readonly lessonsCompleted: number;
  readonly habits: readonly {
    readonly name: string;
    readonly pillar: PillarKey;
    readonly schedule: HabitSchedule;
  }[];
  /** How often he does a habit on an ordinary day (0–1). */
  readonly consistency: number;
  readonly inSquad: boolean;
  readonly hasPartner: boolean;
}

const DAILY = { type: "daily" } as const;

/** BUILD_PLAN §8 point 4. Every number below is checked against the generated data in seed.test.ts. */
export const PERSONAS: Readonly<Record<PersonaKey, PersonaDefinition>> = {
  new: {
    key: "new",
    displayName: "Sam",
    timezone: "UTC",
    tier: "free",
    role: "member",
    daysSinceJoin: 0,
    onboarded: false,
    streak: 0,
    loggedToday: false,
    selfAssessment: null,
    latestScores: null,
    lessonsCompleted: 0,
    habits: [],
    consistency: 0,
    inSquad: false,
    hasPartner: false,
  },
  free: {
    key: "free",
    displayName: "Marcus",
    timezone: "America/New_York",
    tier: "free",
    role: "member",
    daysSinceJoin: 2,
    onboarded: true,
    streak: 2,
    loggedToday: false,
    selfAssessment: { mind: 5, strength: 4, character: 5, connection: 6, mission: 4, spirit: 3 },
    latestScores: {
      mind: 50,
      strength: 40,
      character: 50,
      connection: 60,
      mission: 40,
      spirit: 30,
    },
    lessonsCompleted: 1,
    habits: [
      { name: "Up by 6:30", pillar: "character", schedule: DAILY },
      { name: "Walk 8,000 steps", pillar: "strength", schedule: DAILY },
    ],
    consistency: 0.6,
    inSquad: false,
    hasPartner: false,
  },
  core: {
    key: "core",
    displayName: "James",
    timezone: "Europe/London",
    tier: "core",
    role: "member",
    daysSinceJoin: 39,
    onboarded: true,
    streak: 12,
    loggedToday: true,
    selfAssessment: { mind: 6, strength: 7, character: 7, connection: 4, mission: 5, spirit: 6 },
    latestScores: {
      mind: 64,
      strength: 72,
      character: 81,
      connection: 38,
      mission: 55,
      spirit: 60,
    },
    lessonsCompleted: 8,
    habits: [
      { name: "Read 20 pages", pillar: "mind", schedule: DAILY },
      { name: "Train", pillar: "strength", schedule: { type: "days", days: [1, 3, 5] } },
      { name: "No phone after 22:00", pillar: "character", schedule: DAILY },
      { name: "Call someone", pillar: "connection", schedule: { type: "weekly", timesPerWeek: 2 } },
    ],
    consistency: 0.75,
    inSquad: false,
    hasPartner: false,
  },
  pro: {
    key: "pro",
    displayName: "Daniel",
    timezone: "America/Chicago",
    tier: "pro",
    role: "member",
    daysSinceJoin: 119,
    onboarded: true,
    streak: 45,
    loggedToday: true,
    selfAssessment: { mind: 6, strength: 6, character: 7, connection: 5, mission: 6, spirit: 6 },
    latestScores: {
      mind: 74,
      strength: 80,
      character: 85,
      connection: 66,
      mission: 70,
      spirit: 72,
    },
    lessonsCompleted: 15,
    habits: [
      { name: "Up by 5:30", pillar: "character", schedule: DAILY },
      { name: "Train", pillar: "strength", schedule: { type: "weekly", timesPerWeek: 4 } },
      { name: "Pray", pillar: "spirit", schedule: DAILY },
      { name: "Read 30 pages", pillar: "mind", schedule: DAILY },
      { name: "Save $20", pillar: "mission", schedule: DAILY },
    ],
    consistency: 0.85,
    inSquad: true,
    hasPartner: true,
  },
  forge: {
    key: "forge",
    displayName: "Thomas",
    timezone: "Australia/Sydney",
    tier: "forge",
    role: "member",
    daysSinceJoin: 89,
    onboarded: true,
    streak: 21,
    loggedToday: false,
    selfAssessment: { mind: 6, strength: 6, character: 7, connection: 5, mission: 7, spirit: 5 },
    latestScores: {
      mind: 70,
      strength: 68,
      character: 77,
      connection: 58,
      mission: 81,
      spirit: 64,
    },
    lessonsCompleted: 12,
    habits: [
      { name: "Deep work block", pillar: "mission", schedule: DAILY },
      { name: "Train", pillar: "strength", schedule: { type: "weekly", timesPerWeek: 3 } },
      { name: "Journal", pillar: "mind", schedule: DAILY },
    ],
    consistency: 0.8,
    inSquad: true,
    hasPartner: false,
  },
  admin: {
    key: "admin",
    displayName: "Gibson",
    timezone: "Europe/London",
    tier: "pro",
    role: "admin",
    daysSinceJoin: 119,
    onboarded: true,
    streak: 60,
    loggedToday: true,
    selfAssessment: { mind: 7, strength: 7, character: 8, connection: 6, mission: 7, spirit: 7 },
    latestScores: {
      mind: 78,
      strength: 82,
      character: 88,
      connection: 71,
      mission: 84,
      spirit: 75,
    },
    lessonsCompleted: 15,
    habits: [
      { name: "Up by 5:30", pillar: "character", schedule: DAILY },
      { name: "Train", pillar: "strength", schedule: DAILY },
      { name: "Write", pillar: "mission", schedule: DAILY },
    ],
    consistency: 0.9,
    inSquad: false,
    hasPartner: false,
  },
};

export function personaUserId(key: PersonaKey): string {
  return stableId(`user:${key}`);
}

/** Sample members who author community posts (always shown as "Sample"). */
const SAMPLE_AUTHORS = ["Alex", "Chris", "Jordan", "Mike", "Sam R.", "Tony"] as const;

function sampleAuthorId(index: number): string {
  return stableId(`user:sample:${String(index)}`);
}

const stamp = (day: IsoDate, hour: number, minute: number): string =>
  `${day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`;

/** A timestamp on `day`, never later than the store's "now", so new writes always sort last. */
function clockFor(store: MockStore): (day: IsoDate, hour?: number, minute?: number) => string {
  const latest = new Date(store.today.getTime() - 60_000).toISOString().replace(/\.\d{3}Z$/, "Z");
  return (day, hour = 8, minute = 0) => {
    const value = stamp(day, hour, minute);
    return value > latest ? latest : value;
  };
}

/** The days he checked in: the last `streak` days (ending today or yesterday), none the day before, random earlier. */
function activityPlan(def: PersonaDefinition, today: IsoDate, rng: () => number): Set<IsoDate> {
  const joined = addDays(today, -def.daysSinceJoin);
  const active = new Set<IsoDate>();
  if (!def.onboarded) return active;
  const streakEnd = def.loggedToday ? today : addDays(today, -1);
  const streakStart = addDays(streakEnd, -(def.streak - 1));
  const gapDay = addDays(streakStart, -1);
  for (let day = joined; day <= today; day = addDays(day, 1)) {
    if (day >= streakStart && day <= streakEnd) active.add(day);
    else if (day === gapDay || day === today) continue;
    else if (rng() < def.consistency) active.add(day);
  }
  return active;
}

function weeklyScoresFor(def: PersonaDefinition, weekIndex: number, weeks: number): PillarScoreMap {
  if (!def.selfAssessment || !def.latestScores) throw new Error(`${def.key} has no scores`);
  const start = startingPillarScores(def.selfAssessment);
  const latest = def.latestScores;
  if (weeks <= 1) return latest;
  const t = weekIndex / (weeks - 1);
  const scores = {} as Record<PillarKey, number>;
  for (const key of PILLAR_KEYS)
    scores[key] = Math.round(start[key] + (latest[key] - start[key]) * t);
  return scores;
}

const MISSION_TITLES: readonly [string, PillarKey][] = [
  ["Train for 30 minutes", "strength"],
  ["Read 20 pages", "mind"],
  ["Call your father", "connection"],
  ["Write tomorrow's top three", "mission"],
  ["Ten minutes of silence", "spirit"],
  ["Keep one small promise before noon", "character"],
  ["Start one conversation with a stranger", "connection"],
  ["Cook a real dinner", "strength"],
];

const JOURNAL_LINES = [
  "Trained before work. Felt sharper all day.",
  "Skipped the gym. Told myself I was tired; I wasn't.",
  "Called Dad. Should do it more.",
  "Phone out of the bedroom again. Slept better.",
  "Hard conversation with my manager. Stayed calm.",
  "Grateful for my brother checking in.",
  "Missed my standard on food. Back on it tomorrow.",
  "Read for 40 minutes instead of scrolling.",
];

/** Adds a persona and everything he owns to the store. */
export function seedPersona(store: MockStore, def: PersonaDefinition): void {
  const at = clockFor(store);
  const userId = personaUserId(def.key);
  const rng = createRng(seedFrom(`persona:${def.key}`));
  const today = localDay(store.today, def.timezone);
  const joined = addDays(today, -def.daysSinceJoin);
  const id = (name: string) => stableId(`${def.key}:${name}`);
  const active = activityPlan(def, today, rng);
  const xp: { amount: number; reason: string; day: IsoDate }[] = [];

  // Billing, preferences, layout and AI usage exist for every member.
  store.subscriptions.push({
    id: id("subscription"),
    userId,
    tier: def.tier,
    status: "active",
    source: def.tier === "free" ? "manual" : def.tier === "forge" ? "manual" : "stripe",
    interval:
      def.tier === "free" || def.tier === "forge" ? null : def.tier === "pro" ? "year" : "month",
    trialEndsAt: null,
    currentPeriodEnd: def.tier === "free" ? null : at(addDays(today, 18)),
    cancelAtPeriodEnd: false,
    pausedUntil: null,
    updatedAt: at(joined),
  });
  store.notificationPreferences.push({
    userId,
    emailStreak: true,
    emailWeekly: true,
    emailProduct: false,
    pushMissions: true,
    pushStreak: true,
    pushWeekly: true,
    quietStart: "22:00",
    quietEnd: "07:00",
  });
  store.dashboardLayouts.push({
    userId,
    cards: ["man-score", "today", "briefing", "streaks", "continue-learning", "rank", "habits"].map(
      (card, order) => ({
        id: card as "man-score",
        visible: true,
        pinned: order < 2,
        order,
      }),
    ),
    updatedAt: at(joined),
  });
  const usagePeriod =
    def.tier === "free" ? weekStart(store.today, def.timezone) : `${today.slice(0, 7)}-01`;
  const used = { new: 0, free: 3, core: 112, pro: 340, forge: 820, admin: 95 }[def.key];
  store.aiUsage.push({
    userId,
    periodStart: usagePeriod,
    messagesUsed: used,
    tokensIn: used * 900,
    tokensOut: used * 400,
  });

  if (def.onboarded && def.selfAssessment) {
    store.manProfiles.push({
      userId,
      ageRange:
        def.key === "free" ? "18-24" : def.key === "pro" || def.key === "forge" ? "35-44" : "25-34",
      workStatus:
        def.key === "free" ? "student" : def.key === "forge" ? "self_employed" : "working",
      relationshipStatus: def.key === "pro" ? "married" : def.key === "core" ? "dating" : "single",
      isFather: def.key === "pro" || def.key === "forge",
      selfAssessment: def.selfAssessment,
      goals: {
        body: "Lose 6 kg and squat my body weight",
        income: "Earn 20% more by next year",
        relationship: "Be a man she can rely on",
        vision1y: "Up early, training, saving, and present at home.",
      },
      faith: def.key === "pro" ? "christian" : def.key === "forge" ? "muslim" : "none",
      roleModels: ["Marcus Aurelius", "My grandfather"],
      idealPartner: {
        values: ["Faith", "Loyalty", "Kindness"],
        lifestyle: "Active, family-first",
        faith: "Shared values",
        familyPlans: "Two or three kids",
      },
      careerPath: def.key === "forge" ? "entrepreneur" : def.key === "free" ? "student" : "trade",
      skillsToBuild: ["Public speaking", "Cooking"],
      coachingStyle:
        def.key === "core" ? "older_brother" : def.key === "forge" ? "drill_sergeant" : "mentor",
      minutesPerDay: def.key === "free" ? 10 : def.key === "core" ? 20 : 45,
      updatedAt: at(joined, 9),
    });
  }

  // Habits and logs: on an active day at least the first habit is done; on other days none are.
  const habitIds = def.habits.map((habit, sort) => {
    const habitId = id(`habit:${String(sort)}`);
    store.habits.push({
      id: habitId,
      userId,
      name: habit.name,
      pillar: habit.pillar,
      schedule: habit.schedule,
      sort,
      archivedAt: null,
      createdAt: at(joined, 9),
    });
    return habitId;
  });
  for (let day = joined; day <= today; day = addDays(day, 1)) {
    const isActive = active.has(day);
    if (day === today && !isActive) continue;
    let habitXp = 0;
    for (const [index, habitId] of habitIds.entries()) {
      const done = isActive && (index === 0 || rng() < def.consistency);
      store.habitLogs.push({ id: id(`log:${habitId}:${day}`), habitId, userId, date: day, done });
      if (done && habitXp < 50) {
        habitXp += 5;
        xp.push({ amount: 5, reason: "habit_ticked", day });
      }
    }
  }

  // Missions: the last 14 days and today. Done only on active days, so they agree with the streak.
  if (def.onboarded) {
    for (let offset = Math.min(13, def.daysSinceJoin); offset >= 0; offset -= 1) {
      const day = addDays(today, -offset);
      for (let slot = 0; slot < (offset === 0 ? 3 : 2); slot += 1) {
        const [title, pillar] = MISSION_TITLES[(offset * 3 + slot) % MISSION_TITLES.length] ??
          MISSION_TITLES[0] ?? ["Train", "strength"];
        const done = active.has(day) && (offset === 0 ? slot === 0 : rng() < def.consistency);
        const skipped = !done && offset > 0 && rng() < 0.3;
        store.missions.push({
          id: id(`mission:${day}:${String(slot)}`),
          userId,
          date: day,
          title,
          pillar,
          source: slot === 0 ? "lesson" : "ai",
          sourceId: null,
          sourceLabel: slot === 0 ? "From lesson: Win the first hour" : "From your weekly review",
          status: done ? "done" : skipped ? "skipped" : "pending",
          completedAt: done ? at(day, 18) : null,
          notes: null,
        });
        if (done) xp.push({ amount: 30, reason: "mission_done", day });
      }
    }
  }

  // Lessons: completed in order across the MVP tracks, one more in progress.
  const lessons = store.lessons.filter((lesson) => lesson.tierRequired === "free");
  for (const [index, lesson] of lessons
    .slice(0, def.lessonsCompleted + (def.onboarded ? 1 : 0))
    .entries()) {
    const day = addDays(joined, Math.min(def.daysSinceJoin, index * 4));
    const completed = index < def.lessonsCompleted;
    store.lessonProgress.push({
      userId,
      lessonId: lesson.id,
      startedAt: at(day, 7),
      completedAt: completed ? at(day, 7, 20) : null,
      reflection: completed ? "Harder than it looks. Worth it." : null,
      debrief: null,
    });
    if (completed) xp.push({ amount: 20, reason: "lesson_completed", day });
  }

  // Trackers: up to 120 days of realistic trends.
  if (def.onboarded) {
    const span = Math.min(def.daysSinceJoin, 119);
    for (let offset = span; offset >= 0; offset -= 1) {
      const day = addDays(today, -offset);
      const progress = span === 0 ? 1 : (span - offset) / span;
      const entry = (type: TrackerEntry["type"], metric: string, value: number, unit: string) => {
        if (type === "workout") return;
        store.trackerEntries.push({
          id: id(`tracker:${metric}:${day}`),
          userId,
          type,
          metric,
          value: Math.round(value * 10) / 10,
          unit,
          date: day,
          notes: null,
          data: null,
        });
      };
      entry("body", "weight", 92 - 6 * progress + (rng() - 0.5) * 0.8, "kg");
      entry("body", "sleep", 6.3 + 1.2 * progress + (rng() - 0.5), "h");
      if (rng() < 0.8)
        entry("body", "steps", Math.round(6000 + 3500 * progress + (rng() - 0.5) * 3000), "steps");
      if (rng() < 0.7) entry("reading", "pages", Math.round(10 + rng() * 30), "pages");
      if (rng() < 0.4) entry("discipline", "cold_showers", 1, "");
      if (rng() < 0.3) entry("social", "conversations", Math.round(1 + rng() * 3), "");
      if (offset % 7 === 0) entry("money", "savings", Math.round(500 + 2500 * progress), "USD");
      if (offset % 7 === 1 || offset % 7 === 3 || offset % 7 === 5) {
        store.trackerEntries.push({
          id: id(`tracker:workout:${day}`),
          userId,
          type: "workout",
          metric: "session",
          value: 1,
          unit: "",
          date: day,
          notes: null,
          data: {
            sets: [
              {
                exercise: "Squat",
                reps: 5,
                weightKg: Math.round(70 + 30 * progress),
                personalRecord: offset === 1,
              },
              { exercise: "Push-up", reps: 20, weightKg: null, personalRecord: false },
              {
                exercise: "Pull-up",
                reps: Math.round(3 + 5 * progress),
                weightKg: null,
                personalRecord: false,
              },
            ],
          },
        });
      }
    }
  }

  // Weekly pillar scores and reviews: one per week since he joined; the latest equals latestScores.
  if (def.onboarded) {
    const firstWeek = weekStart(new Date(`${joined}T12:00:00Z`), "UTC");
    const thisWeek = weekStart(new Date(`${today}T12:00:00Z`), "UTC");
    const weeks = Math.floor(daysBetween(firstWeek, thisWeek) / 7) + 1;
    for (let index = 0; index < weeks; index += 1) {
      const week = addDays(firstWeek, index * 7);
      const scores = weeklyScoresFor(def, index, weeks);
      for (const pillar of PILLAR_KEYS) {
        store.pillarScores.push({
          id: id(`score:${week}:${pillar}`),
          userId,
          weekStart: week,
          pillar,
          score: scores[pillar],
          source: index === 0 ? "self" : "review",
        });
      }
      if (index > 0) {
        const weakest = PILLAR_KEYS.reduce(
          (low, key) => (scores[key] < scores[low] ? key : low),
          PILLAR_KEYS[0],
        );
        const accepted = index < weeks - 1;
        store.weeklyReviews.push({
          id: id(`review:${week}`),
          userId,
          weekStart: week,
          scores,
          win: "You trained four times and kept your first hour.",
          weakness: `Your ${weakest} pillar slipped. It needs a plan, not a promise.`,
          nextFocus:
            weakest === "connection"
              ? "Call your father twice this week."
              : "One small, daily action in your weakest pillar.",
          focusPillar: weakest,
          acceptedAt: accepted ? at(addDays(week, 6), 19) : null,
        });
        if (accepted)
          xp.push({ amount: 25, reason: "weekly_review_accepted", day: addDays(week, 6) });
      }
    }
  }

  // Streak bonuses, earned the day each streak reached 7 and 30 days.
  const activeSorted = [...active].sort();
  let run = 0;
  let previous: IsoDate | null = null;
  for (const day of activeSorted) {
    run = previous !== null && addDays(previous, 1) === day ? run + 1 : 1;
    if (run === 7) xp.push({ amount: 50, reason: "streak_7", day });
    if (run === 30) xp.push({ amount: 200, reason: "streak_30", day });
    previous = day;
  }

  // Journal: every few days.
  if (def.onboarded) {
    for (let offset = def.daysSinceJoin; offset >= 0; offset -= 3) {
      const day = addDays(today, -offset);
      if (!active.has(day)) continue;
      const line =
        JOURNAL_LINES[Math.floor(rng() * JOURNAL_LINES.length)] ?? JOURNAL_LINES[0] ?? "";
      store.journal.push({
        id: id(`journal:${day}`),
        userId,
        kind: offset % 2 === 0 ? "evening" : "morning",
        prompt:
          offset % 2 === 0
            ? "What did you do well today?"
            : "What's the one thing that matters today?",
        body: line,
        mood: 2 + Math.floor(rng() * 4),
        energy: 2 + Math.floor(rng() * 4),
        lessonId: null,
        createdAt: at(day, 21),
        updatedAt: at(day, 21),
      });
      xp.push({ amount: 10, reason: "journal_entry", day });
    }
  }

  // XP events and the profile they add up to.
  xp.sort((a, b) => a.day.localeCompare(b.day));
  for (const [index, event] of xp.entries()) {
    store.xpEvents.push({
      id: id(`xp:${String(index)}`),
      userId,
      amount: event.amount,
      reason: event.reason,
      sourceId: null,
      createdAt: at(event.day, 20),
    });
  }
  const totalXp = xp.reduce((sum, event) => sum + event.amount, 0);
  store.profiles.push({
    id: userId,
    displayName: def.displayName,
    avatarPath: null,
    timezone: def.timezone,
    birthYear: def.key === "free" ? 2005 : def.key === "pro" || def.key === "forge" ? 1985 : 1994,
    ageConfirmedAt: at(joined, 8),
    xp: totalXp,
    rank: rankForXp(totalXp),
    role: def.role,
    referralCode: `${def.displayName.toUpperCase().slice(0, 4)}${String(def.daysSinceJoin + 10)}`,
    onboardingCompletedAt: def.onboarded ? at(joined, 9) : null,
    faithVisible: def.key === "pro" || def.key === "forge",
    analyticsConsent: def.key !== "free",
    createdAt: at(joined, 8),
    updatedAt: at(today, 8),
  });

  // Badges earned from the data above.
  const earn = (slug: string, day: IsoDate) => {
    const badge = store.badges.find((candidate) => candidate.slug === slug);
    if (badge) store.userBadges.push({ userId, badgeId: badge.id, earnedAt: at(day, 20) });
  };
  if (def.lessonsCompleted > 0) earn("first-step", joined);
  const best = bestStreak(active);
  if (best >= 7) earn("7-day-streak", addDays(today, -1));
  if (best >= 30) earn("30-day-discipline", addDays(today, -2));
  if (totalXp >= 1500) earn("warrior-rank", addDays(today, -3));

  if (!def.onboarded) return;

  // Program enrollment.
  const enroll = (
    slug: string,
    startedOn: IsoDate,
    currentDay: number,
    status: "active" | "completed",
  ) =>
    store.enrollments.push({
      id: id(`enrollment:${slug}`),
      userId,
      programId: stableId(`program:${slug}`),
      startedOn,
      currentDay,
      status,
    });
  if (def.key === "free") enroll("7-day-reset", joined, 3, "active");
  else {
    enroll("7-day-reset", joined, 7, "completed");
    if (def.daysSinceJoin >= 30) enroll("30-day-reset", addDays(today, -11), 12, "active");
  }

  // Goals with milestones.
  const goals: [string, PillarKey, number][] = [
    ["Save $1,000", "mission", 60],
    ["Squat my body weight", "strength", 75],
    ["Call home twice a week", "connection", 30],
  ];
  for (const [index, [title, pillar, percent]] of goals
    .slice(0, def.key === "free" ? 1 : 3)
    .entries()) {
    const goalId = id(`goal:${String(index)}`);
    store.goals.push({
      id: goalId,
      userId,
      title,
      pillar,
      targetDate: addDays(today, 60),
      percent,
      status: "active",
      createdAt: at(joined, 10),
    });
    store.milestones.push(
      {
        id: id(`milestone:${String(index)}:0`),
        goalId,
        userId,
        title: "First quarter",
        sort: 0,
        doneAt: at(addDays(joined, 7)),
      },
      {
        id: id(`milestone:${String(index)}:1`),
        goalId,
        userId,
        title: "Halfway",
        sort: 1,
        doneAt: percent >= 50 ? at(addDays(today, -5)) : null,
      },
      {
        id: id(`milestone:${String(index)}:2`),
        goalId,
        userId,
        title: "Done",
        sort: 2,
        doneAt: null,
      },
    );
  }

  // Coach threads with a short exchange, and what the coach remembers.
  const threadId = id("thread:0");
  store.coachThreads.push({
    id: threadId,
    userId,
    kind: "coach",
    title: "Skipping training after work",
    scenarioSlug: null,
    updatedAt: at(addDays(today, -1), 19),
  });
  store.coachMessages.push(
    {
      id: id("message:0"),
      threadId,
      userId,
      role: "user",
      content: "I keep skipping training after work. By six I'm done.",
      crisisFlag: false,
      createdAt: at(addDays(today, -1), 19),
    },
    {
      id: id("message:1"),
      threadId,
      userId,
      role: "assistant",
      content:
        "Then stop asking the tired man to decide. **Train before work** on Monday, Wednesday and Friday. Pack the bag tonight.\n\nYour next action: put the bag by the door now.",
      crisisFlag: false,
      createdAt: at(addDays(today, -1), 19, 1),
    },
  );
  store.aiMemory.push(
    {
      id: id("memory:0"),
      userId,
      fact: "Trains best before work.",
      sourceMessageId: id("message:0"),
      createdAt: at(addDays(today, -1), 19),
    },
    {
      id: id("memory:1"),
      userId,
      fact: "Wants to be someone his family can rely on.",
      sourceMessageId: null,
      createdAt: at(joined, 9),
    },
  );
  store.briefings.push({
    id: id(`briefing:${today}`),
    userId,
    date: today,
    content: {
      missionIds: store.missions
        .filter((mission) => mission.userId === userId && mission.date === today)
        .map((mission) => mission.id),
      lessonId:
        store.lessonProgress.find(
          (progress) => progress.userId === userId && progress.completedAt === null,
        )?.lessonId ?? null,
      quote: {
        text: "Waste no more time arguing what a good man should be. Be one.",
        author: "Marcus Aurelius",
        source: "Meditations 10.16",
      },
      streak: def.streak,
    },
  });

  // Notifications.
  const notify = (
    key: string,
    type: "streak_warning" | "weekly_review_ready" | "badge_earned" | "mission_reminder",
    title: string,
    body: string,
    href: string,
    hoursAgo: number,
    read: boolean,
  ) =>
    store.notifications.push({
      id: id(`notification:${key}`),
      userId,
      type,
      title,
      body,
      href,
      readAt: read ? at(today, 7) : null,
      createdAt: new Date(store.today.getTime() - hoursAgo * 3_600_000).toISOString(),
    });
  if (!def.loggedToday)
    notify(
      "streak",
      "streak_warning",
      "Your streak is at risk",
      "Log today to keep it alive.",
      "/app",
      2,
      false,
    );
  notify(
    "missions",
    "mission_reminder",
    "Today's missions are ready",
    "Three missions, one lesson. Start with the hardest.",
    "/app",
    6,
    def.key === "admin",
  );
  if (def.daysSinceJoin >= 7)
    notify(
      "review",
      "weekly_review_ready",
      "Your weekly review is ready",
      "One win, one weakness, next week's focus.",
      "/app/review",
      30,
      true,
    );
  if (def.lessonsCompleted > 0)
    notify(
      "badge",
      "badge_earned",
      "Badge earned: First Step",
      "You finished your first lesson.",
      "/app/profile",
      48,
      true,
    );

  // Tools for members past the first week.
  if (def.daysSinceJoin >= 7) {
    store.visionItems.push(
      {
        id: id("vision:0"),
        userId,
        kind: "statement",
        imagePath: null,
        statement: "A man my son can copy.",
        pillar: "character",
        sort: 0,
      },
      {
        id: id("vision:1"),
        userId,
        kind: "statement",
        imagePath: null,
        statement: "Strong at fifty.",
        pillar: "strength",
        sort: 1,
      },
    );
    for (const [index, value] of [
      "Honesty",
      "Courage",
      "Discipline",
      "Loyalty",
      "Faith",
    ].entries()) {
      store.values.push({ id: id(`value:${value}`), userId, value, rank: index + 1 });
    }
    store.codes.push({
      userId,
      body: "I keep my word. I tell the truth. I finish what I start. I protect the people who depend on me.",
      updatedAt: at(addDays(joined, 5)),
    });
    store.lifePlans.push(
      {
        id: id("plan:1y:strength"),
        userId,
        horizon: "1y",
        pillar: "strength",
        vision: "Squat 140 kg and run a 10k.",
      },
      {
        id: id("plan:5y:mission"),
        userId,
        horizon: "5y",
        pillar: "mission",
        vision: "Run my own crew.",
      },
    );
    store.routines.push({
      id: id("routine:morning"),
      userId,
      kind: "morning",
      name: "Morning standard",
      steps: [
        { title: "Make the bed", minutes: 2 },
        { title: "Cold shower", minutes: 3 },
        { title: "Plan the day", minutes: 10 },
      ],
    });
    store.templateEntries.push({
      id: id("template:weekly-planner"),
      userId,
      templateSlug: "weekly-planner",
      data: { monday: "Train 6:00", wednesday: "Train 6:00", friday: "Train 6:00" },
      updatedAt: at(addDays(today, -2)),
    });
    store.focusSessions.push({
      id: id("focus:0"),
      userId,
      startedAt: at(addDays(today, -1), 9),
      plannedMinutes: 50,
      actualMinutes: 50,
      completed: true,
      lockIn: true,
    });
    if (def.tier !== "free") {
      for (const challenge of store.challenges) {
        store.challengeEntries.push({
          id: id(`challenge:${challenge.slug}`),
          challengeId: challenge.id,
          userId,
          value: Math.round(rng() * 600),
          updatedAt: at(today, 7),
        });
      }
    }
  }
}

/** Sample authors, squads, a partnership, posts, comments, reports, leads and Forge applications. */
export function seedCommunity(store: MockStore): void {
  const at = clockFor(store);
  const today = localDay(store.today, "UTC");
  const rng = createRng(seedFrom("community"));
  for (const [index, name] of SAMPLE_AUTHORS.entries()) {
    const userId = sampleAuthorId(index);
    store.profiles.push({
      id: userId,
      displayName: name,
      avatarPath: null,
      timezone: "UTC",
      birthYear: 1990,
      ageConfirmedAt: at(addDays(today, -200)),
      xp: 2000 + index * 900,
      rank: rankForXp(2000 + index * 900),
      role: index === 0 ? "moderator" : "member",
      referralCode: `SAMPLE${String(index)}`,
      onboardingCompletedAt: at(addDays(today, -200)),
      faithVisible: false,
      analyticsConsent: false,
      createdAt: at(addDays(today, -200)),
      updatedAt: at(addDays(today, -1)),
    });
    store.subscriptions.push({
      id: stableId(`subscription:sample:${String(index)}`),
      userId,
      tier: index % 3 === 0 ? "pro" : "core",
      status: "active",
      source: "stripe",
      interval: "month",
      trialEndsAt: null,
      currentPeriodEnd: at(addDays(today, 10)),
      cancelAtPeriodEnd: false,
      pausedUntil: null,
      updatedAt: at(addDays(today, -30)),
    });
  }

  const squadMembers = (...ids: string[]) => ids;
  store.squads.push(
    {
      id: stableId("squad:dawn-patrol"),
      name: "Dawn Patrol",
      goal: "Up at 5:30 every weekday.",
      pillar: "character",
      capacity: 8,
      memberIds: squadMembers(
        personaUserId("pro"),
        sampleAuthorId(0),
        sampleAuthorId(1),
        sampleAuthorId(2),
        sampleAuthorId(3),
      ),
    },
    {
      id: stableId("squad:iron-sharpens-iron"),
      name: "Iron Sharpens Iron",
      goal: "Three training sessions a week.",
      pillar: "strength",
      capacity: 6,
      memberIds: squadMembers(
        personaUserId("forge"),
        sampleAuthorId(4),
        sampleAuthorId(5),
        sampleAuthorId(1),
        sampleAuthorId(2),
      ),
    },
    {
      id: stableId("squad:builders"),
      name: "Builders",
      goal: "Ship one thing a week.",
      pillar: "mission",
      capacity: 8,
      memberIds: squadMembers(
        sampleAuthorId(0),
        sampleAuthorId(3),
        sampleAuthorId(4),
        sampleAuthorId(5),
        sampleAuthorId(1),
      ),
    },
    {
      id: stableId("squad:fathers"),
      name: "Fathers First",
      goal: "One hour of real time with the kids every day.",
      pillar: "connection",
      capacity: 8,
      memberIds: squadMembers(
        sampleAuthorId(2),
        sampleAuthorId(3),
        sampleAuthorId(5),
        sampleAuthorId(0),
        sampleAuthorId(4),
      ),
    },
  );
  store.partnerships.push({
    id: stableId("partnership:pro"),
    userA: personaUserId("pro"),
    userB: sampleAuthorId(1),
    status: "active",
    matchedOn: ["Fitness", "Faith", "Fatherhood"],
  });

  const POSTS = [
    "Day 12. Still up at 6. It's getting easier.",
    "First pull-up in ten years. Small win, but it's mine.",
    "Called my dad for the first time in months. Glad I did.",
    "Skipped the gym twice this week. Back tomorrow at 6.",
    "Read 40 pages instead of scrolling last night. Slept better.",
    "Finished the 7-Day Reset. On to the 30.",
    "Hard conversation with my wife. Listened more than I talked. It helped.",
    "Saved my first $500 this month.",
    "Cold shower streak: 14 days.",
    "Got the promotion. Kept the habits that got me there.",
    "Week three of no phone after 22:00. My head is quieter.",
    "Started a conversation with a stranger at the gym. Nothing happened. That's the point.",
    "Wrote my personal code tonight. Five lines. Hardest thing I've written.",
    "Back squat PR: 120 kg.",
    "Took my son fishing instead of watching TV.",
    "Missed my standard on food today. Owning it.",
    "Three sessions this week, first time in a year.",
    "Paid off a credit card. One down.",
    "Prayed this morning before anything else. Different day.",
    "Asked her out properly. She said yes.",
    "Ten books this year. Never thought I'd say that.",
    "Showed up early every day this week. People noticed.",
    "My squad kept me honest this week. Respect, brothers.",
    "Walked 12,000 steps on a rest day.",
    "Apologised without a 'but'. Felt strange. Felt right.",
    "Finished my CV. Sending three applications tomorrow.",
    "Meal prep Sunday. No takeaway this week.",
    "Hit my first 30-day streak.",
    "Taught a younger lad at work how to quote a job.",
    "Grateful for this place. Keep going, everyone.",
  ];
  for (const [index, body] of POSTS.entries()) {
    const author =
      index % 5 === 0
        ? personaUserId(index % 2 === 0 ? "pro" : "core")
        : sampleAuthorId(index % SAMPLE_AUTHORS.length);
    const squadId = index % 7 === 3 ? stableId("squad:dawn-patrol") : null;
    const postId = stableId(`post:${String(index)}`);
    const reactions = Math.floor(rng() * 12);
    store.posts.push({
      id: postId,
      userId: author,
      squadId,
      body,
      mediaPath: null,
      sample: true,
      reactionCount: reactions,
      commentCount: index % 4 === 0 ? 1 : 0,
      hiddenAt: null,
      deletedAt: null,
      createdAt: new Date(store.today.getTime() - (index * 5 + 1) * 3_600_000).toISOString(),
    });
    if (index % 4 === 0) {
      store.comments.push({
        id: stableId(`comment:${String(index)}`),
        postId,
        userId: sampleAuthorId((index + 1) % SAMPLE_AUTHORS.length),
        body: "Respect. Keep going.",
        hiddenAt: null,
        deletedAt: null,
        createdAt: new Date(store.today.getTime() - index * 5 * 3_600_000).toISOString(),
      });
    }
  }

  store.reports.push(
    {
      id: stableId("report:0"),
      reporterId: sampleAuthorId(2),
      targetType: "post",
      targetId: stableId("post:3"),
      reason: "Looks like spam.",
      status: "open",
      resolvedBy: null,
      resolvedAt: null,
      createdAt: at(addDays(today, -1), 12),
    },
    {
      id: stableId("report:1"),
      reporterId: sampleAuthorId(4),
      targetType: "comment",
      targetId: stableId("comment:0"),
      reason: "Mocking another member.",
      status: "open",
      resolvedBy: null,
      resolvedAt: null,
      createdAt: at(today, 6),
    },
  );
  store.leads.push(
    {
      id: stableId("lead:0"),
      email: "early.member@example.com",
      source: "waitlist",
      quizResult: null,
      consent: true,
      createdAt: at(addDays(today, -10)),
    },
    {
      id: stableId("lead:1"),
      email: "quiz.taker@example.com",
      source: "man_score",
      quizResult: {
        mind: 55,
        strength: 48,
        character: 62,
        connection: 40,
        mission: 51,
        spirit: 45,
      },
      consent: false,
      createdAt: at(addDays(today, -3)),
    },
  );
  store.forgeApplications.push(
    {
      id: stableId("forge-application:forge"),
      userId: personaUserId("forge"),
      name: "Thomas",
      email: "thomas@example.com",
      answers: {
        whereYouAre: "Running a small business, stretched thin.",
        whereYouWantToBe: "Leading a team and present at home.",
        whatStopsYou: "No structure.",
        commitment: "Five hours a week, every week.",
      },
      status: "accepted",
      notes: "Strong fit. Started Forge.",
      createdAt: at(addDays(today, -95)),
      updatedAt: at(addDays(today, -90)),
    },
    {
      id: stableId("forge-application:sample"),
      userId: null,
      name: "Ryan",
      email: "ryan@example.com",
      answers: {
        whereYouAre: "Just out of the army.",
        whereYouWantToBe: "A career and a family.",
        whatStopsYou: "Don't know where to start.",
        commitment: "Whatever it takes.",
      },
      status: "new",
      notes: null,
      createdAt: at(addDays(today, -2)),
      updatedAt: at(addDays(today, -2)),
    },
  );
}

/** The streak and Man Score the seed produced for a persona (for tests and the summary script). */
export function personaManScore(store: MockStore, key: PersonaKey): number | null {
  const userId = personaUserId(key);
  const scores = store.pillarScores.filter((score) => score.userId === userId);
  if (scores.length === 0) return null;
  const latestWeek = scores.reduce(
    (latest, score) => (score.weekStart > latest ? score.weekStart : latest),
    "",
  );
  const latest = {} as Record<PillarKey, number>;
  for (const score of scores.filter((candidate) => candidate.weekStart === latestWeek))
    latest[score.pillar] = score.score;
  return manScore(latest);
}
