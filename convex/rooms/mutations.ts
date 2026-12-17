import { mutation, internalMutation } from '../_generated/server';
import { internal } from '../_generated/api';
import { Id, DataModel, Doc } from '../_generated/dataModel';
import { v, ConvexError } from 'convex/values';
import { GenericMutationCtx } from 'convex/server';
import { generateDraftRounds } from '../auctions/draftEngine';
import { getRandomFormation, MatchSize } from '../auctions/formations';
import { POOL_MODES, type PoolMode } from '../lib/constants';
import { verifyGuestSession } from '../lib/auth';
import {
  CRON_CLEANUP_BATCH_CAP,
  PUBLIC_MATCHMAKER_SCAN_CAP,
  PUBLIC_QUEUE_TTL_MS,
} from '../lib/queue';

// ── Helpers ────────────────────────────────────────────────

function normalizePoolMode(raw?: string): PoolMode {
  if (raw && (POOL_MODES as readonly string[]).includes(raw)) {
    return raw as PoolMode;
  }
  return 'GLOBAL';
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

async function generateUniqueRoomCode(ctx: GenericMutationCtx<DataModel>): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateRoomCode();
    const existing = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .first();
    if (!existing) return code;
  }
  throw new ConvexError('Could not generate a unique room code');
}

function randomPerk(): 'SCOUT' | 'SPY' | 'FREEZE' {
  const perks = ['SCOUT', 'SPY', 'FREEZE'] as const;
  return perks[Math.floor(Math.random() * perks.length)];
}

/** Deterministic room seed — drives tie lotteries + the match simulation. */
function generateRoomSeed(): string {
  const rand =
    Math.random().toString(36).slice(2) +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);
  return rand.slice(0, 16);
}

interface CreateRoomArgs {
  hostId: Id<'guestUsers'>;
  matchSize: MatchSize;
  startingBudget: number;
  isPublic: boolean;
  poolMode: PoolMode;
  /** Defer heavy player-pool sampling until a rival actually joins (saves 189–500 reads on unmatched public waits). */
  deferRoundGeneration?: boolean;
}

async function createWaitingRoom(ctx: GenericMutationCtx<DataModel>, args: CreateRoomArgs) {
  const seed = generateRoomSeed();
  const formation = getRandomFormation(args.matchSize);
  const rounds = args.deferRoundGeneration
    ? []
    : await generateDraftRounds(ctx, formation, args.matchSize, args.poolMode, seed);
  const hostPerk = randomPerk();
  const code = await generateUniqueRoomCode(ctx);
  const now = Date.now();

  const roomId = await ctx.db.insert('rooms', {
    code,
    hostId: args.hostId,
    gameType: 'HIDDEN_BID',
    status: 'waiting',
    isPublic: args.isPublic,
    settings: {
      formation,
      matchSize: args.matchSize,
      startingBudget: args.startingBudget,
      poolMode: args.poolMode,
    },
    createdAt: now,
  });

  await ctx.db.insert('auctions', {
    roomId,
    formation,
    matchSize: args.matchSize,
    startingBudget: args.startingBudget,
    poolMode: args.poolMode,
    rounds,
    currentRound: 1,
    status: 'pending',
    seed,
    sealedBids: {},
    bidDeadline: now + 30000,
    roundHistory: [],
    currentBidding: {
      highestBid: 0,
      highestBidderId: undefined,
      activeTurnUserId: args.hostId,
      turnExpiresAt: now + 30000,
      firstPassUserId: undefined,
    },
    host: {
      userId: args.hostId,
      budget: args.startingBudget,
      perk: hostPerk,
      perkUsed: false,
      passesUsed: 0,
      squad: [],
    },
    createdAt: now,
  });

  return { roomId, code, matched: false };
}

// ── Join Logic (shared between join + findOrCreate) ────────

