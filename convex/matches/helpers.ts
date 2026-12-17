import { GenericMutationCtx } from 'convex/server';
import { DataModel, Id } from '../_generated/dataModel';

export async function buildSquadSnapshot(
  ctx: GenericMutationCtx<DataModel>,
  playerIds: Id<'players'>[]
) {
  const players = await Promise.all(playerIds.map(id => ctx.db.get(id)));
  const validPlayers = players.filter((p): p is NonNullable<typeof p> => p !== null);

  const missingClubIds = new Set<Id<'clubs'>>();
  const missingNationIds = new Set<Id<'nations'>>();
  for (const p of validPlayers) {
    if (!p.clubName && p.clubId) missingClubIds.add(p.clubId);
    if (!p.nationName && p.nationId) missingNationIds.add(p.nationId);
  }

  const [clubDocs, nationDocs] = await Promise.all([
    Promise.all([...missingClubIds].map((id) => ctx.db.get(id))),
    Promise.all([...missingNationIds].map((id) => ctx.db.get(id))),
  ]);
  const clubMap = new Map(clubDocs.filter(Boolean).map((c) => [String(c!._id), c!.name]));
  const nationMap = new Map(nationDocs.filter(Boolean).map((n) => [String(n!._id), n!.name]));

  return validPlayers.map(p => ({
    playerId: p._id,
    name: p.name,
    position: p.position,
    tier: p.tier,
    club: p.clubName ?? clubMap.get(String(p.clubId)) ?? '',
    nation: p.nationName ?? nationMap.get(String(p.nationId)) ?? '',
    imageUrl: p.imageUrl,
    isLegend: p.isLegend,
    kitNumber: p.kitNumber,
    rating: p.rating,
    cost: undefined, // Cost tracking is handled differently, often irrelevant for pure visual/simulation needs unless specified
  }));
}
