import { query } from '../_generated/server';
import { v } from 'convex/values';
import { Id } from '../_generated/dataModel';
import { verifyGuestSessionQuery } from '../lib/auth';
import { PUBLIC_QUEUE_SUMMARY_CAP, PUBLIC_QUEUE_TTL_MS } from '../lib/queue';

/**
 * Returns full reactive game state for Bank It — including the sanitized
 * `currentQuestion` (without `correctId`) so clients only need ONE WebSocket
 * subscription per active game instead of two.
 *
 * Strictly enforces participant auth during active/waiting states and
 * isolates sudden-death golden questions to the verified active player.
 */
export const getGame = query({
  args: {
    gameId: v.union(v.id('bankGames'), v.string()),
    guestId: v.optional(v.union(v.id('guestUsers'), v.string())),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedGameId = ctx.db.normalizeId('bankGames', String(args.gameId));
    if (!normalizedGameId) return null;

    const game = await ctx.db.get(normalizedGameId);
    if (!game) return null;

    const verifiedGuest = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    const verifiedParticipant =
      verifiedGuest !== null && game.participants.some((p) => p.guestId === verifiedGuest._id);

    // Strictly lock active/waiting games to verified participants; completed games allow sanitized read-only view
    if (!verifiedParticipant && game.status !== 'completed') {
      return null;
    }

    // Fetch sanitized active question inside the same query (cuts active subscriptions & bankGames reads in half)
    let currentQuestion: {
      _id: Id<'bankQuestions'>;
      question: { en: string; ar: string };
      options: { id: string; text: { en: string; ar: string } }[];
      type: 'mcq' | 'tf';
      category?: string;
      difficulty: 'easy' | 'medium' | 'hard';
    } | null = null;

    let targetQuestionId: Id<'bankQuestions'> | undefined;
    if (verifiedParticipant && game.status === 'sudden_death' && game.suddenDeathState) {
      const activeGuestId = game.participants[game.activeTurnPlayerIndex]?.guestId;
      // Strictly isolate sudden-death golden question to the verified active player
      if (verifiedGuest!._id === activeGuestId) {
        const sd = game.suddenDeathState;
        const isPlayer0 = game.activeTurnPlayerIndex === 0;
        targetQuestionId = isPlayer0 ? sd.questionIds[0] : (sd.questionIds[1] ?? sd.questionIds[0]);
      }
    } else if (verifiedParticipant && game.status === 'in_progress') {
      targetQuestionId = game.turnQuestionIds[game.currentQuestionIndex];
    }

    if (targetQuestionId) {
      const rawQuestion = await ctx.db.get(targetQuestionId);
      if (rawQuestion) {
        currentQuestion = {
          _id: rawQuestion._id,
          question: rawQuestion.question,
          options: rawQuestion.options,
          type: rawQuestion.type,
          category: rawQuestion.category,
          difficulty: rawQuestion.difficulty,
        };
      }
    }

    // Sanitize game document for the client
    const sanitizedParticipants = game.participants.map((p) => ({
      guestId: p.guestId,
      name: p.name,
      avatarSeed: p.avatarSeed,
      totalBankedScore: p.totalBankedScore,
      roundScores: p.roundScores,
      totalCorrectAnswers: p.totalCorrectAnswers,
      totalQuestionsAnswered: p.totalQuestionsAnswered,
      totalTimeUsedMs: p.totalTimeUsedMs,
      highestStreak: p.highestStreak,
      lastPingAt: p.lastPingAt,
    }));

    return {
      _id: game._id,
      code: game.code,
      mode: game.mode,
      status: game.status,
      roundCount: game.roundCount,
      currentRound: game.currentRound,
      activeTurnPlayerIndex: game.activeTurnPlayerIndex,
      runStartedAt: game.runStartedAt,
      runDeadline: game.runDeadline,
      suddenDeathDeadline: game.suddenDeathDeadline,
      currentQuestionIndex: game.currentQuestionIndex,
      currentStreak: game.currentStreak,
      unbankedPoints: game.unbankedPoints,
      lastAction: game.lastAction,
      participants: sanitizedParticipants,
      suddenDeathState: game.suddenDeathState
        ? {
            pairIndex: game.suddenDeathState.pairIndex,
            player1Correct: game.suddenDeathState.player1Correct,
            player2Correct: game.suddenDeathState.player2Correct,
          }
        : undefined,
      currentQuestion,
      winnerId: game.winnerId,
      isDraw: game.isDraw,
      abandonedBy: game.abandonedBy,
      createdAt: game.createdAt,
      completedAt: game.completedAt,
      rematchGameId: game.rematchGameId,
    };
  },
});

/**
 * Strips correctId from bank question for client security.
 * Enforces verified participant session and strict sudden-death turn isolation.
 */
