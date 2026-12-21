import { localDay, streakSummary } from "@bam/core";
import {
  PERSONA_KEYS,
  PERSONAS,
  personaManScore,
  personaUserId,
  type PersonaKey,
} from "./seed/personas";
import type { MockStore } from "./store";

export interface PersonaSummary {
  readonly persona: PersonaKey;
  readonly name: string;
  readonly tier: string;
  readonly role: string;
  readonly day: number;
  readonly streak: number;
  readonly loggedToday: boolean;
  readonly manScore: number | null;
  readonly xp: number;
  readonly rank: string;
  readonly habits: number;
  readonly trackerEntries: number;
  readonly journal: number;
  readonly lessonsDone: number;
  readonly badges: number;
}

/** One line per persona, so Gibson can sanity-check the mock data (Part 08 report). */
export function summarisePersonas(store: MockStore): PersonaSummary[] {
  return PERSONA_KEYS.map((persona) => {
    const def = PERSONAS[persona];
    const userId = personaUserId(persona);
    const profile = store.profiles.find((p) => p.id === userId);
    const days = [
      ...store.habitLogs.filter((l) => l.userId === userId && l.done).map((l) => l.date),
      ...store.missions
        .filter((m) => m.userId === userId && m.status === "done")
        .map((m) => m.date),
    ];
    const streak = streakSummary(days, store.today, def.timezone);
    return {
      persona,
      name: def.displayName,
      tier: store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free",
      role: profile?.role ?? "member",
      day: def.daysSinceJoin + 1,
      streak: streak.current,
      loggedToday: streak.loggedToday,
      manScore: personaManScore(store, persona),
      xp: profile?.xp ?? 0,
      rank: profile?.rank ?? "recruit",
      habits: store.habits.filter((h) => h.userId === userId).length,
      trackerEntries: store.trackerEntries.filter((e) => e.userId === userId).length,
      journal: store.journal.filter((j) => j.userId === userId).length,
      lessonsDone: store.lessonProgress.filter((p) => p.userId === userId && p.completedAt !== null)
        .length,
      badges: store.userBadges.filter((b) => b.userId === userId).length,
    };
  });
}

/** The summary as a Markdown table. */
export function personaSummaryTable(store: MockStore): string {
  const rows = summarisePersonas(store);
  const header =
    "| Persona | Name | Tier | Role | Day | Streak | Logged today | Man Score | XP | Rank | Habits | Tracker entries | Journal | Lessons done | Badges |";
  const divider = `|${" --- |".repeat(15)}`;
  const lines = rows.map(
    (r) =>
      `| ${r.persona} | ${r.name} | ${r.tier} | ${r.role} | ${String(r.day)} | ${String(r.streak)} | ${r.loggedToday ? "yes" : "no"} | ${r.manScore === null ? "–" : String(r.manScore)} | ${String(r.xp)} | ${r.rank} | ${String(r.habits)} | ${String(r.trackerEntries)} | ${String(r.journal)} | ${String(r.lessonsDone)} | ${String(r.badges)} |`,
  );
  return [`Seeded for ${localDay(store.today, "UTC")} (UTC).`, "", header, divider, ...lines].join(
    "\n",
  );
}
