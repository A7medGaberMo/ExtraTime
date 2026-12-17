import { internalMutation, internalQuery } from '../_generated/server';
import { v } from 'convex/values';
import { generateSessionToken } from '../lib/auth';

/**
 * Backfills `randomKey` on any bankQuestions missing it so `by_difficulty_type_random`
 * index cursor sampling works uniformly instead of always scanning insertion order.
 */
export const backfillBankRandomKeys = internalMutation({
  args: { batchSize: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.batchSize ?? 200, 500);
    const docs = await ctx.db
      .query('bankQuestions')
      .withIndex('by_active_random', (q) => q.eq('isActive', true).eq('randomKey', undefined))
      .take(limit);

    let updated = 0;
    for (const doc of docs) {
      await ctx.db.patch(doc._id, { randomKey: Math.random() });
      updated++;
    }

    // Also handle inactive questions missing randomKey if active batch was small
    if (updated < limit) {
      const inactiveDocs = await ctx.db
        .query('bankQuestions')
        .withIndex('by_active_random', (q) => q.eq('isActive', false).eq('randomKey', undefined))
        .take(limit - updated);
      for (const doc of inactiveDocs) {
        await ctx.db.patch(doc._id, { randomKey: Math.random() });
        updated++;
      }
    }

    return { updated, hasMore: updated >= limit };
  },
});

/**
 * Backfills cryptographic `sessionToken` on legacy guestUsers records missing one,
 * ensuring zero tokenless records remain in the database.
 */
export const backfillGuestSessionTokens = internalMutation({
  args: { batchSize: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.batchSize ?? 200, 500);
    const legacyGuests = await ctx.db
      .query('guestUsers')
      .withIndex('by_sessionToken', (q) => q.eq('sessionToken', undefined))
      .take(limit);

    let updated = 0;
    for (const guest of legacyGuests) {
      await ctx.db.patch(guest._id, { sessionToken: generateSessionToken() });
      updated++;
    }

    return { updated, hasMore: legacyGuests.length >= limit };
  },
});

/**
 * Backfills top-level `player1Id` / `player2Id` from `participants[]` on legacy
 * rankGames / bankGames documents created before those fields were introduced.
 */
export const backfillGamePlayerIds = internalMutation({
  args: { batchSize: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.batchSize ?? 200, 500);
    let updatedRank = 0;
    let updatedBank = 0;

    const legacyRank = await ctx.db
      .query('rankGames')
      .withIndex('by_player1', (q) => q.eq('player1Id', undefined as never))
      .take(limit);

    for (const game of legacyRank) {
      const p1 = game.participants[0]?.guestId;
      const p2 = game.participants[1]?.guestId;
      if (p1) {
        await ctx.db.patch(game._id, {
          player1Id: p1,
          ...(p2 && !game.player2Id ? { player2Id: p2 } : {}),
        });
        updatedRank++;
      }
    }

    const legacyBank = await ctx.db
      .query('bankGames')
      .withIndex('by_player1', (q) => q.eq('player1Id', undefined as never))
      .take(limit);

    for (const game of legacyBank) {
      const p1 = game.participants[0]?.guestId;
      const p2 = game.participants[1]?.guestId;
      if (p1) {
        await ctx.db.patch(game._id, {
          player1Id: p1,
          ...(p2 && !game.player2Id ? { player2Id: p2 } : {}),
        });
        updatedBank++;
      }
    }

    return {
      updatedRank,
      updatedBank,
      hasMore: legacyRank.length >= limit || legacyBank.length >= limit,
    };
  },
});

/**
 * Strips legacy `userId` fields from rankGames.participants[] and inspects
 * top-level keys across all tables for any remaining historical schema drift.
 */
export const cleanLegacyDrift = internalMutation({
  args: {},
  handler: async (ctx) => {
    const tables = [
      'rooms',
      'auctions',
      'matches',
      'guestUsers',
      'guestStats',
      'rankGames',
      'bankGames',
      'guestQuestionHistory',
    ] as const;

    const distinctKeys: Record<string, string[]> = {};
    for (const table of tables) {
      const docs = await ctx.db.query(table).take(500);
      const keys = new Set<string>();
      for (const doc of docs) {
        for (const k of Object.keys(doc)) keys.add(k);
      }
      distinctKeys[table] = Array.from(keys).sort();
    }

    // Strip known legacy prototype fields from rankGames (e.g. leagueId, participants[].userId)
    const rankGames = await ctx.db.query('rankGames').take(500);
    let cleanedRank = 0;
    for (const game of rankGames) {
      const raw = game as Record<string, unknown>;
      const hasLegacyUserId = game.participants.some(
        (p) => 'userId' in (p as Record<string, unknown>),
      );
      const hasLegacyLeagueId = 'leagueId' in raw;
      if (hasLegacyUserId || hasLegacyLeagueId) {
        const cleanParticipants = game.participants.map((p) => {
          const copy = { ...(p as Record<string, unknown>) };
          delete copy.userId;
          return copy as (typeof game.participants)[number];
        });
        await ctx.db.patch(game._id, {
          participants: cleanParticipants,
          ...(hasLegacyLeagueId ? { leagueId: undefined } : {}),
        } as Record<string, unknown>);
        cleanedRank++;
      }
    }

    // Strip legacy prototype fields from rooms (guestUserId, hostUserId, leagueId)
    const rooms = await ctx.db.query('rooms').take(500);
    let cleanedRooms = 0;
    for (const room of rooms) {
      const raw = room as Record<string, unknown>;
      if ('guestUserId' in raw || 'hostUserId' in raw || 'leagueId' in raw) {
        await ctx.db.patch(room._id, {
          ...('guestUserId' in raw ? { guestUserId: undefined } : {}),
          ...('hostUserId' in raw ? { hostUserId: undefined } : {}),
          ...('leagueId' in raw ? { leagueId: undefined } : {}),
        } as Record<string, unknown>);
        cleanedRooms++;
      }
    }

    return { cleanedRank, cleanedRooms, distinctKeys };
  },
});

/**
 * Read-only bounded audit helper to check for missing randomKeys or legacy guest records
 * before/after enabling `schemaValidation: true`.
 */
export const auditSchemaCompatibility = internalQuery({
  args: {},
  handler: async (ctx) => {
    const [missingBankRandomKeys, missingGuestTokens, waitingBank, waitingRooms, waitingRank] =
      await Promise.all([
        ctx.db
          .query('bankQuestions')
          .withIndex('by_active_random', (q) => q.eq('isActive', true).eq('randomKey', undefined))
          .take(50),
        ctx.db
          .query('guestUsers')
          .withIndex('by_sessionToken', (q) => q.eq('sessionToken', undefined))
          .take(50),
        ctx.db
          .query('bankGames')
          .withIndex('by_public_waiting', (q) => q.eq('mode', 'duel_public').eq('status', 'waiting'))
          .take(50),
        ctx.db
          .query('rooms')
          .withIndex('by_public_status', (q) => q.eq('isPublic', true).eq('status', 'waiting'))
          .take(50),
        ctx.db
          .query('rankGames')
          .withIndex('by_public_status', (q) =>
            q.eq('isPublic', true).eq('status', 'waiting').eq('mode', 'duel_public'),
          )
          .take(50),
      ]);

    return {
      missingBankRandomKeysSample: missingBankRandomKeys.length,
      missingGuestTokensSample: missingGuestTokens.length,
      waitingQueueSamples: {
        bank: waitingBank.length,
        snipe: waitingRooms.length,
        rank: waitingRank.length,
      },
    };
  },
});
