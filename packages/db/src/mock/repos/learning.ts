import { CompleteLessonInput, id as idSchema, limitFor, StartEnrollmentInput } from "@bam/core";
import { DataError } from "../../errors";
import type {
  CurriculumRepository,
  LibraryItemSummary,
  LibraryRepository,
  ProgramRepository,
  ProgressRepository,
} from "../../repositories";
import { found, newId, now, owned, paginate, parse, replace, type MockContext } from "../context";

export function curriculumRepository({ store }: MockContext): CurriculumRepository {
  return {
    pillars() {
      return Promise.resolve([...store.pillars].sort((a, b) => a.sort - b.sort));
    },
    tracks(pillar) {
      return Promise.resolve(
        store.tracks
          .filter((t) => t.status === "published" && (!pillar || t.pillar === pillar))
          .sort((a, b) => a.sort - b.sort),
      );
    },
    track(slug) {
      const track = found(
        store.tracks.find((t) => t.slug === slug && t.status === "published"),
        "track",
      );
      const levels = store.levels
        .filter((l) => l.trackId === track.id)
        .sort((a, b) => a.sort - b.sort);
      const levelOrder = new Map(levels.map((level) => [level.id, level.sort]));
      const lessons = store.lessons
        .filter((l) => l.trackId === track.id && l.status === "published")
        .sort(
          (a, b) =>
            (levelOrder.get(a.levelId) ?? 0) - (levelOrder.get(b.levelId) ?? 0) || a.sort - b.sort,
        );
      return Promise.resolve({ track, levels, lessons });
    },
    lesson(trackSlug, lessonSlug) {
      const track = found(
        store.tracks.find((t) => t.slug === trackSlug),
        "track",
      );
      return Promise.resolve(
        found(
          store.lessons.find((l) => l.trackId === track.id && l.slug === lessonSlug),
          "lesson",
        ),
      );
    },
  };
}

export function progressRepository({ store }: MockContext): ProgressRepository {
  return {
    list(userId) {
      return Promise.resolve(
        store.lessonProgress
          .filter((p) => p.userId === userId)
          .sort((a, b) => a.startedAt.localeCompare(b.startedAt)),
      );
    },
    start(userId, lessonId) {
      parse(idSchema, lessonId);
      found(
        store.lessons.find((l) => l.id === lessonId),
        "lesson",
      );
      const existing = store.lessonProgress.find(
        (p) => p.userId === userId && p.lessonId === lessonId,
      );
      if (existing) return Promise.resolve(existing);
      const progress = {
        userId,
        lessonId,
        startedAt: now(store),
        completedAt: null,
        reflection: null,
        debrief: null,
      };
      store.lessonProgress.push(progress);
      return Promise.resolve(progress);
    },
    complete(userId, input) {
      const data = parse(CompleteLessonInput, input);
      found(
        store.lessons.find((l) => l.id === data.lessonId),
        "lesson",
      );
      const existing = store.lessonProgress.find(
        (p) => p.userId === userId && p.lessonId === data.lessonId,
      );
      const base = existing ?? {
        userId,
        lessonId: data.lessonId,
        startedAt: now(store),
        completedAt: null,
        reflection: null,
        debrief: null,
      };
      const next = {
        ...base,
        completedAt: base.completedAt ?? now(store),
        reflection: data.reflection ?? base.reflection,
      };
      if (existing) return Promise.resolve(replace(store.lessonProgress, existing, next));
      store.lessonProgress.push(next);
      return Promise.resolve(next);
    },
  };
}

export function programRepository({ store }: MockContext): ProgramRepository {
  const order = { free: 0, core: 1, pro: 2, forge: 3 } as const;
  return {
    list() {
      return Promise.resolve(
        store.programs
          .filter((p) => p.status === "published" && p.source === "catalog")
          .sort(
            (a, b) =>
              order[a.tierRequired] - order[b.tierRequired] ||
              a.durationDays - b.durationDays ||
              a.title.localeCompare(b.title),
          ),
      );
    },
    get(slug) {
      const program = found(
        store.programs.find((p) => p.slug === slug),
        "program",
      );
      return Promise.resolve({
        program,
        days: store.programDays
          .filter((d) => d.programId === program.id)
          .sort((a, b) => a.dayNumber - b.dayNumber),
      });
    },
    enrollments(userId) {
      return Promise.resolve(
        store.enrollments
          .filter((e) => e.userId === userId)
          .sort((a, b) => a.startedOn.localeCompare(b.startedOn)),
      );
    },
    enroll(userId, input) {
      const data = parse(StartEnrollmentInput, input);
      found(
        store.programs.find((p) => p.id === data.programId),
        "program",
      );
      if (store.enrollments.some((e) => e.userId === userId && e.programId === data.programId)) {
        throw new DataError("conflict", "You're already in this program.");
      }
      const tier = store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
      const active = store.enrollments.filter(
        (e) => e.userId === userId && e.status === "active",
      ).length;
      if (active >= limitFor(tier, "activePrograms")) {
        throw new DataError("forbidden", "Finish or pause a program before starting another.");
      }
      const enrollment = {
        id: newId(store, "enrollment"),
        userId,
        programId: data.programId,
        startedOn: data.startedOn,
        currentDay: 1,
        status: "active" as const,
      };
      store.enrollments.push(enrollment);
      return Promise.resolve(enrollment);
    },
    setEnrollmentStatus(userId, id, status) {
      const row = owned(
        store.enrollments.find((e) => e.id === id),
        userId,
        "enrollment",
      );
      return Promise.resolve(replace(store.enrollments, row, { ...row, status }));
    },
  };
}

export function libraryRepository({ store }: MockContext): LibraryRepository {
  return {
    list(query = {}) {
      const text = query.query?.trim().toLowerCase();
      const rows: LibraryItemSummary[] = store.library
        .filter(
          (item) =>
            item.status === "published" &&
            (!query.type || item.type === query.type) &&
            (!query.pillar || item.pillars.includes(query.pillar)) &&
            (!text ||
              `${item.title} ${item.summary} ${item.topics.join(" ")}`
                .toLowerCase()
                .includes(text)),
        )
        .sort((a, b) => a.title.localeCompare(b.title))
        .map(({ body, ...summary }) => summary);
      return Promise.resolve(paginate(rows, query.cursor, query.limit));
    },
    get(type, slug) {
      return Promise.resolve(
        found(
          store.library.find((i) => i.type === type && i.slug === slug && i.status === "published"),
          "library item",
        ),
      );
    },
  };
}
