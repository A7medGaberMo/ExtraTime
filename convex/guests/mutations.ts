import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { generateSessionToken, timingSafeEqual, verifyGuestSession } from '../lib/auth';

function sanitizeNickname(raw: string): string {
  return raw.trim().slice(0, 24) || 'Guest Manager';
}

function sanitizeAvatarSeed(raw: string, fallback: string): string {
  return raw.trim().slice(0, 64) || fallback;
}

export const create = mutation({
  args: {
    nickname: v.string(),
    avatarSeed: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const nickname = sanitizeNickname(args.nickname);
    const avatarSeed = sanitizeAvatarSeed(args.avatarSeed, nickname);
    const sessionToken = generateSessionToken();
    const guestId = await ctx.db.insert('guestUsers', {
      nickname,
      avatarSeed,
      sessionToken,
      createdAt: now,
      lastActiveAt: now,
    });
    return { guestId, sessionToken };
  },
});

export const ensure = mutation({
  args: {
    existingId: v.optional(v.string()),
    sessionToken: v.optional(v.string()),
    nickname: v.string(),
    avatarSeed: v.string(),
  },
  handler: async (ctx, args) => {
    const existingId = args.existingId
      ? ctx.db.normalizeId('guestUsers', args.existingId)
      : null;

    if (existingId && args.sessionToken) {
      const existing = await ctx.db.get(existingId);

      if (
        existing &&
        existing.sessionToken &&
        timingSafeEqual(args.sessionToken, existing.sessionToken)
      ) {
        await ctx.db.patch(existingId, {
          lastActiveAt: Date.now(),
          nickname: args.nickname.trim().slice(0, 24) || existing.nickname,
        });
        return { guestId: existingId, sessionToken: existing.sessionToken };
      }
    }

    const now = Date.now();
    const nickname = sanitizeNickname(args.nickname);
    const avatarSeed = sanitizeAvatarSeed(args.avatarSeed, nickname);
    const sessionToken = generateSessionToken();
    const newId = await ctx.db.insert('guestUsers', {
      nickname,
      avatarSeed,
      sessionToken,
      createdAt: now,
      lastActiveAt: now,
    });

    return { guestId: newId, sessionToken };
  },
});

export const updateLastActive = mutation({
  args: {
    id: v.id('guestUsers'),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.id, args.sessionToken);
    await ctx.db.patch(args.id, { lastActiveAt: Date.now() });
  },
});
