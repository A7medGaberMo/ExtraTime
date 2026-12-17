import { GenericMutationCtx, GenericQueryCtx } from 'convex/server';
import { ConvexError } from 'convex/values';
import { DataModel, Doc, Id } from '../_generated/dataModel';

/**
 * Generates a cryptographically secure 72-character hex (288-bit) session token.
 */
export function generateSessionToken(): string {
  const bytes = new Uint8Array(36);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Constant-time string equality comparison to avoid timing side-channels.
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Authoritative fail-closed session verification for all player mutations.
 * Requires both the DB guest record and the caller to possess matching session tokens.
 */
export async function verifyGuestSession(
  ctx: GenericMutationCtx<DataModel>,
  guestId: Id<'guestUsers'>,
  sessionToken?: string,
): Promise<Doc<'guestUsers'>> {
  const guest = await ctx.db.get(guestId);
  if (!guest) {
    throw new ConvexError('Unauthorized: Guest user not found');
  }

  if (!guest.sessionToken || !sessionToken || !timingSafeEqual(sessionToken, guest.sessionToken)) {
    throw new ConvexError('Unauthorized: Invalid or missing session token');
  }

  return guest;
}

/**
 * Non-throwing fail-closed session verification for reactive queries.
 * Returns the verified guest document or null so client hooks can handle
 * hydration/unauthorized states cleanly without crashing reactive subscriptions.
 */
export async function verifyGuestSessionQuery(
  ctx: GenericQueryCtx<DataModel>,
  guestId?: Id<'guestUsers'> | string | null,
  sessionToken?: string | null,
): Promise<Doc<'guestUsers'> | null> {
  if (!guestId || !sessionToken) return null;
  const normalizedId = ctx.db.normalizeId('guestUsers', String(guestId));
  if (!normalizedId) return null;

  const guest = await ctx.db.get(normalizedId);
  if (!guest || !guest.sessionToken) return null;

  if (!timingSafeEqual(sessionToken, guest.sessionToken)) {
    return null;
  }

  return guest;
}
