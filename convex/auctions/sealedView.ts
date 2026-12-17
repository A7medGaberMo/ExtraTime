import { Doc, Id } from '../_generated/dataModel';

/**
 * sealedView.ts — Public DTO helpers for the sealed-bid auction system.
 *
 * Strips secret bid amounts, PRNG `seed`, opponent secret perks/squads,
 * future round players, and internal scheduler metadata before documents
 * reach clients.
 */

// ── Type guards ────────────────────────────────────────────────

/** True when the auction is using the sealed Hidden Bid flow (has a seed). */
export function isSealedBidMode(auction: Doc<'auctions'>): boolean {
  return auction.seed != null;
}

/** True when `userId` is one of the two auction participants. */
export function isAuctionParticipant(auction: Doc<'auctions'>, userId: Id<'guestUsers'>): boolean {
  return auction.host.userId === userId || auction.guest?.userId === userId;
}

// ── Public DTO ─────────────────────────────────────────────────

export function toPublicAuction(auction: Doc<'auctions'>) {
  const raw = auction.sealedBids;

  const redactedSealedBids = raw
    ? {
        host: raw.host ? { locked: true as const, timestamp: raw.host.submittedAt } : undefined,
        guest: raw.guest ? { locked: true as const, timestamp: raw.guest.submittedAt } : undefined,
      }
    : undefined;

  // Provide structural data for the UI pitch without leaking future players or sub players
  const safeRounds = auction.rounds.map((r) => ({
    roundNumber: r.roundNumber,
    position: r.position,
  }));

  return {
    _id: auction._id,
    _creationTime: auction._creationTime,
    roomId: auction.roomId,
    formation: auction.formation,
    matchSize: auction.matchSize,
    startingBudget: auction.startingBudget,
    poolMode: auction.poolMode,
    currentRound: auction.currentRound,
    status: auction.status,
    bidDeadline: auction.bidDeadline,
    currentBidding: {
      highestBid: auction.currentBidding.highestBid,
      turnExpiresAt: auction.currentBidding.turnExpiresAt,
    },
    guest: auction.guest ? { joined: true as const } : undefined,
    rounds: safeRounds,
    totalRounds: auction.rounds.length,
    sealedBids: redactedSealedBids,
    createdAt: auction.createdAt,
  };
}
