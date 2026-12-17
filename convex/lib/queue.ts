/**
 * Shared matchmaking & public queue policy across all 4 ExtraTime modes
 * (Snipe, Rank, Bank).
 */

/** Waiting public rooms older than 3 minutes are considered stale/abandoned. */
export const PUBLIC_QUEUE_TTL_MS = 3 * 60 * 1000;

/** Maximum waiting rooms inspected for lobby queue count badges. */
export const PUBLIC_QUEUE_SUMMARY_CAP = 50;

/** Maximum fresh waiting rooms scanned when matching a player into a public duel. */
export const PUBLIC_MATCHMAKER_SCAN_CAP = 20;

/** Maximum stale waiting rooms expired per table on each cron sweep. */
export const CRON_CLEANUP_BATCH_CAP = 50;