export const getCurrentQuestion = query({
  args: {
    gameId: v.union(v.id('bankGames'), v.string()),
    guestId: v.optional(v.union(v.id('guestUsers'), v.string())),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedGameId = ctx.db.normalizeId('bankGames', String(args.gameId));
    if (!normalizedGameId) return null;

    const verifiedGuest = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    if (!verifiedGuest) return null;

    const game = await ctx.db.get(normalizedGameId);
    if (!game) return null;
    if (!game.participants.some((p) => p.guestId === verifiedGuest._id)) {
      return null;
    }

    let targetQuestionId: Id<'bankQuestions'> | undefined;

    if (game.status === 'sudden_death' && game.suddenDeathState) {
      const activeGuestId = game.participants[game.activeTurnPlayerIndex]?.guestId;
      if (verifiedGuest._id !== activeGuestId) {
        return null;
      }

      const sd = game.suddenDeathState;
      const isPlayer0 = game.activeTurnPlayerIndex === 0;
      targetQuestionId = isPlayer0 ? sd.questionIds[0] : (sd.questionIds[1] ?? sd.questionIds[0]);
    } else if (game.status === 'in_progress') {
      targetQuestionId = game.turnQuestionIds[game.currentQuestionIndex];
    }

    if (!targetQuestionId) return null;

    const rawQuestion = await ctx.db.get(targetQuestionId);
    if (!rawQuestion) return null;

    return {
      _id: rawQuestion._id,
      question: rawQuestion.question,
      options: rawQuestion.options,
      type: rawQuestion.type,
      category: rawQuestion.category,
      difficulty: rawQuestion.difficulty,
    };
  },
});

/**
 * Returns bounded active waiting public duel count (indexed by freshness).
 */
export const getPublicQueueSummary = query({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - PUBLIC_QUEUE_TTL_MS;
    const waiting = await ctx.db
      .query('bankGames')
      .withIndex('by_public_waiting_created', (q) =>
        q.eq('mode', 'duel_public').eq('status', 'waiting').gt('createdAt', cutoff),
      )
      .order('desc')
      .take(PUBLIC_QUEUE_SUMMARY_CAP);

    return {
      waitingCount: waiting.length,
    };
  },
});

/**
 * Returns personal best stats for a guest player in solo runs.
 */
export const getPersonalBest = query({
  args: { guestId: v.id('guestUsers') },
  handler: async (ctx, args) => {
    const stats = await ctx.db
      .query('guestStats')
      .withIndex('by_guest', (q) => q.eq('guestId', args.guestId))
      .first();

    return {
      personalBestScore: stats?.personalBestScore ?? 0,
      highestStreak: stats?.highestStreak ?? 0,
      totalSoloGames: stats?.totalSoloGames ?? 0,
      totalCorrect: stats?.totalCorrect ?? 0,
    };
  },
});

/**
 * Returns a Bank game by its 6-character room code for lobby lookups.
 */
export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const cleanCode = args.code.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6);
    const rawCode = args.code.trim().toUpperCase();

    let game = await ctx.db
      .query('bankGames')
      .withIndex('by_code', (q) => q.eq('code', cleanCode))
      .first();

    if (!game && rawCode !== cleanCode) {
      game = await ctx.db
        .query('bankGames')
        .withIndex('by_code', (q) => q.eq('code', rawCode))
        .first();
    }

    if (!game) return null;

    return {
      _id: game._id,
      code: game.code,
      status: game.status,
      mode: game.mode,
      hostName: game.participants[0]?.name ?? 'Host',
      participantsCount: game.participants.length,
      isFull: game.participants.length >= 2,
    };
  },
});

export const getRematchState = query({
  args: {
    gameId: v.union(v.id('bankGames'), v.string()),
    guestId: v.union(v.id('guestUsers'), v.string()),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedGameId = ctx.db.normalizeId('bankGames', String(args.gameId));
    if (!normalizedGameId) return { status: 'none' as const };

    const verified = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    if (!verified) return { status: 'none' as const };

    const game = await ctx.db.get(normalizedGameId);
    if (!game) return { status: 'none' as const };
    if (!game.participants.some((p) => p.guestId === verified._id)) {
      return { status: 'none' as const };
    }

    const rematchGameId = game.rematchGameId;
    if (!rematchGameId) return { status: 'none' as const };

    const rematchGame = await ctx.db.get(rematchGameId as Id<'bankGames'>);
    if (!rematchGame) return { status: 'none' as const };

    const inviterId = game.rematchInviterId;
    const iAmInviter = inviterId === verified._id;

    let inviterName = 'Opponent';
    if (inviterId) {
      const inviterUser = await ctx.db.get(inviterId);
      if (inviterUser?.nickname) inviterName = inviterUser.nickname;
    }

    if (rematchGame.status === 'in_progress' || rematchGame.status === 'sudden_death') {
      return {
        status: 'accepted' as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchGame.status === 'abandoned') {
      return {
        status: 'declined' as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchGame.status === 'waiting') {
      return {
        status: 'pending' as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    return { status: 'none' as const };
  },
});
