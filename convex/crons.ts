import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons = cronJobs();

// Periodically expire stale waiting public rooms across Snipe, Rank, and Bank
crons.interval(
  'cleanup-stale-public-queues',
  { minutes: 5 },
  internal.rooms.mutations.cleanupStalePublicQueues,
);

export default crons;
