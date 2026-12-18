import { query } from '../_generated/server';
import { Id, DataModel } from '../_generated/dataModel';
import { v } from 'convex/values';
import { GenericQueryCtx } from 'convex/server';
import { isAuctionParticipant, toPublicAuction } from './sealedView';
import { verifyGuestSessionQuery } from '../lib/auth';

// ── Hydration Helpers ──────────────────────────────────────

async function hydratePlayer(ctx: GenericQueryCtx<DataModel>, playerId: Id<'players'>) {
  const player = await ctx.db.get(playerId);
  if (!player) return null;
  const [club, nation] = await Promise.all([
    ctx.db.get(player.clubId),
    ctx.db.get(player.nationId),
  ]);
  return {
    ...player,
    id: player._id,
    club: club?.name ?? 'Unknown Club',
    clubLogo: club?.logo ?? '',
    nation: nation?.name ?? 'Unknown Nation',
    nationFlag: nation?.flag ?? '',
  };
}

type SquadSlot = {
  roundNumber?: number;
  playerId: Id<'players'>;
  position: string;
  isSub: boolean;
  cost: number;
};

async function hydrateSquad(ctx: GenericQueryCtx<DataModel>, squad: SquadSlot[] = []) {
  if (!squad.length) return [];

  const playerDocs = await Promise.all(squad.map((s) => ctx.db.get(s.playerId)));
  const clubIds = new Set<Id<'clubs'>>();
  const nationIds = new Set<Id<'nations'>>();

  for (const p of playerDocs) {
    if (p?.clubId) clubIds.add(p.clubId);
    if (p?.nationId) nationIds.add(p.nationId);
  }

  const [clubDocs, nationDocs] = await Promise.all([
    Promise.all([...clubIds].map((id) => ctx.db.get(id))),
    Promise.all([...nationIds].map((id) => ctx.db.get(id))),
  ]);

  const clubMap = new Map(clubDocs.filter(Boolean).map((c) => [String(c!._id), c!]));
  const nationMap = new Map(nationDocs.filter(Boolean).map((n) => [String(n!._id), n!]));

  return squad.map((slot, index) => {
    const player = playerDocs[index];
    if (!player) return { ...slot, player: null };

    const club = clubMap.get(String(player.clubId));
    const nation = nationMap.get(String(player.nationId));

    return {
      ...slot,
      player: {
        ...player,
        id: player._id,
        club: club?.name ?? 'Unknown Club',
        clubLogo: club?.logo ?? '',
        nation: nation?.name ?? 'Unknown Nation',
        nationFlag: nation?.flag ?? '',
      },
    };
  });
}

// ── Queries ────────────────────────────────────────────────

