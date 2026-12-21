import {
  can,
  CreateCommentInput,
  CreatePostInput,
  CreateReportInput,
  hasTier,
  UpdateChallengeEntryInput,
} from "@bam/core";
import { DataError } from "../../errors";
import type { CommunityRepository, GamificationRepository } from "../../repositories";
import { found, newId, now, owned, paginate, parse, replace, type MockContext } from "../context";

export function gamificationRepository({ store }: MockContext): GamificationRepository {
  const tierOf = (userId: string) =>
    store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
  return {
    badges() {
      return Promise.resolve([...store.badges].sort((a, b) => a.sort - b.sort));
    },
    userBadges(userId) {
      return Promise.resolve(
        store.userBadges
          .filter((b) => b.userId === userId)
          .sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)),
      );
    },
    xpEvents(userId, page = {}) {
      const rows = store.xpEvents
        .filter((e) => e.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
      return Promise.resolve(paginate(rows, page.cursor, page.limit));
    },
    challenges() {
      return Promise.resolve(
        store.challenges
          .filter((c) => c.status === "published")
          .sort((a, b) => a.startsOn.localeCompare(b.startsOn) || a.title.localeCompare(b.title)),
      );
    },
    leaderboard(challengeId) {
      found(
        store.challenges.find((c) => c.id === challengeId),
        "challenge",
      );
      return Promise.resolve(
        store.challengeEntries
          .filter((e) => e.challengeId === challengeId)
          .sort((a, b) => b.value - a.value),
      );
    },
    updateEntry(userId, input) {
      const data = parse(UpdateChallengeEntryInput, input);
      const challenge = found(
        store.challenges.find((c) => c.id === data.challengeId),
        "challenge",
      );
      if (!hasTier(tierOf(userId), challenge.tierRequired)) {
        throw new DataError("forbidden", "Challenges are part of Core.");
      }
      const existing = store.challengeEntries.find(
        (e) => e.challengeId === challenge.id && e.userId === userId,
      );
      if (existing)
        return Promise.resolve(
          replace(store.challengeEntries, existing, {
            ...existing,
            value: data.value,
            updatedAt: now(store),
          }),
        );
      const entry = {
        id: newId(store, "challenge-entry"),
        challengeId: challenge.id,
        userId,
        value: data.value,
        updatedAt: now(store),
      };
      store.challengeEntries.push(entry);
      return Promise.resolve(entry);
    },
  };
}

export function communityRepository({ store }: MockContext): CommunityRepository {
  const tierOf = (userId: string) =>
    store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
  const squadsOf = (userId: string) => store.squads.filter((s) => s.memberIds.includes(userId));
  const canSee = (userId: string, post: (typeof store.posts)[number]) =>
    post.deletedAt === null &&
    post.hiddenAt === null &&
    (post.squadId === null || squadsOf(userId).some((s) => s.id === post.squadId));
  const visiblePost = (userId: string, postId: string) => {
    const post = found(
      store.posts.find((p) => p.id === postId),
      "post",
    );
    if (!canSee(userId, post)) throw new DataError("not_found", "That post doesn't exist.");
    return post;
  };

  return {
    feed(userId, page = {}) {
      const rows = store.posts
        .filter((p) => canSee(userId, p))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return Promise.resolve(paginate(rows, page.cursor, page.limit));
    },
    createPost(userId, input) {
      const data = parse(CreatePostInput, input);
      if (!can(tierOf(userId), "community.post"))
        throw new DataError("forbidden", "Posting is part of Core.");
      const squadId = data.squadId ?? null;
      if (squadId !== null && !squadsOf(userId).some((s) => s.id === squadId)) {
        throw new DataError("forbidden", "You can only post in your own squad.");
      }
      const post = {
        id: newId(store, "post"),
        userId,
        squadId,
        body: data.body,
        mediaPath: null,
        sample: false,
        reactionCount: 0,
        commentCount: 0,
        hiddenAt: null,
        deletedAt: null,
        createdAt: now(store),
      };
      store.posts.push(post);
      return Promise.resolve(post);
    },
    removePost(userId, id) {
      const post = owned(
        store.posts.find((p) => p.id === id),
        userId,
        "post",
      );
      replace(store.posts, post, { ...post, deletedAt: post.deletedAt ?? now(store) });
      return Promise.resolve();
    },
    comments(userId, postId) {
      visiblePost(userId, postId);
      return Promise.resolve(
        store.comments
          .filter((c) => c.postId === postId && c.deletedAt === null && c.hiddenAt === null)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      );
    },
    addComment(userId, input) {
      const data = parse(CreateCommentInput, input);
      if (!can(tierOf(userId), "community.post"))
        throw new DataError("forbidden", "Commenting is part of Core.");
      const post = visiblePost(userId, data.postId);
      const comment = {
        id: newId(store, "comment"),
        postId: post.id,
        userId,
        body: data.body,
        hiddenAt: null,
        deletedAt: null,
        createdAt: now(store),
      };
      store.comments.push(comment);
      replace(store.posts, post, { ...post, commentCount: post.commentCount + 1 });
      return Promise.resolve(comment);
    },
    toggleReaction(userId, postId) {
      if (!can(tierOf(userId), "community.post"))
        throw new DataError("forbidden", "Reactions are part of Core.");
      const post = visiblePost(userId, postId);
      const index = store.reactions.findIndex((r) => r.postId === postId && r.userId === userId);
      const count = index >= 0 ? post.reactionCount - 1 : post.reactionCount + 1;
      if (index >= 0) store.reactions.splice(index, 1);
      else store.reactions.push({ postId, userId });
      replace(store.posts, post, { ...post, reactionCount: Math.max(0, count) });
      return Promise.resolve(Math.max(0, count));
    },
    squads(userId) {
      return Promise.resolve(squadsOf(userId));
    },
    partnership(userId) {
      return Promise.resolve(
        store.partnerships.find((p) => p.userA === userId || p.userB === userId) ?? null,
      );
    },
    respondToPartnership(userId, id, accept) {
      const row = found(
        store.partnerships.find((p) => p.id === id),
        "partnership",
      );
      if (row.userA !== userId && row.userB !== userId)
        throw new DataError("forbidden", "That partnership isn't yours.");
      return Promise.resolve(
        replace(store.partnerships, row, { ...row, status: accept ? "active" : "ended" }),
      );
    },
    report(userId, input) {
      const data = parse(CreateReportInput, input);
      const report = {
        id: newId(store, "report"),
        reporterId: userId,
        ...data,
        status: "open" as const,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: now(store),
      };
      store.reports.push(report);
      return Promise.resolve(report);
    },
    events() {
      return Promise.resolve(
        [...store.events].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
      );
    },
  };
}