async function joinAuction(
  ctx: GenericMutationCtx<DataModel>,
  roomId: Id<'rooms'>,
  guestId: Id<'guestUsers'>,
  auction: Doc<'auctions'>,
) {
  const room = await ctx.db.get(roomId);
  if (!room || room.guestId || room.status !== 'waiting') {
    throw new ConvexError('Room is no longer available');
  }

  // Generate rounds lazily if deferred during public waiting room creation
  const rounds =
    auction.rounds.length > 0
      ? auction.rounds
      : await generateDraftRounds(
          ctx,
          auction.formation,
          auction.matchSize as MatchSize,
          normalizePoolMode(auction.poolMode),
          auction.seed ?? String(roomId),
        );

  const guestPerk = randomPerk();
  const activeTurnUserId = auction.host.userId;
  const now = Date.now();

  await ctx.db.patch(roomId, {
    guestId: guestId,
    status: 'in_progress',
  });

  const scheduledJobId = await ctx.scheduler.runAt(
    now + 30500,
    internal.auctions.sealed.authoritativeExpireRound,
    { roomId, expectedRound: 1 },
  );

  await ctx.db.patch(auction._id, {
    status: 'active',
    rounds,
    // NOTE: host perk is NOT overwritten — kept as-is from creation
    guest: {
      userId: guestId,
      budget: auction.startingBudget,
      perk: guestPerk,
      perkUsed: false,
      passesUsed: 0,
      squad: [],
    },
    sealedBids: {},
    bidDeadline: now + 30000,
    roundHistory: [],
    scheduledJobId,
    currentBidding: {
      highestBid: 0,
      highestBidderId: undefined,
      activeTurnUserId,
      turnExpiresAt: now + 30000,
      firstPassUserId: undefined,
    },
  });

  return activeTurnUserId;
}

// ── Mutations ──────────────────────────────────────────────

export const create = mutation({
  args: {
    hostId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
    matchSize: v.optional(v.union(v.literal(5), v.literal(11))),
    startingBudget: v.optional(v.number()),
    isPublic: v.optional(v.boolean()),
    poolMode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.hostId, args.sessionToken);
    const matchSize: MatchSize = args.matchSize ?? 11;
    const startingBudget = Math.max(20, Math.min(args.startingBudget ?? 100, 500));
    const poolMode = normalizePoolMode(args.poolMode);
    return await createWaitingRoom(ctx, {
      hostId: args.hostId,
      matchSize,
      startingBudget,
      isPublic: args.isPublic ?? false,
      poolMode,
      deferRoundGeneration: true,
    });
  },
});

export const join = mutation({
  args: {
    roomId: v.id('rooms'),
    guestId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new ConvexError('Room not found');

    const auction = await ctx.db
      .query('auctions')
      .withIndex('by_room', (q) => q.eq('roomId', args.roomId))
      .first();

    // Allow seamless rejoin for existing host or guest
    if (room.hostId === args.guestId || room.guestId === args.guestId) {
      return {
        roomId: args.roomId,
        activeTurnUserId: auction?.currentBidding.activeTurnUserId ?? room.hostId,
      };
    }

    if (room.guestId) throw new ConvexError('Room is full');
    if (room.status !== 'waiting') throw new ConvexError('Room is not open');
    if (!auction) throw new ConvexError('Auction not found for room');

    const activeTurnUserId = await joinAuction(ctx, args.roomId, args.guestId, auction);
    return { roomId: args.roomId, activeTurnUserId };
  },
});

