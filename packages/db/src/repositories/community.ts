import type {
  Badge,
  Challenge,
  ChallengeEntry,
  Comment,
  CreateCommentInput,
  CreatePostInput,
  CreateReportInput,
  Event,
  Partnership,
  Post,
  Report,
  Squad,
  UpdateChallengeEntryInput,
  UserBadge,
  XpEvent,
} from "@bam/core";
import type { Page, PageRequest } from "../types";

export interface GamificationRepository {
  badges(): Promise<Badge[]>;
  userBadges(userId: string): Promise<UserBadge[]>;
  /** Newest first. */
  xpEvents(userId: string, page?: PageRequest): Promise<Page<XpEvent>>;
  challenges(): Promise<Challenge[]>;
  /** Highest value first. */
  leaderboard(challengeId: string): Promise<ChallengeEntry[]>;
  updateEntry(userId: string, input: UpdateChallengeEntryInput): Promise<ChallengeEntry>;
}

export interface CommunityRepository {
  /** Newest first; squad posts only for the squad's members. */
  feed(userId: string, page?: PageRequest): Promise<Page<Post>>;
  createPost(userId: string, input: CreatePostInput): Promise<Post>;
  removePost(userId: string, id: string): Promise<void>;
  comments(userId: string, postId: string): Promise<Comment[]>;
  addComment(userId: string, input: CreateCommentInput): Promise<Comment>;
  /** Toggles his "respect" on a post; returns the new count. */
  toggleReaction(userId: string, postId: string): Promise<number>;
  squads(userId: string): Promise<Squad[]>;
  partnership(userId: string): Promise<Partnership | null>;
  respondToPartnership(userId: string, id: string, accept: boolean): Promise<Partnership>;
  report(userId: string, input: CreateReportInput): Promise<Report>;
  /** Upcoming first. */
  events(): Promise<Event[]>;
}