export const getState = query({
  args: {
    roomId: v.union(v.id('rooms'), v.string()),
    userId: v.optional(v.union(v.id('guestUsers'), v.string())),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedRoomId = ctx.db.normalizeId('rooms', String(args.roomId));
    if (!normalizedRoomId) return null;

    const [room, auction] = await Promise.all([
      ctx.db.get(normalizedRoomId),
      ctx.db
        .query('auctions')
        .withIndex('by_room', (q) => q.eq('roomId', normalizedRoomId))
        .first(),
    ]);
    if (!room || !auction) return null;

    const verifiedGuest = await verifyGuestSessionQuery(ctx, args.userId, args.sessionToken);
    const verifiedParticipant =
      verifiedGuest !== null && isAuctionParticipant(auction, verifiedGuest._id);

    // Strictly lock active/waiting games to verified participants.
    // Completed matches allow sanitized read-only result viewing (shareable result links).
    if (!verifiedParticipant && auction.status !== 'completed') {
      return null;
    }

    const isHost = verifiedParticipant ? auction.host.userId === verifiedGuest!._id : true;
    const me = verifiedParticipant ? (isHost ? auction.host : auction.guest) : auction.host;
    const opponent = verifiedParticipant ? (isHost ? auction.guest : auction.host) : auction.guest;

    const currentRound = auction.rounds[auction.currentRound - 1] ?? null;

    // Fetch mainPlayer (only needed while active) & display names in parallel
    const [mainPlayer, hostUser, guestUser] = await Promise.all([
      auction.status === 'active' && currentRound
        ? hydratePlayer(ctx, currentRound.mainPlayerId)
        : null,
      ctx.db.get(auction.host.userId),
      auction.guest?.userId ? ctx.db.get(auction.guest.userId) : null,
    ]);
    const hostName = hostUser?.nickname ?? 'Host';
    const guestName = guestUser?.nickname ?? 'Opponent';

    // ── Perk-revealed data (only for verified participants during active round) ──
    let revealedSubPlayer = null;
    if (
      verifiedParticipant &&
      auction.status === 'active' &&
      me?.perkUsed &&
      me?.perkUsedRound === auction.currentRound &&
      me?.perk === 'SPY' &&
      currentRound
    ) {
      revealedSubPlayer = await hydratePlayer(ctx, currentRound.subPlayerId);
    }

    let revealedNextMainPlayer = null;
    let nextRoundInfo = null;
    const nextRound = auction.rounds[auction.currentRound] ?? null;
    if (
      verifiedParticipant &&
      auction.status === 'active' &&
      me?.perkUsed &&
      me?.perkUsedRound === auction.currentRound &&
      me?.perk === 'SCOUT' &&
      nextRound
    ) {
      revealedNextMainPlayer = await hydratePlayer(ctx, nextRound.mainPlayerId);
      nextRoundInfo = { position: nextRound.position, roundNumber: nextRound.roundNumber };
    }

    // ── Last completed round data for reveal overlay (only needed while active / final reveal) ──
    let lastCompletedRound = null;
    const completedRoundNum =
      auction.status === 'completed' ? auction.rounds.length : auction.currentRound - 1;

    if (completedRoundNum >= 1 && (auction.status === 'active' || auction.status === 'completed')) {
      const lastRound = auction.rounds[completedRoundNum - 1];
      if (lastRound) {
        const [lastMainPlayer, lastSubPlayer] = await Promise.all([
          hydratePlayer(ctx, lastRound.mainPlayerId),
          hydratePlayer(ctx, lastRound.subPlayerId),
        ]);

        const hostPick = auction.host.squad?.find((s) => s.roundNumber === completedRoundNum);
        const guestPick = auction.guest?.squad?.find((s) => s.roundNumber === completedRoundNum);

        const hostWonMain = hostPick && !hostPick.isSub;
        const guestWonMain = guestPick && !guestPick.isSub;
        const winnerUserId = hostWonMain
          ? auction.host.userId
          : guestWonMain
            ? auction.guest?.userId
            : null;
        const winnerIsMe = verifiedParticipant && winnerUserId === verifiedGuest!._id;

        const historyEntry = (auction.roundHistory ?? []).find(
          (h) => h.roundNumber === completedRoundNum,
        );
        const myBid = historyEntry
          ? isHost
            ? historyEntry.hostBid
            : historyEntry.guestBid
          : hostWonMain
            ? (hostPick?.cost ?? 0)
            : (guestPick?.cost ?? 0);
        const opponentBid = historyEntry
          ? isHost
            ? historyEntry.guestBid
            : historyEntry.hostBid
          : null;
        const wasTieLottery = historyEntry?.wasTieLottery ?? false;
        const winnerName = winnerIsMe ? 'You' : isHost ? guestName : hostName;

        const myPickData = isHost ? hostPick : guestPick;
        const opponentPickData = isHost ? guestPick : hostPick;

        lastCompletedRound = {
          roundNumber: lastRound.roundNumber,
          position: lastRound.position,
          myBid,
          opponentBid,
          wasTieLottery,
          myPick: myPickData
            ? {
                isSub: Boolean(myPickData.isSub),
                cost: myPickData.cost ?? 0,
                player: myPickData.isSub ? lastSubPlayer : lastMainPlayer,
              }
            : null,
          opponentPick: opponentPickData
            ? {
                isSub: Boolean(opponentPickData.isSub),
                cost: opponentPickData.cost ?? 0,
                player: opponentPickData.isSub ? lastSubPlayer : lastMainPlayer,
              }
            : null,
          winnerIsMe,
          winnerName,
          winningBid: (hostWonMain ? hostPick?.cost : guestPick?.cost) ?? 0,
        };
      }
    }

    const isFrozen = Boolean(
      verifiedParticipant &&
        auction.frozenEffect &&
        auction.frozenEffect.roundNumber === auction.currentRound &&
        auction.frozenEffect.targetUserId === verifiedGuest!._id,
    );

    const opponentFrozen = Boolean(
      verifiedParticipant &&
        auction.frozenEffect &&
        auction.frozenEffect.roundNumber === auction.currentRound &&
        opponent &&
        auction.frozenEffect.targetUserId === opponent.userId,
    );

    const freezeMaxBid = auction.frozenEffect?.maxBid ?? 15;

    // Defer opponentSquad hydration until auction is completed (never displayed during active bidding — saves ~30 DB reads per bid)
    const [mySquad, opponentSquad] = await Promise.all([
      auction.status === 'pending' ? Promise.resolve([]) : hydrateSquad(ctx, me?.squad as SquadSlot[]),
      auction.status === 'completed'
        ? hydrateSquad(ctx, opponent?.squad as SquadSlot[])
        : Promise.resolve([]),
    ]);

    return {
      room: {
        _id: room._id,
        code: room.code,
        status: room.status,
        guestId: room.guestId ? ('occupied' as const) : undefined,
        settings: room.settings,
      },
      // Never leak sealed bid amounts, seed, or opponent secret perks.
      auction: toPublicAuction(auction),
      mainPlayer,
      revealedSubPlayer,
      revealedNextMainPlayer,
      nextRoundInfo,
      lastCompletedRound,
      mySquad,
      opponentSquad,
      me: me
        ? {
            budget: me.budget,
            passesUsed: me.passesUsed ?? 0,
            perk: verifiedParticipant ? me.perk : undefined,
            perkUsed: me.perkUsed,
            perkUsedRound: me.perkUsedRound,
          }
        : null,
      // Minimal opponent DTO: never leak opponent.perk or secret metadata
      opponent: opponent
        ? {
            budget: opponent.budget,
          }
        : null,
      isHost,
      isFrozen,
      opponentFrozen,
      freezeMaxBid,
      hostName,
      guestName,
    };
  },
});