export const findOrCreatePublicMatch = mutation({
  args: {
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
    matchSize: v.optional(v.union(v.literal(5), v.literal(11))),
    poolMode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);
    const matchSize: MatchSize = args.matchSize ?? 11;
    const poolMode = normalizePoolMode(args.poolMode);
    const now = Date.now();
    const cutoff = now - PUBLIC_QUEUE_TTL_MS;

    // 1. Check if caller already has a fresh waiting room (deduplicate concurrent clicks)
    const ownWaiting = await ctx.db
      .query('rooms')
      .withIndex('by_host_status', (q) => q.eq('hostId', args.userId).eq('status', 'waiting'))
      .order('desc')
      .first();

    if (
      ownWaiting &&
      ownWaiting.isPublic &&
      ownWaiting.createdAt > cutoff &&
      ownWaiting.settings?.matchSize === matchSize &&
      (ownWaiting.settings?.poolMode ?? 'GLOBAL') === poolMode
    ) {
      return { roomId: ownWaiting._id, code: ownWaiting.code, matched: false };
    }

    // 2. Scan only fresh waiting public rooms (indexed by createdAt descending)
    const freshRooms = await ctx.db
      .query('rooms')
      .withIndex('by_public_status_created', (q) =>
        q.eq('isPublic', true).eq('status', 'waiting').gt('createdAt', cutoff),
      )
      .order('desc')
      .take(PUBLIC_MATCHMAKER_SCAN_CAP);

    for (const room of freshRooms) {
      const isCompatible =
        room.hostId !== args.userId &&
        room.settings?.matchSize === matchSize &&
        (room.settings?.poolMode ?? 'GLOBAL') === poolMode;

      if (!isCompatible) continue;

      const auction = await ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', room._id))
        .first();

      if (auction) {
        await joinAuction(ctx, room._id, args.userId, auction);
        return { roomId: room._id, code: room.code, matched: true };
      }
    }

    // 3. No compatible room found — create lightweight waiting room (rounds deferred until join)
    return await createWaitingRoom(ctx, {
      hostId: args.userId,
      matchSize,
      startingBudget: 100,
      isPublic: true,
      poolMode,
      deferRoundGeneration: true,
    });
  },
});

export const cancel = mutation({
  args: {
    roomId: v.id('rooms'),
    hostId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.hostId, args.sessionToken);
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new ConvexError('Room not found');
    if (room.hostId !== args.hostId) throw new ConvexError('Only room host can cancel');

    await ctx.db.patch(args.roomId, { status: 'abandoned' });

    const auction = await ctx.db
      .query('auctions')
      .withIndex('by_room', (q) => q.eq('roomId', args.roomId))
      .first();

    if (auction) {
      if (auction.scheduledJobId) {
        try {
          await ctx.scheduler.cancel(auction.scheduledJobId);
        } catch {
          // already executed or canceled
        }
      }
      await ctx.db.patch(auction._id, { status: 'completed', scheduledJobId: undefined });
    }

    return { success: true };
  },
});

export const abandonUserActiveMatch = mutation({
  args: {
    guestId: v.string(),
    sessionToken: v.optional(v.string()),
    matchType: v.union(v.literal('snipe'), v.literal('rank'), v.literal('bank')),
    matchId: v.string(),
  },
  handler: async (ctx, args) => {
    const guestId = ctx.db.normalizeId('guestUsers', args.guestId);
    if (!guestId) return { success: false, reason: 'Invalid guest user ID' };
    await verifyGuestSession(ctx, guestId, args.sessionToken);

    const now = Date.now();

    if (args.matchType === 'snipe') {
      const roomId = ctx.db.normalizeId('rooms', args.matchId);
      if (!roomId) return { success: false, reason: 'Invalid room ID' };
      const room = await ctx.db.get(roomId);
      if (!room) return { success: false, reason: 'Room not found' };

      const isHost = room.hostId === guestId;
      const isGuest = room.guestId === guestId;
      if (!isHost && !isGuest) {
        throw new ConvexError('Not authorized to abandon this match');
      }

      await ctx.db.patch(room._id, { status: 'abandoned' });

      const auction = await ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', room._id))
        .first();

      if (auction) {
        if (auction.scheduledJobId) {
          try {
            await ctx.scheduler.cancel(auction.scheduledJobId);
          } catch {
            // ignore
          }
        }
        await ctx.db.patch(auction._id, { status: 'completed', scheduledJobId: undefined });
      }

      return { success: true };
    }

    if (args.matchType === 'rank') {
      const gameId = ctx.db.normalizeId('rankGames', args.matchId);
      if (!gameId) return { success: false, reason: 'Invalid game ID' };
      const game = await ctx.db.get(gameId);
      if (!game) return { success: false, reason: 'Game not found' };

      const isParticipant = game.participants.some((p) => p.guestId === guestId);
      if (!isParticipant) {
        throw new ConvexError('Not authorized to abandon this game');
      }

      if (game.scheduledJobId) {
        try {
          await ctx.scheduler.cancel(game.scheduledJobId);
        } catch {
          // ignore
        }
      }

      if (game.status === 'waiting' || game.mode === 'solo') {
        await ctx.db.patch(game._id, {
          status: 'abandoned',
          scheduledJobId: undefined,
          completedAt: now,
        });
      } else {
        const remaining = game.participants.find((p) => p.guestId !== guestId);
        await ctx.db.patch(game._id, {
          status: 'abandoned',
          winnerId: remaining?.guestId,
          scheduledJobId: undefined,
          completedAt: now,
        });
      }

      return { success: true };
    }

    if (args.matchType === 'bank') {
      const gameId = ctx.db.normalizeId('bankGames', args.matchId);
      if (!gameId) return { success: false, reason: 'Invalid game ID' };
      const game = await ctx.db.get(gameId);
      if (!game) return { success: false, reason: 'Game not found' };

      const isParticipant = game.participants.some((p) => p.guestId === guestId);
      if (!isParticipant) {
        throw new ConvexError('Not authorized to abandon this game');
      }

      if (game.scheduledJobId) {
        try {
          await ctx.scheduler.cancel(game.scheduledJobId);
        } catch {
          // ignore
        }
      }

      if (game.status === 'waiting' || game.mode === 'solo') {
        await ctx.db.patch(game._id, {
          status: 'abandoned',
          scheduledJobId: undefined,
          completedAt: now,
        });
      } else {
        const remaining = game.participants.find((p) => p.guestId !== guestId);
        await ctx.db.patch(game._id, {
          status: 'abandoned',
          winnerId: remaining?.guestId,
          scheduledJobId: undefined,
          completedAt: now,
        });
      }

      return { success: true };
    }

    return { success: false };
  },
});

