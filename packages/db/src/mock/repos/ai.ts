import {
  addDays,
  CRISIS_RESOURCES,
  id as idSchema,
  limitFor,
  localDay,
  screenForCrisis,
  SendCoachMessageInput,
  threadKindSchema,
  title as titleSchema,
  weekStart,
} from "@bam/core";
import type { CoachRepository, CoachStreamEvent, ReviewRepository } from "../../repositories";
import {
  newId,
  now,
  owned,
  parse,
  removeWhere,
  replace,
  sleep,
  type MockContext,
} from "../context";

interface CannedReply {
  readonly keywords: readonly string[];
  readonly reply: string;
  readonly nextAction: string;
}

/** Mock replies by keyword (BUILD_PLAN §8 point 8). Stage D replaces these with the Anthropic call. */
const REPLIES: readonly CannedReply[] = [
  {
    keywords: ["gym", "train", "workout", "lazy", "skip"],
    reply:
      "Then stop asking the tired man to decide. **Train before work** three days this week, and pack your bag the night before. The decision is made before the excuses wake up.",
    nextAction: "Pack your gym bag tonight and put it by the door.",
  },
  {
    keywords: ["sleep", "tired", "insomnia", "bed"],
    reply:
      "Sleep is training. Same bedtime every night this week, phone out of the room, and no caffeine after two. If it's still bad after two weeks, see a doctor.",
    nextAction: "Set a bedtime alarm for 22:00 and charge your phone outside the bedroom.",
  },
  {
    keywords: ["money", "debt", "save", "broke", "budget"],
    reply:
      "Money follows a plan. Split every pay cheque three ways before you spend: **needs, future, life**. Pay the future first, even if it's small.",
    nextAction: "Set up an automatic transfer of $20 to savings on payday.",
  },
  {
    keywords: ["woman", "women", "date", "girlfriend", "wife", "dating"],
    reply:
      "Lead with respect and honesty. Be clear about what you want, listen more than you talk, and keep your word in small things. That's what she'll trust.",
    nextAction: "Plan one thoughtful thing for her this week, and do it without being asked.",
  },
  {
    keywords: ["job", "work", "boss", "career", "promotion"],
    reply:
      "Make your value visible. Write down five results you delivered this year, with numbers, and ask your manager for twenty minutes to talk about next steps.",
    nextAction: "Write your five results tonight.",
  },
];

const DEFAULT_REPLY: CannedReply = {
  keywords: [],
  reply:
    "Good question. Start with one small action you can finish today, then build from there. Momentum beats motivation.",
  nextAction: "Pick one thing you can finish in the next hour and do it.",
};

function nextMonthStart(monthStart: string): string {
  const [year = 0, month = 1] = monthStart.split("-").map(Number);
  return month === 12
    ? `${String(year + 1)}-01-01`
    : `${String(year)}-${String(month + 1).padStart(2, "0")}-01`;
}

function pickReply(text: string): CannedReply {
  const lower = text.toLowerCase();
  return (
    REPLIES.find((candidate) => candidate.keywords.some((keyword) => lower.includes(keyword))) ??
    DEFAULT_REPLY
  );
}

