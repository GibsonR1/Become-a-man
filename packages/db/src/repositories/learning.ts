import type {
  CompleteLessonInput,
  Enrollment,
  LessonProgress,
  Lesson,
  Level,
  LibraryItem,
  Pillar,
  PillarKey,
  Program,
  ProgramDay,
  StartEnrollmentInput,
  Track,
} from "@bam/core";
import type { Page, PageRequest } from "../types";

export interface TrackDetail {
  readonly track: Track;
  readonly levels: readonly Level[];
  /** Every lesson in the track, by level then sort. */
  readonly lessons: readonly Lesson[];
}

export interface CurriculumRepository {
  pillars(): Promise<Pillar[]>;
  /** Published tracks, optionally in one pillar, by sort. */
  tracks(pillar?: PillarKey): Promise<Track[]>;
  track(slug: string): Promise<TrackDetail>;
  lesson(trackSlug: string, lessonSlug: string): Promise<Lesson>;
}

export interface ProgressRepository {
  list(userId: string): Promise<LessonProgress[]>;
  start(userId: string, lessonId: string): Promise<LessonProgress>;
  complete(userId: string, input: CompleteLessonInput): Promise<LessonProgress>;
}

export interface ProgramDetail {
  readonly program: Program;
  readonly days: readonly ProgramDay[];
}

export interface ProgramRepository {
  /** Catalog programs, free first. */
  list(): Promise<Program[]>;
  get(slug: string): Promise<ProgramDetail>;
  enrollments(userId: string): Promise<Enrollment[]>;
  enroll(userId: string, input: StartEnrollmentInput): Promise<Enrollment>;
  setEnrollmentStatus(
    userId: string,
    id: string,
    status: Enrollment["status"],
  ): Promise<Enrollment>;
}

export type LibraryItemSummary = Omit<LibraryItem, "body">;

export interface LibraryQuery extends PageRequest {
  readonly type?: LibraryItem["type"];
  readonly pillar?: PillarKey;
  /** Plain-text search over title, summary and topics. */
  readonly query?: string;
}

export interface LibraryRepository {
  /** Published items without their bodies, by title. */
  list(query?: LibraryQuery): Promise<Page<LibraryItemSummary>>;
  /** The full item; the server checks the tier before showing the body. */
  get(type: LibraryItem["type"], slug: string): Promise<LibraryItem>;
}