// ── Snipe Rematch Invitation System ────────────────────────

export const requestSnipeRematch = mutation({
  args: {
    completedRoomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);

    const room = await ctx.db.get(args.completedRoomId);
    if (!room) throw new ConvexError('Room not found');

    const isHost = room.hostId === args.userId;
    const isGuest = room.guestId === args.userId;
    if (!isHost && !isGuest) throw new ConvexError('Not a participant');

    if (room.status !== 'completed') {
      throw new ConvexError('Can only rematch a completed match');
    }

    const existingRematch = room.rematchRoomId ? await ctx.db.get(room.rematchRoomId) : null;

    if (existingRematch && existingRematch.status === 'waiting') {
      if (existingRematch.hostId === args.userId) {
        return {
          rematchRoomId: existingRematch._id,
          code: existingRematch.code,
          alreadyExists: true,
        };
      }
      const auction = await ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', existingRematch._id))
        .first();
      if (auction) {
        await joinAuction(ctx, existingRematch._id, args.userId, auction);
        return {
          rematchRoomId: existingRematch._id,
          code: existingRematch.code,
          autoAccepted: true,
        };
      }
    }

    const matchSize: MatchSize = (room.settings?.matchSize ?? 11) as MatchSize;
    const poolMode = normalizePoolMode(room.settings?.poolMode);
    const startingBudget = room.settings?.startingBudget ?? 100;

    const result = await createWaitingRoom(ctx, {
      hostId: args.userId,
      matchSize,
      startingBudget,
      isPublic: false,
      poolMode,
      deferRoundGeneration: true,
    });

    await ctx.db.patch(args.completedRoomId, {
      rematchRoomId: result.roomId,
    });

    await ctx.db.patch(result.roomId, {
      rematchFromRoomId: args.completedRoomId,
      rematchInviterId: args.userId,
    });

    return {
      rematchRoomId: result.roomId,
      code: result.code,
      alreadyExists: false,
    };
  },
});

