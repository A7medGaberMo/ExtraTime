import { query } from '../_generated/server';
import { Id } from '../_generated/dataModel';
import { v } from 'convex/values';
import { verifyGuestSessionQuery } from '../lib/auth';
import { PUBLIC_QUEUE_SUMMARY_CAP, PUBLIC_QUEUE_TTL_MS } from '../lib/queue';

type PoolMode = 'GLOBAL' | 'ACTIVE' | 'EPL' | 'EGYPT' | 'ICONS';
type PublicQueueSummary = Record<PoolMode, Record<5 | 11, number>>;

/**
 * Returns minimal lobby metadata for joining a Snipe room by code.
 * Never leaks hostId, guestId, or rematch metadata.
 */
export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase();
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .first();
    if (!room) return null;

    return {
      _id: room._id,
      code: room.code,
      status: room.status,
      isFull: Boolean(room.guestId),
      settings: {
        matchSize: room.settings.matchSize,
        startingBudget: room.settings.startingBudget,
        poolMode: room.settings.poolMode,
      },
    };
  },
});

export const getPublicQueueSummary = query({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - PUBLIC_QUEUE_TTL_MS;
    const freshRooms = await ctx.db
      .query('rooms')
      .withIndex('by_public_status_created', (q) =>
        q.eq('isPublic', true).eq('status', 'waiting').gt('createdAt', cutoff),
      )
      .order('desc')
      .take(PUBLIC_QUEUE_SUMMARY_CAP);

    const queues: PublicQueueSummary = {
      GLOBAL: { 5: 0, 11: 0 },
      ACTIVE: { 5: 0, 11: 0 },
      EPL: { 5: 0, 11: 0 },
      EGYPT: { 5: 0, 11: 0 },
      ICONS: { 5: 0, 11: 0 },
    };

    for (const room of freshRooms) {
      const poolMode = room.settings?.poolMode || 'GLOBAL';
      const matchSize = room.settings?.matchSize;
      if (
        (poolMode === 'GLOBAL' ||
          poolMode === 'ACTIVE' ||
          poolMode === 'EPL' ||
          poolMode === 'EGYPT' ||
          poolMode === 'ICONS') &&
        (matchSize === 5 || matchSize === 11)
      ) {
        queues[poolMode as PoolMode][matchSize as 5 | 11] += 1;
      }
    }

    return {
      totalWaiting: freshRooms.length,
      queues,
    };
  },
});

/**
 * O(1) per-user active match lookup across all 4 game modes.
 * Uses strictly user-scoped compound indexes (by_host_status / by_player1_status / by_player2_status)
 * so mutations by other players NEVER invalidate this subscription.
 */
