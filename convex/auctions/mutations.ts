import { mutation } from '../_generated/server';
import { Id, DataModel, Doc } from '../_generated/dataModel';
import { v, ConvexError } from 'convex/values';
import { GenericMutationCtx } from 'convex/server';
import { isAuctionParticipant, isSealedBidMode } from './sealedView';
import { verifyGuestSession } from '../lib/auth';

// ── Helpers ────────────────────────────────────────────────

async function getAuction(ctx: GenericMutationCtx<DataModel>, roomId: Id<'rooms'>) {
  const auction = await ctx.db
    .query('auctions')
    .withIndex('by_room', (q) => q.eq('roomId', roomId))
    .first();
  if (!auction) throw new ConvexError('Auction not found');
  if (auction.status !== 'active') throw new ConvexError('Auction is not active');
  return auction;
}

/** Legacy turn-based bidding is incompatible with sealed Hidden Bid rooms. */
function assertLegacyTurnBiddingAllowed(auction: Doc<'auctions'>): void {
  if (isSealedBidMode(auction)) {
    throw new ConvexError(
      'This room uses sealed Hidden Bid. Use submitSealedBid / resolveSealedRound instead.',
    );
  }
}

function validateTurnExpiry(expiresAt: number): void {
  // Allow 2s grace period for network latency
  const now = Date.now();
  if (now > expiresAt + 2000) {
    throw new ConvexError('Turn has already expired');
  }
}

async function resolveRound(
  ctx: GenericMutationCtx<DataModel>,
  roomId: Id<'rooms'>,
  auction: Doc<'auctions'>,
  winnerId: Id<'guestUsers'> | undefined,
  price: number,
) {
  if (!auction.guest) throw new ConvexError('Waiting for opponent');

  const round = auction.rounds[auction.currentRound - 1];
  const host = { ...auction.host, squad: [...auction.host.squad] };
  const guest = { ...auction.guest, squad: [...auction.guest.squad] };

  // Calculate deterministic starter for the NEXT round
  // Odd rounds (1, 3, 5...): Host starts first.
  // Even rounds (2, 4, 6...): Guest starts first.
  const nextRoundNum = auction.currentRound + 1;
  const nextStarterId = nextRoundNum % 2 !== 0 ? auction.host.userId : auction.guest.userId;

  if (!winnerId) {
    // TIE-BREAK: Both passed with no bid
    // Turn starter gets main player for 0, non-starter gets hidden sub player for 0
    const hostGetsMain = auction.currentRound % 2 !== 0;
    host.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: hostGetsMain ? round.mainPlayerId : round.subPlayerId,
      isSub: !hostGetsMain,
      cost: 0,
    });
    guest.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: hostGetsMain ? round.subPlayerId : round.mainPlayerId,
      isSub: hostGetsMain,
      cost: 0,
    });
  } else if (winnerId === host.userId) {
    host.budget -= price;
    host.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: round.mainPlayerId,
      isSub: false,
      cost: price,
    });
    guest.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: round.subPlayerId,
      isSub: true,
      cost: 0,
    });
  } else {
    guest.budget -= price;
    guest.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: round.mainPlayerId,
      isSub: false,
      cost: price,
    });
    host.squad.push({
      roundNumber: auction.currentRound,
      position: round.position,
      playerId: round.subPlayerId,
      isSub: true,
      cost: 0,
    });
  }

  const completed = auction.currentRound >= auction.rounds.length;
  await ctx.db.patch(auction._id, {
    status: completed ? 'completed' : 'active',
    currentRound: completed ? auction.currentRound : auction.currentRound + 1,
    host,
    guest,
    currentBidding: {
      highestBid: 0,
      highestBidderId: undefined,
      activeTurnUserId: completed ? undefined : nextStarterId,
      turnExpiresAt: Date.now() + 30000,
      firstPassUserId: undefined,
    },
  });
  if (completed) await ctx.db.patch(roomId, { status: 'completed' });
}

