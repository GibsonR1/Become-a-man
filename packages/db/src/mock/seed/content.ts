import {
  addDays,
  BADGES,
  LEVEL_KEYS,
  LEVEL_NAMES,
  localDay,
  PILLARS,
  PROGRAMS,
  TRACKS,
  type Lesson,
  type LevelKey,
  type ProgramDay,
} from "@bam/core";
import { stableId } from "../ids";
import type { MockStore } from "../store";
import { FOUNDATION_LESSONS } from "./lessons";
import { LIBRARY } from "./library";

/** The 7-Day Reset's day outline (Q13). */
const RESET_DAYS: readonly Omit<ProgramDay, "id" | "programId" | "lessonIds">[] = [
  {
    dayNumber: 1,
    title: "Wake on time",
    focusPillar: "character",
    missions: [
      {
        title: "Up at the same time, bed made, phone untouched for the first hour",
        pillar: "character",
        tracker: { kind: "habit", name: "Phone-free first hour" },
      },
    ],
  },
  {
    dayNumber: 2,
    title: "Move your body",
    focusPillar: "strength",
    missions: [
      {
        title: "Walk 8,000 steps and do 30 squats",
        pillar: "strength",
        tracker: { kind: "metric", type: "body", metric: "steps", unit: "steps" },
      },
    ],
  },
  {
    dayNumber: 3,
    title: "Clean your inputs",
    focusPillar: "mind",
    missions: [
      { title: "Unfollow ten accounts that make you worse", pillar: "mind", tracker: null },
    ],
  },
  {
    dayNumber: 4,
    title: "Call someone",
    focusPillar: "connection",
    missions: [
      {
        title: "Call a friend or family member you've neglected",
        pillar: "connection",
        tracker: null,
      },
    ],
  },
  {
    dayNumber: 5,
    title: "Do the hard task",
    focusPillar: "mission",
    missions: [
      {
        title: "Give the task you've avoided longest 30 minutes",
        pillar: "mission",
        tracker: null,
      },
    ],
  },
  {
    dayNumber: 6,
    title: "Write your why",
    focusPillar: "spirit",
    missions: [
      {
        title: "Write five sentences on who you're becoming and why",
        pillar: "spirit",
        tracker: null,
      },
    ],
  },
  {
    dayNumber: 7,
    title: "Set your standard",
    focusPillar: "character",
    missions: [
      {
        title: "Write your five-line standard and plan next week",
        pillar: "character",
        tracker: null,
      },
    ],
  },
];

const CHALLENGES = [
  {
    slug: "december-pushups",
    title: "1,000 pushups in December",
    description: "Log your pushups every day. A thousand by the 31st.",
    metric: "pushups",
    unit: "",
  },
  {
    slug: "early-riser-month",
    title: "Twenty early wakes",
    description: "Up before 6:30 on twenty days this month.",
    metric: "early_wakes",
    unit: "",
  },
  {
    slug: "read-300-pages",
    title: "300 pages this month",
    description: "Read every day. Three hundred pages by month's end.",
    metric: "pages",
    unit: "pages",
  },
] as const;