export const getUserActiveMatch = query({
  args: {
    guestId: v.optional(v.string()),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const verifiedGuest = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    if (!verifiedGuest) return null;
    const guestId = verifiedGuest._id;

    const now = Date.now();
    const maxAgeMs = 45 * 60 * 1000; // 45 minutes limit for active game retention

    // 1. Check Snipe / Auction rooms directly with compound indexes (O(1))
    const candidateRooms = await Promise.all([
      ctx.db
        .query('rooms')
        .withIndex('by_host_status', (q) => q.eq('hostId', guestId).eq('status', 'in_progress'))
        .first(),
      ctx.db
        .query('rooms')
        .withIndex('by_host_status', (q) => q.eq('hostId', guestId).eq('status', 'waiting'))
        .first(),
      ctx.db
        .query('rooms')
        .withIndex('by_host_status', (q) => q.eq('hostId', guestId).eq('status', 'ready'))
        .first(),
      ctx.db
        .query('rooms')
        .withIndex('by_guest_status', (q) => q.eq('guestId', guestId).eq('status', 'in_progress'))
        .first(),
      ctx.db
        .query('rooms')
        .withIndex('by_guest_status', (q) => q.eq('guestId', guestId).eq('status', 'ready'))
        .first(),
    ]);

    const activeRoom = candidateRooms.find((r) => r !== null && r.createdAt > now - maxAgeMs);
    if (activeRoom) {
      const auction = await ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', activeRoom._id))
        .first();

      if (!auction || auction.status !== 'completed') {
        return {
          type: 'snipe' as const,
          id: activeRoom._id,
          code: activeRoom.code,
          status: activeRoom.status,
          matchSize: (activeRoom.settings?.matchSize ?? 11) as 5 | 11,
          poolMode: (activeRoom.settings?.poolMode ?? 'GLOBAL') as PoolMode,
          isHost: activeRoom.hostId === guestId,
          currentRound: auction?.currentRound ?? 1,
          totalRounds: activeRoom.settings?.matchSize ?? 11,
          createdAt: activeRoom.createdAt,
        };
      }
    }

    // 2. Check Rank games via user-scoped compound indexes (zero cross-user invalidation)
    const candidateRankGames = await Promise.all([
      ctx.db
        .query('rankGames')
        .withIndex('by_player1_status', (q) =>
          q.eq('player1Id', guestId).eq('status', 'round_active'),
        )
        .first(),
      ctx.db
        .query('rankGames')
        .withIndex('by_player1_status', (q) =>
          q.eq('player1Id', guestId).eq('status', 'round_reveal'),
        )
        .first(),
      ctx.db
        .query('rankGames')
        .withIndex('by_player1_status', (q) => q.eq('player1Id', guestId).eq('status', 'waiting'))
        .first(),
      ctx.db
        .query('rankGames')
        .withIndex('by_player2_status', (q) =>
          q.eq('player2Id', guestId).eq('status', 'round_active'),
        )
        .first(),
      ctx.db
        .query('rankGames')
        .withIndex('by_player2_status', (q) =>
          q.eq('player2Id', guestId).eq('status', 'round_reveal'),
        )
        .first(),
    ]);

    const activeRank = candidateRankGames.find((g) => g !== null && g.createdAt >= now - maxAgeMs);
    if (activeRank) {
      return {
        type: 'rank' as const,
        id: activeRank._id,
        code: activeRank.code,
        status: activeRank.status,
        mode: activeRank.mode,
        roundCount: activeRank.roundCount,
        currentRound: (activeRank.currentRoundIndex ?? 0) + 1,
        isHost: activeRank.participants[0]?.guestId === guestId,
        createdAt: activeRank.createdAt,
      };
    }

    // 3. Check Bank games via user-scoped compound indexes
    const candidateBankGames = await Promise.all([
      ctx.db
        .query('bankGames')
        .withIndex('by_player1_status', (q) =>
          q.eq('player1Id', guestId).eq('status', 'in_progress'),
        )
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player1_status', (q) =>
          q.eq('player1Id', guestId).eq('status', 'sudden_death'),
        )
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player1_status', (q) =>
          q.eq('player1Id', guestId).eq('status', 'round_break'),
        )
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player1_status', (q) => q.eq('player1Id', guestId).eq('status', 'waiting'))
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player2_status', (q) =>
          q.eq('player2Id', guestId).eq('status', 'in_progress'),
        )
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player2_status', (q) =>
          q.eq('player2Id', guestId).eq('status', 'sudden_death'),
        )
        .first(),
      ctx.db
        .query('bankGames')
        .withIndex('by_player2_status', (q) =>
          q.eq('player2Id', guestId).eq('status', 'round_break'),
        )
        .first(),
    ]);

    const activeBank = candidateBankGames.find((g) => g !== null && g.createdAt >= now - maxAgeMs);
    if (activeBank) {
      return {
        type: 'bank' as const,
        id: activeBank._id,
        code: activeBank.code,
        status: activeBank.status,
        mode: activeBank.mode,
        currentRound: activeBank.currentRound,
        isHost: activeBank.participants[0]?.guestId === guestId,
        createdAt: activeBank.createdAt,
      };
    }

    return null;
  },
});

/**
 * Reactive rematch invite state for the result page.
 * Restricted strictly to verified participants of the completed room.
 */
export const getRematchState = query({
  args: {
    roomId: v.union(v.id('rooms'), v.string()),
    userId: v.union(v.id('guestUsers'), v.string()),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedRoomId = ctx.db.normalizeId('rooms', String(args.roomId));
    if (!normalizedRoomId) return { status: 'none' as const };

    const verified = await verifyGuestSessionQuery(ctx, args.userId, args.sessionToken);
    if (!verified) return { status: 'none' as const };

    const room = await ctx.db.get(normalizedRoomId);
    if (!room) return null;
    if (room.hostId !== verified._id && room.guestId !== verified._id) {
      return { status: 'none' as const };
    }

    const rematchRoomId = room.rematchRoomId;
    if (!rematchRoomId) return { status: 'none' as const };

    const rematchRoom = await ctx.db.get(rematchRoomId as Id<'rooms'>);
    if (!rematchRoom) return { status: 'none' as const };

    const inviterId = rematchRoom.rematchInviterId;
    const iAmInviter = inviterId === verified._id;

    const inviterUser = inviterId ? await ctx.db.get(inviterId) : null;
    const inviterName = inviterUser?.nickname ?? 'Opponent';

    if (rematchRoom.status === 'waiting') {
      return {
        status: 'pending' as const,
        rematchRoomId: rematchRoom._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchRoom.status === 'in_progress' || rematchRoom.status === 'ready') {
      return {
        status: 'accepted' as const,
        rematchRoomId: rematchRoom._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchRoom.status === 'abandoned') {
      return {
        status: 'declined' as const,
        rematchRoomId: rematchRoom._id,
        iAmInviter,
        inviterName,
      };
    }

    return { status: 'none' as const };
  },
});