// ── Mutations ──────────────────────────────────────────────

export const placeBid = mutation({
  args: {
    roomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);
    const auction = await getAuction(ctx, args.roomId);
    assertLegacyTurnBiddingAllowed(auction);

    // Validate it's this player's turn
    if (auction.currentBidding.activeTurnUserId !== args.userId) {
      throw new ConvexError('It is not your turn');
    }


    // Server-side turn expiry check
    validateTurnExpiry(auction.currentBidding.turnExpiresAt);

    // Validate bid amount
    if (!Number.isInteger(args.amount) || args.amount <= 0) {
      throw new ConvexError('Bid must be a positive whole number');
    }

    const me = auction.host.userId === args.userId ? auction.host : auction.guest;
    if (!me) throw new ConvexError('Player is not in this auction');
    if (args.amount > me.budget) throw new ConvexError(`Insufficient budget. You have $${me.budget}M`);

    const minimum =
      auction.currentBidding.highestBid > 0 ? auction.currentBidding.highestBid + 1 : 1;
    if (args.amount < minimum) throw new ConvexError(`Minimum bid is $${minimum}M`);

    const opponent = auction.host.userId === args.userId ? auction.guest : auction.host;
    if (!opponent) throw new ConvexError('Waiting for opponent');

    // AUTO-TAKE FEATURE: If bid is strictly greater than opponent's budget, opponent can NEVER outbid!
    if (args.amount > opponent.budget) {
      await resolveRound(ctx, args.roomId, auction, args.userId, args.amount);
      return { resolved: true, winnerId: args.userId, price: args.amount, autoTake: true };
    }

    await ctx.db.patch(auction._id, {
      currentBidding: {
        highestBid: args.amount,
        highestBidderId: args.userId,
        activeTurnUserId: opponent.userId,
        turnExpiresAt: Date.now() + 30000,
        firstPassUserId: undefined,
      },
    });
    return { resolved: false };
  },
});

export const pass = mutation({
  args: {
    roomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.userId, args.sessionToken);
    const auction = await getAuction(ctx, args.roomId);
    assertLegacyTurnBiddingAllowed(auction);
    if (!auction.guest) throw new ConvexError('Waiting for opponent');
    if (auction.currentBidding.activeTurnUserId !== args.userId) {
      throw new ConvexError('It is not your turn');
    }

    const opponent = auction.host.userId === args.userId ? auction.guest : auction.host;

    if (auction.currentBidding.highestBid === 0) {
      // It's a 0-bid situation
      if (
        auction.currentBidding.firstPassUserId &&
        auction.currentBidding.firstPassUserId !== args.userId
      ) {
        // This is the second pass in a row! Both players passed with no bid.
        await resolveRound(ctx, args.roomId, auction, undefined, 0);
        return { resolved: true };
      } else {
        // This is the first pass! Just flip the turn.
        await ctx.db.patch(auction._id, {
          currentBidding: {
            ...auction.currentBidding,
            activeTurnUserId: opponent.userId,
            firstPassUserId: args.userId,
            turnExpiresAt: Date.now() + 30000, // Reset timer for opponent
          },
        });
        return { resolved: false };
      }
    } else {
      // Someone has already bid, and now the active player passes. Round resolves.
      await resolveRound(
        ctx,
        args.roomId,
        auction,
        auction.currentBidding.highestBidderId,
        auction.currentBidding.highestBid,
      );
      return { resolved: true };
    }
  },
});