/** Content shared by every member: pillars, tracks, levels, lessons, programs, library and more. */
export function seedContent(store: MockStore): void {
  const today = localDay(store.today, "UTC");

  for (const [sort, pillar] of PILLARS.entries()) {
    store.pillars.push({
      id: stableId(`pillar:${pillar.key}`),
      key: pillar.key,
      slug: pillar.key,
      title: pillar.title,
      description: pillar.description,
      sort,
    });
  }

  for (const [sort, track] of TRACKS.entries()) {
    const trackId = stableId(`track:${track.slug}`);
    store.tracks.push({
      id: trackId,
      pillarId: stableId(`pillar:${track.pillar}`),
      pillar: track.pillar,
      slug: track.slug,
      title: track.title,
      summary: PILLARS.find((p) => p.key === track.pillar)?.description ?? "",
      sort,
      freePreview: track.freePreview,
      status: "published",
    });
    for (const [levelSort, level] of LEVEL_KEYS.entries()) {
      const levelId = stableId(`level:${track.slug}:${level}`);
      const tierRequired = level === "foundation" && track.freePreview ? "free" : "core";
      store.levels.push({
        id: levelId,
        trackId,
        key: level,
        title: LEVEL_NAMES[level],
        sort: levelSort,
        tierRequired,
      });
      if (level !== "foundation") continue;
      for (const [lessonSort, seed] of (FOUNDATION_LESSONS[track.slug] ?? []).entries()) {
        store.lessons.push(
          lessonFrom(
            track.slug,
            track.pillar,
            trackId,
            levelId,
            level,
            tierRequired,
            lessonSort,
            seed,
          ),
        );
      }
    }
  }

  for (const program of PROGRAMS) {
    const programId = stableId(`program:${program.slug}`);
    store.programs.push({
      id: programId,
      slug: program.slug,
      title: program.title,
      summary: program.summary,
      durationDays: program.days,
      tierRequired: program.tier,
      earlyAccessUntil: null,
      status: "published",
      ownerUserId: null,
      source: "catalog",
    });
  }
  const resetId = stableId("program:7-day-reset");
  const disciplineLessons = store.lessons.filter(
    (lesson) => lesson.trackId === stableId("track:discipline-and-responsibility"),
  );
  for (const day of RESET_DAYS) {
    const lesson = disciplineLessons[(day.dayNumber - 1) % disciplineLessons.length];
    store.programDays.push({
      ...day,
      id: stableId(`program-day:7-day-reset:${String(day.dayNumber)}`),
      programId: resetId,
      lessonIds: lesson ? [lesson.id] : [],
    });
  }

  for (const seed of LIBRARY) {
    store.library.push({
      ...seed,
      id: stableId(`library:${seed.type}:${seed.slug}`),
      status: "published",
    });
  }
  for (const preset of store.library.filter((libraryItem) => libraryItem.type === "role_model")) {
    store.roleModels.push({
      id: stableId(`role-model-preset:${preset.slug}`),
      userId: null,
      name: preset.title,
      traits: preset.topics,
      lessons: preset.summary,
      libraryItemId: preset.id,
    });
  }

  for (const [sort, badge] of BADGES.entries()) {
    store.badges.push({
      id: stableId(`badge:${badge.slug}`),
      slug: badge.slug,
      title: badge.title,
      description: badge.description,
      icon: badge.icon,
      pillar: badge.pillar,
      sort,
    });
  }

  const monthStart = `${today.slice(0, 7)}-01`;
  const monthEnd = addDays(addMonth(monthStart), -1);
  for (const challenge of CHALLENGES) {
    store.challenges.push({
      ...challenge,
      id: stableId(`challenge:${challenge.slug}`),
      startsOn: monthStart,
      endsOn: monthEnd,
      tierRequired: "core",
      status: "published",
    });
  }

  const eventDay = (offset: number, hour: number) =>
    `${addDays(today, offset)}T${String(hour).padStart(2, "0")}:00:00Z`;
  store.events.push(
    {
      id: stableId("event:live-qa"),
      title: "Monthly live Q&A with Gibson",
      description: "Bring your hardest question. Pro members get the link.",
      startsAt: eventDay(9, 19),
      endsAt: eventDay(9, 20),
      url: "https://example.com/live-qa",
      tierRequired: "pro",
      status: "published",
    },
    {
      id: stableId("event:challenge-kickoff"),
      title: "Challenge kick-off",
      description: "Set your target for next month's challenge.",
      startsAt: eventDay(14, 18),
      endsAt: eventDay(14, 19),
      url: "https://example.com/kickoff",
      tierRequired: "core",
      status: "published",
    },
    {
      id: stableId("event:past-workshop"),
      title: "Workshop: the first hour",
      description: "How to win your mornings.",
      startsAt: eventDay(-20, 18),
      endsAt: eventDay(-20, 19),
      url: null,
      tierRequired: "core",
      status: "published",
    },
  );
}

function addMonth(firstOfMonth: string): string {
  const [year = 0, month = 1] = firstOfMonth.split("-").map(Number);
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  return `${String(nextYear)}-${String(nextMonth).padStart(2, "0")}-01`;
}

function lessonFrom(
  trackSlug: string,
  pillar: Lesson["pillar"],
  trackId: string,
  levelId: string,
  level: LevelKey,
  tierRequired: Lesson["tierRequired"],
  sort: number,
  seed: (typeof FOUNDATION_LESSONS)[string][number],
): Lesson {
  return {
    id: stableId(`lesson:${trackSlug}:${seed.slug}`),
    levelId,
    trackId,
    pillar,
    level,
    slug: seed.slug,
    title: seed.title,
    summary: seed.summary,
    sort,
    tierRequired,
    durationMinutes: seed.minutes,
    instructor: "Gibson",
    videoPlaybackId: null,
    missionText: seed.mission,
    trackerTemplate: seed.tracker,
    reflectPrompt: seed.reflect,
    xp: 20,
    status: "published",
  };
}
