import { query } from '../_generated/server';
import { v } from 'convex/values';
import { Id, DataModel } from '../_generated/dataModel';
import { GenericQueryCtx } from 'convex/server';
import { verifyGuestSessionQuery } from '../lib/auth';

async function hydratePlayerIds(ctx: GenericQueryCtx<DataModel>, playerIds: Id<'players'>[]) {
  const playerDocs = await Promise.all(playerIds.map((id) => ctx.db.get(id)));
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

  return playerDocs.map((p) => {
    if (!p) return null;
    return {
      ...p,
      club: clubMap.get(String(p.clubId))?.name ?? 'Unknown Club',
      nation: nationMap.get(String(p.nationId))?.name ?? 'Unknown Nation',
    };
  });
}

export const getByRoom = query({
  args: {
    roomId: v.union(v.id('rooms'), v.string()),
    userId: v.optional(v.union(v.id('guestUsers'), v.string())),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedRoomId = ctx.db.normalizeId('rooms', String(args.roomId));
    if (!normalizedRoomId) return null;

    const [room, match] = await Promise.all([
      ctx.db.get(normalizedRoomId),
      ctx.db
        .query('matches')
        .withIndex('by_room', (q) => q.eq('roomId', normalizedRoomId))
        .first(),
    ]);
    if (!room || !match) return null;

    // Require verified participant unless the match is completed (allows read-only result link sharing)
    if (match.status !== 'completed') {
      const verified = await verifyGuestSessionQuery(ctx, args.userId, args.sessionToken);
      if (!verified || (room.hostId !== verified._id && room.guestId !== verified._id)) {
        return null;
      }
    }

    // Strip internal PRNG seed from returned match document
    const { seed: _strippedSeed, ...safeMatch } = match;
    void _strippedSeed;

    if (match.hostSquadSnapshot && match.guestSquadSnapshot) {
      return {
        ...safeMatch,
        hostSquadDetails: match.hostSquadSnapshot,
        guestSquadDetails: match.guestSquadSnapshot,
      };
    }

    const [hostSquad, guestSquad] = await Promise.all([
      hydratePlayerIds(ctx, match.hostSquad),
      hydratePlayerIds(ctx, match.guestSquad),
    ]);

    return {
      ...safeMatch,
      hostSquadDetails: hostSquad,
      guestSquadDetails: guestSquad,
    };
  },
});