async function executePerk(
  ctx: GenericMutationCtx<DataModel>,
  roomId: Id<'rooms'>,
  userId: Id<'guestUsers'>,
  sessionToken?: string,
) {
  await verifyGuestSession(ctx, userId, sessionToken);
  const auction = await getAuction(ctx, roomId);

  if (!isAuctionParticipant(auction, userId)) {
    throw new ConvexError('Forbidden: Player is not a participant in this auction');
  }

  const isHost = auction.host.userId === userId;
  const me = isHost ? auction.host : auction.guest;
  if (!me) throw new ConvexError('Player is not in this auction');

  // ── Once-per-game guard ──
  if (me.perkUsed) {
    throw new ConvexError('You have already used your perk this game');
  }

  const opponent = isHost ? auction.guest : auction.host;
  if (!opponent) throw new ConvexError('Waiting for opponent');

  // Mark perk as used & add +10s to the active clock (sealed deadline and/or turn timer).
  const updatedMe = { ...me, perkUsed: true, perkUsedRound: auction.currentRound };
  const now = Date.now();
  const boostedExpiresAt = Math.max(now, auction.currentBidding.turnExpiresAt || now) + 10000;
  const boostedDeadline =
    auction.bidDeadline != null ? Math.max(now, auction.bidDeadline) + 10000 : undefined;

  const clockPatch = {
    currentBidding: {
      ...auction.currentBidding,
      turnExpiresAt: boostedExpiresAt,
    },
    ...(boostedDeadline != null ? { bidDeadline: boostedDeadline } : {}),
  };

  if (isHost) {
    await ctx.db.patch(auction._id, {
      host: updatedMe,
      ...clockPatch,
    });
  } else {
    await ctx.db.patch(auction._id, {
      guest: updatedMe,
      ...clockPatch,
    });
  }

  // Return perk effect data based on perk type
  const round = auction.rounds[auction.currentRound - 1];
  const nextRound = auction.rounds[auction.currentRound] ?? null;

  if (me.perk === 'SCOUT') {
    // SCOUT: Scouts ahead — reveals opponent's budget + next round's main player
    const nextMain = nextRound ? await ctx.db.get(nextRound.mainPlayerId) : null;
    return {
      perk: 'SCOUT' as const,
      opponentBudget: opponent.budget,
      nextPosition: nextRound?.position ?? null,
      nextMainName: nextMain?.name ?? null,
    };
  }

  if (me.perk === 'SPY') {
    // SPY: Spies on hidden info — reveals the backup sub player for this round
    const subPlayer = await ctx.db.get(round.subPlayerId);
    const subClub = subPlayer ? await ctx.db.get(subPlayer.clubId) : null;
    const subNation = subPlayer ? await ctx.db.get(subPlayer.nationId) : null;
    return {
      perk: 'SPY' as const,
      revealedSub: subPlayer
        ? {
            name: subPlayer.name,
            position: subPlayer.position,
            tier: subPlayer.tier,
            club: subClub?.name ?? 'Unknown',
            nation: subNation?.name ?? 'Unknown',
            kitNumber: subPlayer.kitNumber,
          }
        : null,
    };
  }

  if (me.perk === 'FREEZE') {
    // FREEZE: Caps opponent's max bid in this round to $15M
    const frozenEffect = {
      targetUserId: opponent.userId,
      roundNumber: auction.currentRound,
      maxBid: 15,
    };

    // If opponent has already submitted a sealed bid higher than 15, clamp it
    const sealedBids = { ...(auction.sealedBids ?? {}) };
    const oppKey = isHost ? 'guest' : 'host';
    const oppBid = sealedBids[oppKey];
    if (oppBid && oppBid.amount > 15) {
      sealedBids[oppKey] = {
        amount: 15,
        submittedAt: oppBid.submittedAt,
      };
    }

    await ctx.db.patch(auction._id, {
      frozenEffect,
      sealedBids,
    });

    return {
      perk: 'FREEZE' as const,
      targetUserId: opponent.userId,
      maxBid: 15,
    };
  }

  if (me.perk === 'SHIELD') {
    return {
      perk: me.perk,
      active: true,
    };
  }

  throw new ConvexError('Unknown perk type');
}

export const usePerk = mutation({
  args: {
    roomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return executePerk(ctx, args.roomId, args.userId, args.sessionToken);
  },
});

export const activatePerk = mutation({
  args: {
    roomId: v.id('rooms'),
    userId: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return executePerk(ctx, args.roomId, args.userId, args.sessionToken);
  },
});