export const acceptRematchInvite = mutation({
  args: {
    rematchRoomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);

    const room = await ctx.db.get(args.rematchRoomId);
    if (!room) throw new ConvexError('Rematch room not found');
    if (room.status !== 'waiting') throw new ConvexError('Rematch is no longer available');
    if (room.hostId === args.userId) throw new ConvexError('Cannot accept your own invite');

    // Enforce participant authorization from the original completed room
    if (!room.rematchFromRoomId) {
      throw new ConvexError('Not a valid rematch room');
    }
    const sourceRoom = await ctx.db.get(room.rematchFromRoomId);
    if (!sourceRoom || (sourceRoom.hostId !== args.userId && sourceRoom.guestId !== args.userId)) {
      throw new ConvexError('Forbidden: Only participants of the original match can accept');
    }

    const auction = await ctx.db
      .query('auctions')
      .withIndex('by_room', (q) => q.eq('roomId', args.rematchRoomId))
      .first();
    if (!auction) throw new ConvexError('Auction not found for rematch room');

    await joinAuction(ctx, args.rematchRoomId, args.userId, auction);

    return { success: true, rematchRoomId: args.rematchRoomId };
  },
});

export const declineRematchInvite = mutation({
  args: {
    rematchRoomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);

    const room = await ctx.db.get(args.rematchRoomId);
    if (!room) throw new ConvexError('Rematch room not found');
    if (room.status !== 'waiting') return { success: true };

    // Only the inviter or the opponent from the original room can decline/cancel
    let authorized = room.hostId === args.userId;
    if (!authorized && room.rematchFromRoomId) {
      const sourceRoom = await ctx.db.get(room.rematchFromRoomId);
      if (sourceRoom && (sourceRoom.hostId === args.userId || sourceRoom.guestId === args.userId)) {
        authorized = true;
      }
    }
    if (!authorized) {
      throw new ConvexError('Forbidden: Not authorized to decline this rematch');
    }

    await ctx.db.patch(args.rematchRoomId, { status: 'abandoned' });

    const auction = await ctx.db
      .query('auctions')
      .withIndex('by_room', (q) => q.eq('roomId', args.rematchRoomId))
      .first();
    if (auction) {
      await ctx.db.patch(auction._id, { status: 'completed' });
    }

    return { success: true };
  },
});

/**
 * Bounded periodic cleanup (scheduled via convex/crons.ts every 5 minutes)
 * sweeping stale waiting public rooms across all active game modes.
 */
export const cleanupStalePublicQueues = internalMutation({
  args: {},
  handler: async (ctx) => {
    const staleThreshold = Date.now() - PUBLIC_QUEUE_TTL_MS;

    // 1. Snipe waiting public rooms (+ close linked pending auctions)
    const staleRooms = await ctx.db
      .query('rooms')
      .withIndex('by_public_status_created', (q) =>
        q.eq('isPublic', true).eq('status', 'waiting').lt('createdAt', staleThreshold),
      )
      .take(CRON_CLEANUP_BATCH_CAP);

    for (const room of staleRooms) {
      await ctx.db.patch(room._id, { status: 'abandoned' });
      const auction = await ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', room._id))
        .first();
      if (auction && auction.status !== 'completed') {
        await ctx.db.patch(auction._id, { status: 'completed' });
      }
    }

    // 2. Rank waiting public games
    const staleRankGames = await ctx.db
      .query('rankGames')
      .withIndex('by_public_status_created', (q) =>
        q
          .eq('isPublic', true)
          .eq('status', 'waiting')
          .eq('mode', 'duel_public')
          .lt('createdAt', staleThreshold),
      )
      .take(CRON_CLEANUP_BATCH_CAP);

    for (const game of staleRankGames) {
      await ctx.db.patch(game._id, { status: 'abandoned', completedAt: Date.now() });
    }

    // 3. Bank waiting public games
    const staleBankGames = await ctx.db
      .query('bankGames')
      .withIndex('by_public_waiting_created', (q) =>
        q.eq('mode', 'duel_public').eq('status', 'waiting').lt('createdAt', staleThreshold),
      )
      .take(CRON_CLEANUP_BATCH_CAP);

    for (const game of staleBankGames) {
      await ctx.db.patch(game._id, { status: 'abandoned', completedAt: Date.now() });
    }

    return {
      cleanedRooms: staleRooms.length,
      cleanedRank: staleRankGames.length,
      cleanedBank: staleBankGames.length,
    };
  },
});
