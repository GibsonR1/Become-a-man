import type {
  AiMemoryFact,
  AiUsage,
  CoachMessage,
  CoachThread,
  CrisisResource,
  DailyBriefing,
  IsoDate,
  WeeklyReview,
} from "@bam/core";

/** What the coach stream yields, in order, ending with `done`. */
export type CoachStreamEvent =
  | { readonly type: "token"; readonly text: string }
  | { readonly type: "next_action"; readonly action: string }
  | { readonly type: "crisis"; readonly resources: readonly CrisisResource[] }
  | { readonly type: "limit"; readonly resetsOn: IsoDate }
  | { readonly type: "done"; readonly messageId: string | null };

export interface CoachRepository {
  threads(userId: string, kind?: CoachThread["kind"]): Promise<CoachThread[]>;
  messages(userId: string, threadId: string): Promise<CoachMessage[]>;
  createThread(userId: string, kind: CoachThread["kind"], title: string): Promise<CoachThread>;
  /** Saves his message, then streams the reply (mock: canned; Stage D: Anthropic). */
  streamReply(userId: string, threadId: string, text: string): AsyncIterable<CoachStreamEvent>;
  usage(userId: string): Promise<AiUsage>;
  memory(userId: string): Promise<AiMemoryFact[]>;
  forget(userId: string, factId: string): Promise<void>;
}

export interface ReviewRepository {
  /** Newest week first. */
  weekly(userId: string): Promise<WeeklyReview[]>;
  accept(userId: string, id: string): Promise<WeeklyReview>;
  briefing(userId: string, date: IsoDate): Promise<DailyBriefing | null>;
}