export function coachRepository(ctx: MockContext): CoachRepository {
  const { store } = ctx;
  const tierOf = (userId: string) =>
    store.subscriptions.find((s) => s.userId === userId)?.tier ?? "free";
  const timezoneOf = (userId: string) =>
    store.profiles.find((p) => p.id === userId)?.timezone ?? "UTC";

  function usageRow(userId: string) {
    const tier = tierOf(userId);
    const limit = limitFor(tier, "coachMessages");
    const periodStart =
      limit?.period === "week"
        ? weekStart(store.today, timezoneOf(userId))
        : `${localDay(store.today, timezoneOf(userId)).slice(0, 7)}-01`;
    let row = store.aiUsage.find((u) => u.userId === userId && u.periodStart === periodStart);
    if (!row) {
      row = { userId, periodStart, messagesUsed: 0, tokensIn: 0, tokensOut: 0 };
      store.aiUsage.push(row);
    }
    return { row, limit, periodStart };
  }

  return {
    threads(userId, kind) {
      return Promise.resolve(
        store.coachThreads
          .filter((t) => t.userId === userId && (!kind || t.kind === kind))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
    },
    messages(userId, threadId) {
      owned(
        store.coachThreads.find((t) => t.id === threadId),
        userId,
        "conversation",
      );
      return Promise.resolve(
        store.coachMessages
          .filter((m) => m.threadId === threadId)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      );
    },
    createThread(userId, kind, title) {
      const thread = {
        id: newId(store, "thread"),
        userId,
        kind: parse(threadKindSchema, kind),
        title: parse(titleSchema, title),
        scenarioSlug: null,
        updatedAt: now(store),
      };
      store.coachThreads.push(thread);
      return Promise.resolve(thread);
    },
    async *streamReply(userId, threadId, text): AsyncGenerator<CoachStreamEvent> {
      const input = parse(SendCoachMessageInput, { threadId, kind: "coach", text });
      const thread = owned(
        store.coachThreads.find((t) => t.id === input.threadId),
        userId,
        "conversation",
      );
      const { row, limit, periodStart } = usageRow(userId);
      if (limit && row.messagesUsed >= limit.count) {
        const resetsOn =
          limit.period === "week" ? addDays(periodStart, 7) : nextMonthStart(periodStart);
        yield { type: "limit", resetsOn };
        yield { type: "done", messageId: null };
        return;
      }
      const screen = screenForCrisis(input.text);
      store.coachMessages.push({
        id: newId(store, "message"),
        threadId: thread.id,
        userId,
        role: "user",
        content: input.text,
        crisisFlag: screen.crisis,
        createdAt: now(store),
      });
      replace(store.aiUsage, row, { ...row, messagesUsed: row.messagesUsed + 1 });
      if (screen.crisis) {
        // Never coach through a crisis: helplines and the human-written message only.
        yield { type: "crisis", resources: CRISIS_RESOURCES };
        yield { type: "done", messageId: null };
        return;
      }
      const canned = pickReply(input.text);
      for (const word of canned.reply.split(/(?<=\s)/)) {
        await sleep(ctx.tokenDelayMs);
        yield { type: "token", text: word };
      }
      const messageId = newId(store, "message");
      store.coachMessages.push({
        id: messageId,
        threadId: thread.id,
        userId,
        role: "assistant",
        content: canned.reply,
        crisisFlag: false,
        createdAt: now(store),
      });
      replace(store.coachThreads, thread, { ...thread, updatedAt: now(store) });
      yield { type: "next_action", action: canned.nextAction };
      yield { type: "done", messageId };
    },
    usage(userId) {
      return Promise.resolve(usageRow(userId).row);
    },
    memory(userId) {
      return Promise.resolve(
        store.aiMemory
          .filter((m) => m.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    },
    forget(userId, factId) {
      parse(idSchema, factId);
      owned(
        store.aiMemory.find((m) => m.id === factId),
        userId,
        "memory",
      );
      removeWhere(store.aiMemory, (m) => m.id === factId);
      return Promise.resolve();
    },
  };
}

export function reviewRepository({ store }: MockContext): ReviewRepository {
  return {
    weekly(userId) {
      return Promise.resolve(
        store.weeklyReviews
          .filter((r) => r.userId === userId)
          .sort((a, b) => b.weekStart.localeCompare(a.weekStart)),
      );
    },
    accept(userId, id) {
      const row = owned(
        store.weeklyReviews.find((r) => r.id === id),
        userId,
        "review",
      );
      return Promise.resolve(
        replace(store.weeklyReviews, row, { ...row, acceptedAt: row.acceptedAt ?? now(store) }),
      );
    },
    briefing(userId, date) {
      return Promise.resolve(
        store.briefings.find((b) => b.userId === userId && b.date === date) ?? null,
      );
    },
  };
}
