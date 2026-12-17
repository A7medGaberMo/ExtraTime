import { query } from '../_generated/server';
import { v } from 'convex/values';

/**
 * Returns public-safe profile fields for a guest user.
 * NEVER returns `sessionToken`.
 */
export const getById = query({
  args: { id: v.id('guestUsers') },
  handler: async (ctx, args) => {
    const guest = await ctx.db.get(args.id);
    if (!guest) return null;
    return {
      _id: guest._id,
      _creationTime: guest._creationTime,
      nickname: guest.nickname,
      avatarSeed: guest.avatarSeed,
      createdAt: guest.createdAt,
      lastActiveAt: guest.lastActiveAt,
    };
  },
});
