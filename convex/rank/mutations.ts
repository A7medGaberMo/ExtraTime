import { mutation, internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { v, ConvexError } from "convex/values";
import { Id, DataModel, Doc } from "../_generated/dataModel";
import { GenericMutationCtx } from "convex/server";
import { scoreRoundSubmission } from "./scoring";
import { allRankSeedQuestions } from "./seedData";
import { validateQuestionBank, validateRankQuestion } from "./validate";
import { rankAnswerMediaValidator } from "./schema";
import { verifyGuestSession } from "../lib/auth";
import { PUBLIC_MATCHMAKER_SCAN_CAP, PUBLIC_QUEUE_TTL_MS } from "../lib/queue";

// ── Helpers ──────────────────────────────────────────────────────────

const ROUND_DURATION_MS = 45000; // 45 seconds per round
const FALLBACK_GUEST_NAME = "Guest Manager";

async function cancelRankScheduledJob(
  ctx: GenericMutationCtx<DataModel>,
  jobId?: Id<"_scheduled_functions">,
) {
  if (!jobId) return;
  try {
    await ctx.scheduler.cancel(jobId);
  } catch {
    // already executed or canceled
  }
}

function generateRankRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

async function generateUniqueRankRoomCode(ctx: GenericMutationCtx<DataModel>): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateRankRoomCode();
    const existing = await ctx.db
      .query("rankGames")
      .withIndex("by_code", (q) => q.eq("code", code))
      .first();
    if (!existing) return code;
  }
  throw new ConvexError("Could not generate a unique rank room code");
}

function normalizeRankRoomCode(code: string): string {
  return code.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6);
}

/**
 * Fisher-Yates uniform shuffle helper.
 */
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deterministic pseudo-random shuffle to replicate canonical round card order.
 */
function seededShuffle<T>(array: T[], seedStr: string): T[] {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }

  const pseudoRandom = () => {
    hash = (hash * 9301 + 49297) % 233280;
    return Math.abs(hash) / 233280;
  };

  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(pseudoRandom() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resolveRoundToReveal(
  rawQuestion: Doc<"rankQuestions">,
  participants: Doc<"rankGames">["participants"],
  roundIndex: number,
  existingHistory: Doc<"rankGames">["roundHistory"]
) {
  const resolvedOrder = rawQuestion.answers.map((a) => a.answerKey);

  const roundSubmissionResults = participants.map((p) => {
    const pScore = scoreRoundSubmission(
      p.submittedOrder || resolvedOrder,
      rawQuestion.answers,
      p.secondsRemainingOnSubmit ?? 0
    );

    return {
      guestId: p.guestId,
      submittedOrder: p.submittedOrder || [],
      roundScore: pScore.roundScore,
      secondsRemaining: p.secondsRemainingOnSubmit ?? 0,
      cardDeltas: pScore.cardDeltas,
    };
  });

  const newHistoryEntry = {
    roundIndex,
    questionId: rawQuestion._id,
    resolvedOrder,
    results: roundSubmissionResults,
  };

  return {
    resolvedOrder,
    updatedHistory: [...existingHistory, newHistoryEntry],
  };
}

async function pickRandomQuestionIds(
  ctx: GenericMutationCtx<DataModel>,
  count: 3 | 5,
  participantGuestIds?: Id<"guestUsers">[]
): Promise<Id<"rankQuestions">[]> {
  const r = Math.random();
  let allActive = await ctx.db
    .query("rankQuestions")
    .withIndex("by_active_random", (q) => q.eq("isActive", true).gte("randomKey", r))
    .take(35);

  if (allActive.length < 35) {
    const wrapAround = await ctx.db
      .query("rankQuestions")
      .withIndex("by_active_random", (q) => q.eq("isActive", true).lt("randomKey", r))
      .take(35 - allActive.length);
    allActive = [...allActive, ...wrapAround];
  }

  if (allActive.length < count) {
    throw new ConvexError(
      `Not enough active questions in bank. Found ${allActive.length}, required ${count}. Please run seedQuestionBank first.`
    );
  }


  // 1. Gather recent question IDs to prevent duplicate/repeated questions for participants
  const recentQuestionIds = new Set<Id<"rankQuestions">>();
  if (participantGuestIds && participantGuestIds.length > 0) {
    for (const guestId of participantGuestIds) {
      const history = await ctx.db
        .query("guestQuestionHistory")
        .withIndex("by_guest", (q) => q.eq("guestId", guestId))
        .first();

      if (history?.rankSeenIds) {
        for (const id of history.rankSeenIds) {
          recentQuestionIds.add(id);
        }
      }
    }
  }

  // 2. Candidate pool: prioritize fresh (unplayed) questions
  let candidatePool = allActive.filter((q) => !recentQuestionIds.has(q._id));
  if (candidatePool.length < count) {
    // If unplayed questions run low, blend unplayed first with all active
    candidatePool = allActive;
  }

  // 3. Category Shuffle:
  // Group candidates by category to maximize variety across rounds
  const domainMap = new Map<string, typeof allActive>();
  for (const q of candidatePool) {
    const cat = q.category || "general";
    if (!domainMap.has(cat)) {
      domainMap.set(cat, []);
    }
    domainMap.get(cat)!.push(q);
  }

  // Shuffle questions within each category domain
  for (const [cat, questions] of domainMap.entries()) {
    domainMap.set(cat, shuffleArray(questions));
  }

  // Shuffle the order of categories
  const domainKeys = shuffleArray(Array.from(domainMap.keys()));

  const selected: typeof allActive = [];
  const selectedSet = new Set<string>();

  // Pass 1: Pick 1 question from distinct shuffled categories
  for (const domain of domainKeys) {
    if (selected.length >= count) break;
    const bucket = domainMap.get(domain)!;
    const item = bucket.find((q) => !selectedSet.has(q._id));
    if (item) {
      selected.push(item);
      selectedSet.add(item._id);
    }
  }

  // Pass 2: If more questions are needed, fill from remaining candidate pool
  if (selected.length < count) {
    const remainingShuffled = shuffleArray(candidatePool.filter((q) => !selectedSet.has(q._id)));
    for (const q of remainingShuffled) {
      if (selected.length >= count) break;
      selected.push(q);
      selectedSet.add(q._id);
    }
  }

  // Pass 3: Final round order shuffle so rounds are dynamic
  const finalShuffledOrder = shuffleArray(selected);
  const selectedIds = finalShuffledOrder.map((q) => q._id);

  // Update history
  if (participantGuestIds && participantGuestIds.length > 0) {
    for (const guestId of participantGuestIds) {
      const history = await ctx.db
        .query("guestQuestionHistory")
        .withIndex("by_guest", (q) => q.eq("guestId", guestId))
        .first();

      const currentSeen = history?.rankSeenIds || [];
      const merged = Array.from(new Set([...selectedIds, ...currentSeen]));
      const trimmed = merged.slice(0, 50);

      if (history) {
        await ctx.db.patch(history._id, { rankSeenIds: trimmed });
      } else {
        await ctx.db.insert("guestQuestionHistory", {
          guestId,
          bankSeenIds: [],
          rankSeenIds: trimmed,
        });
      }
    }
  }

  return selectedIds;
}

async function getGuestProfile(ctx: GenericMutationCtx<DataModel>, guestId: Id<"guestUsers">) {
  const guest = await ctx.db.get(guestId);
  return {
    nickname: guest?.nickname ?? FALLBACK_GUEST_NAME,
    avatarSeed: guest?.avatarSeed ?? guestId,
  };
}

// ── Mutations ────────────────────────────────────────────────────────

/**
 * Completely purges all rank questions from Convex (internal admin CLI only).
 */
export const clearQuestionBank = internalMutation({
  args: {},
  handler: async (ctx) => {
    const allDbQuestions = await ctx.db.query("rankQuestions").collect();
    for (const q of allDbQuestions) {
      await ctx.db.delete(q._id);
    }
    return { deleted: allDbQuestions.length };
  },
});

function normalizeRankTitleKey(titleEn: string): string {
  return titleEn
    .trim()
    .toLowerCase()
    .replace(/\s*\(as of december 2026\)\s*$/i, "")
    .replace(/\s*\(1930–2026\)\s*$/i, "")
    .trim();
}

function stableRankEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || a === undefined || b === undefined) {
    return (a ?? undefined) === (b ?? undefined);
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    return a.every((item, idx) => stableRankEqual(item, b[idx]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const objA = a as Record<string, unknown>;
    const objB = b as Record<string, unknown>;
    const keysA = Object.keys(objA).filter((k) => objA[k] !== undefined);
    const keysB = Object.keys(objB).filter((k) => objB[k] !== undefined);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => k in objB && stableRankEqual(objA[k], objB[k]));
  }
  return false;
}

function isSameRankDoc(
  existing: Doc<"rankQuestions">,
  nextDoc: {
    title: { en: string; ar: string };
    subtitle?: { en: string; ar: string };
    category?: string;
    answers: Doc<"rankQuestions">["answers"];
    isActive: boolean;
  }
): boolean {
  return (
    stableRankEqual(existing.title, nextDoc.title) &&
    stableRankEqual(existing.subtitle, nextDoc.subtitle) &&
    (existing.category ?? undefined) === (nextDoc.category ?? undefined) &&
    existing.isActive === nextDoc.isActive &&
    stableRankEqual(existing.answers, nextDoc.answers)
  );
}

/**
 * Seeds or diff-updates the verified Rank question bank in Convex (internal admin CLI only).
 * Supports dryRun preview and skips unchanged questions to minimize Convex writes.
 */
export const seedQuestionBank = internalMutation({
  args: {
    dryRun: v.optional(v.boolean()),
  },

  handler: async (ctx, args) => {
    const dryRun = args.dryRun ?? false;

    // Validate bank first
    validateQuestionBank(allRankSeedQuestions);

    const allDbQuestions = await ctx.db.query("rankQuestions").collect();
    const dbByExactTitle = new Map<string, Doc<"rankQuestions">[]>();
    const dbByNormalizedTitle = new Map<string, Doc<"rankQuestions">[]>();

    for (const q of allDbQuestions) {
      const exactKey = q.title.en.trim().toLowerCase();
      const normKey = normalizeRankTitleKey(q.title.en);
      dbByExactTitle.set(exactKey, [...(dbByExactTitle.get(exactKey) ?? []), q]);
      dbByNormalizedTitle.set(normKey, [...(dbByNormalizedTitle.get(normKey) ?? []), q]);
    }

    const matchedDbIds = new Set<Id<"rankQuestions">>();
    let skippedUnchanged = 0;
    let updated = 0;
    let inserted = 0;
    let deleted = 0;

    for (const q of allRankSeedQuestions) {
      const exactKey = q.title.en.trim().toLowerCase();
      const normKey = normalizeRankTitleKey(q.title.en);

      const nextDoc = {
        title: q.title,
        subtitle: q.subtitle,
        category: q.category,
        answers: q.answers as Doc<"rankQuestions">["answers"],
        isActive: q.isActive ?? true,
      };

      const candidatePool = [
        ...(dbByExactTitle.get(exactKey) ?? []),
        ...(dbByNormalizedTitle.get(normKey) ?? []),
      ];
      const existing = candidatePool.find((doc) => !matchedDbIds.has(doc._id));

      if (existing) {
        matchedDbIds.add(existing._id);
        if (isSameRankDoc(existing, nextDoc)) {
          skippedUnchanged++;
          continue;
        }
        if (!dryRun) {
          await ctx.db.patch(existing._id, {
            ...nextDoc,
            randomKey: existing.randomKey ?? Math.random(),
          });
        }
        updated++;
      } else {
        if (!dryRun) {
          await ctx.db.insert("rankQuestions", {
            ...nextDoc,
            createdAt: Date.now(),
            randomKey: Math.random(),
          });
        }
        inserted++;
      }
    }

    for (const dbQ of allDbQuestions) {
      if (!matchedDbIds.has(dbQ._id)) {
        if (!dryRun) {
          await ctx.db.delete(dbQ._id);
        }
        deleted++;
      }
    }

    return {
      dryRun,
      total: allRankSeedQuestions.length,
      reads: allDbQuestions.length,
      writes: dryRun ? 0 : updated + inserted + deleted,
      skippedUnchanged,
      updated,
      inserted,
      deleted,
    };
  },
});

/**
 * Seeds ONLY NEW rank questions without updating or deleting existing records (internal admin CLI only).
 */
export const seedNewRankQuestionsOnly = internalMutation({
  args: {
    questions: v.optional(
      v.array(
        v.object({
          title: v.object({ en: v.string(), ar: v.string() }),
          subtitle: v.optional(v.object({ en: v.string(), ar: v.string() })),
          category: v.optional(v.string()),
          answers: v.array(
            v.object({
              answerKey: v.string(),
              name: v.object({ en: v.string(), ar: v.string() }),
              subText: v.optional(v.object({ en: v.string(), ar: v.string() })),
              media: rankAnswerMediaValidator,
              stat: v.object({ en: v.string(), ar: v.string() }),
            })
          ),
          isActive: v.optional(v.boolean()),
        })
      )
    ),
  },

  handler: async (ctx, args) => {
    const listToSeed = args.questions ?? allRankSeedQuestions;
    const allDbQuestions = await ctx.db.query("rankQuestions").collect();
    const existingTitleSet = new Set(
      allDbQuestions.map((q) => q.title.en.trim().toLowerCase())
    );

    let inserted = 0;
    let skipped = 0;

    for (const q of listToSeed) {
      const titleKey = q.title.en.trim().toLowerCase();
      if (existingTitleSet.has(titleKey)) {
        skipped++;
        continue;
      }

      const check = validateRankQuestion(q);
      if (!check.valid) {
        throw new ConvexError(check.error || "Question validation failed");
      }

      const docData = {
        title: q.title,
        subtitle: q.subtitle,
        category: q.category,
        answers: q.answers,
        isActive: q.isActive ?? true,
        createdAt: Date.now(),
        randomKey: Math.random(),
      };

      await ctx.db.insert("rankQuestions", docData);
      existingTitleSet.add(titleKey);
      inserted++;
    }

    // Explicitly guarantee no deletions of existing database records
    return { totalReceived: listToSeed.length, inserted, skipped };
  },
});

/**
 * Creates an instant Solo game session.
 */
export const createSoloGame = mutation({
  args: {
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
    roundCount: v.union(v.literal(3), v.literal(5)),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const guest = await getGuestProfile(ctx, args.guestId);

    const questionIds = await pickRandomQuestionIds(ctx, args.roundCount, [args.guestId]);
    const now = Date.now();
    const deadline = now + ROUND_DURATION_MS;
    const code = await generateUniqueRankRoomCode(ctx);

    const gameId = await ctx.db.insert("rankGames", {
      code,
      mode: "solo",
      player1Id: args.guestId,
      status: "round_active",
      roundCount: args.roundCount,
      currentRoundIndex: 0,
      questionIds,
      roundStartedAt: now,
      roundDeadline: deadline,
      participants: [
        {
          guestId: args.guestId,
          name: guest.nickname,
          avatarSeed: guest.avatarSeed,
          totalScore: 0,
          roundScores: [],
          hasSubmittedCurrentRound: false,
        },
      ],
      roundHistory: [],
      createdAt: now,
    });

    const scheduledJobId = await ctx.scheduler.runAt(
      deadline + 500,
      internal.rank.mutations.authoritativeExpireRound,
      { gameId, expectedRoundIndex: 0 },
    );
    await ctx.db.patch(gameId, { scheduledJobId });

    return { gameId, code };
  },
});

/**
 * Creates a private Duel room with a shareable code.
 */
export const createDuelPrivateRoom = mutation({
  args: {
    hostId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
    roundCount: v.union(v.literal(3), v.literal(5)),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.hostId, args.sessionToken);
    const host = await getGuestProfile(ctx, args.hostId);

    const now = Date.now();
    const code = await generateUniqueRankRoomCode(ctx);

    const gameId = await ctx.db.insert("rankGames", {
      code,
      mode: "duel_private",
      isPublic: false,
      player1Id: args.hostId,
      status: "waiting",
      roundCount: args.roundCount,
      currentRoundIndex: 0,
      questionIds: [], // Generated when opponent joins
      participants: [
        {
          guestId: args.hostId,
          name: host.nickname,
          avatarSeed: host.avatarSeed,
          totalScore: 0,
          roundScores: [],
          hasSubmittedCurrentRound: false,
        },
      ],
      roundHistory: [],
      createdAt: now,
    });

    return { gameId, code };
  },
});

/**
 * Joins a private Duel room using a 6-character room code.
 */
export const joinDuelPrivateRoom = mutation({
  args: {
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
    code: v.string(),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const guest = await getGuestProfile(ctx, args.guestId);

    const cleanCode = normalizeRankRoomCode(args.code);
    const rawCode = args.code.trim().toUpperCase();
    let game = await ctx.db
      .query("rankGames")
      .withIndex("by_code", (q) => q.eq("code", cleanCode))
      .first();
    if (!game && rawCode !== cleanCode) {
      game = await ctx.db
        .query("rankGames")
        .withIndex("by_code", (q) => q.eq("code", rawCode))
        .first();
    }

    if (!game) throw new ConvexError("Room not found. Please check the code.");
    if (game.participants.some((p) => p.guestId === args.guestId)) {
      return { gameId: game._id }; // Already in room - allow seamless rejoin
    }
    if (game.status !== "waiting") throw new ConvexError("This room is already in progress or completed.");
    if (game.participants.length >= 2) throw new ConvexError("This room is full.");

    const hostGuestId = game.participants[0]?.guestId;
    const questionIds = await pickRandomQuestionIds(
      ctx,
      game.roundCount,
      hostGuestId ? [hostGuestId, args.guestId] : [args.guestId]
    );
    const now = Date.now();
    const deadline = now + ROUND_DURATION_MS;

    const updatedParticipants = [
      ...game.participants,
      {
        guestId: args.guestId,
        name: guest.nickname,
        avatarSeed: guest.avatarSeed,
        totalScore: 0,
        roundScores: [],
        hasSubmittedCurrentRound: false,
      },
    ];

    const scheduledJobId = await ctx.scheduler.runAt(
      deadline + 500,
      internal.rank.mutations.authoritativeExpireRound,
      { gameId: game._id, expectedRoundIndex: 0 },
    );

    await ctx.db.patch(game._id, {
      status: "round_active",
      player2Id: args.guestId,
      questionIds,
      roundStartedAt: now,
      roundDeadline: deadline,
      scheduledJobId,
      participants: updatedParticipants,
    });

    return { gameId: game._id };
  },
});

/**
 * Quick Match: Joins an open public queue room or creates a waiting lobby.
 */
export const findOrCreatePublicMatch = mutation({
  args: {
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
    roundCount: v.union(v.literal(3), v.literal(5)),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const guest = await getGuestProfile(ctx, args.guestId);
    const now = Date.now();
    const cutoff = now - PUBLIC_QUEUE_TTL_MS;

    // 1. Reuse caller's own fresh waiting room (prevents duplicate rooms on concurrent clicks)
    const ownWaiting = await ctx.db
      .query("rankGames")
      .withIndex("by_player1_status", (q) => q.eq("player1Id", args.guestId).eq("status", "waiting"))
      .order("desc")
      .first();

    if (
      ownWaiting &&
      ownWaiting.mode === "duel_public" &&
      ownWaiting.roundCount === args.roundCount &&
      ownWaiting.createdAt > cutoff
    ) {
      return { gameId: ownWaiting._id, matched: false };
    }

    // 2. Scan only fresh waiting public rooms (indexed by createdAt descending)
    const freshRooms = await ctx.db
      .query("rankGames")
      .withIndex("by_public_status_created", (q) =>
        q.eq("isPublic", true).eq("status", "waiting").eq("mode", "duel_public").gt("createdAt", cutoff)
      )
      .order("desc")
      .take(PUBLIC_MATCHMAKER_SCAN_CAP);

    for (const room of freshRooms) {
      const isHost = room.participants[0]?.guestId === args.guestId;
      const matchesRound = room.roundCount === args.roundCount;

      if (!isHost && matchesRound && room.participants.length === 1) {
        const hostGuestId = room.participants[0]?.guestId;
        const questionIds = await pickRandomQuestionIds(
          ctx,
          room.roundCount,
          hostGuestId ? [hostGuestId, args.guestId] : [args.guestId]
        );
        const deadline = now + ROUND_DURATION_MS;
        const updatedParticipants = [
          ...room.participants,
          {
            guestId: args.guestId,
            name: guest.nickname,
            avatarSeed: guest.avatarSeed,
            totalScore: 0,
            roundScores: [],
            hasSubmittedCurrentRound: false,
          },
        ];

        const scheduledJobId = await ctx.scheduler.runAt(
          deadline + 500,
          internal.rank.mutations.authoritativeExpireRound,
          { gameId: room._id, expectedRoundIndex: 0 },
        );

        await ctx.db.patch(room._id, {
          status: "round_active",
          player2Id: args.guestId,
          questionIds,
          roundStartedAt: now,
          roundDeadline: deadline,
          scheduledJobId,
          participants: updatedParticipants,
        });

        return { gameId: room._id, matched: true };
      }
    }

    // 3. No open room found, create waiting lobby
    const code = await generateUniqueRankRoomCode(ctx);
    const gameId = await ctx.db.insert("rankGames", {
      code,
      mode: "duel_public",
      isPublic: true,
      player1Id: args.guestId,
      status: "waiting",
      roundCount: args.roundCount,
      currentRoundIndex: 0,
      questionIds: [],
      participants: [
        {
          guestId: args.guestId,
          name: guest.nickname,
          avatarSeed: guest.avatarSeed,
          totalScore: 0,
          roundScores: [],
          hasSubmittedCurrentRound: false,
        },
      ],
      roundHistory: [],
      createdAt: now,
    });

    return { gameId, matched: false };
  },
});

/**
 * Submits a ranking for the current round and computes authoritative score.
 */
export const submitRound = mutation({
  args: {
    gameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
    submittedOrder: v.array(v.string()), // 5 answerKeys
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.gameId);
    if (!game) throw new ConvexError("Game not found");
    if (game.status !== "round_active") throw new ConvexError("Round is not active for submission");


    const pIndex = game.participants.findIndex((p) => p.guestId === args.guestId);
    if (pIndex === -1) throw new ConvexError("Player not in this game");

    const participant = game.participants[pIndex];
    if (participant.hasSubmittedCurrentRound) {
      return { success: true, alreadySubmitted: true };
    }

    const currentQId = game.questionIds[game.currentRoundIndex];
    const rawQuestion = await ctx.db.get(currentQId);
    if (!rawQuestion) throw new ConvexError("Question not found");

    // Strict validation of submitted ranking
    if (!Array.isArray(args.submittedOrder) || args.submittedOrder.length !== 5) {
      throw new ConvexError("Invalid submission: Exactly 5 items must be ranked.");
    }
    const uniqueKeys = new Set(args.submittedOrder);
    if (uniqueKeys.size !== 5) {
      throw new ConvexError("Invalid submission: Duplicate answer keys detected.");
    }
    const validKeys = new Set(rawQuestion.answers.map((a) => a.answerKey));
    for (const key of args.submittedOrder) {
      if (!validKeys.has(key)) {
        throw new ConvexError(`Invalid submission: Unknown answer key '${key}' for this question.`);
      }
    }

    const now = Date.now();
    const deadline = game.roundDeadline ?? now;
    const secondsRemaining = Math.max(0, Math.floor((deadline - now) / 1000));

    // Calculate authoritative score
    const scoreResult = scoreRoundSubmission(
      args.submittedOrder,
      rawQuestion.answers,
      secondsRemaining
    );

    // Update participant
    const updatedRoundScores = [...participant.roundScores, scoreResult.roundScore];
    const updatedTotalScore = participant.totalScore + scoreResult.roundScore;

    const updatedParticipant = {
      ...participant,
      hasSubmittedCurrentRound: true,
      submittedOrder: args.submittedOrder,
      submittedAt: now,
      secondsRemainingOnSubmit: secondsRemaining,
      roundScores: updatedRoundScores,
      totalScore: updatedTotalScore,
    };

    const newParticipants = [...game.participants];
    newParticipants[pIndex] = updatedParticipant;

    const isDeadlinePassed = deadline > 0 && now >= deadline - 1000;
    let finalParticipants = newParticipants;

    // If deadline passed, auto-complete any remaining unsubmitted participant so the round resolves
    if (isDeadlinePassed && !newParticipants.every((p) => p.hasSubmittedCurrentRound)) {
      const roundSeed = `${game.code}_round${game.currentRoundIndex}_${rawQuestion._id}`;
      const initialScrambled = seededShuffle(rawQuestion.answers, roundSeed).map((a) => a.answerKey);

      finalParticipants = newParticipants.map((p) => {
        if (p.hasSubmittedCurrentRound) return p;
        const unrankedScore = scoreRoundSubmission(
          initialScrambled,
          rawQuestion.answers,
          0
        );
        return {
          ...p,
          hasSubmittedCurrentRound: true,
          submittedOrder: initialScrambled,
          submittedAt: now,
          secondsRemainingOnSubmit: 0,
          roundScores: [...p.roundScores, unrankedScore.roundScore],
          totalScore: p.totalScore + unrankedScore.roundScore,
        };
      });
    }

    // Check if ALL participants in this game have submitted
    const allSubmitted = finalParticipants.every((p) => p.hasSubmittedCurrentRound);

    if (allSubmitted) {
      await cancelRankScheduledJob(ctx, game.scheduledJobId);
      const { updatedHistory } = resolveRoundToReveal(
        rawQuestion,
        finalParticipants,
        game.currentRoundIndex,
        game.roundHistory
      );

      await ctx.db.patch(game._id, {
        status: "round_reveal",
        scheduledJobId: undefined,
        participants: finalParticipants,
        roundHistory: updatedHistory,
      });
    } else {
      // Still waiting for other player in duel
      await ctx.db.patch(game._id, {
        participants: finalParticipants,
      });
    }

    return {
      success: true,
      roundScore: scoreResult.roundScore,
      allSubmitted,
    };
  },
});

async function resolveExpiredRoundCore(
  ctx: GenericMutationCtx<DataModel>,
  game: Doc<"rankGames">,
) {
  const now = Date.now();
  const currentQId = game.questionIds[game.currentRoundIndex];
  const rawQuestion = await ctx.db.get(currentQId);
  if (!rawQuestion) throw new ConvexError("Question not found");

  const roundSeed = `${game.code}_round${game.currentRoundIndex}_${rawQuestion._id}`;
  const initialScrambled = seededShuffle(rawQuestion.answers, roundSeed).map((a) => a.answerKey);

  const finalParticipants = game.participants.map((p) => {
    if (p.hasSubmittedCurrentRound) return p;
    const unrankedScore = scoreRoundSubmission(initialScrambled, rawQuestion.answers, 0);
    return {
      ...p,
      hasSubmittedCurrentRound: true,
      submittedOrder: initialScrambled,
      submittedAt: now,
      secondsRemainingOnSubmit: 0,
      roundScores: [...p.roundScores, unrankedScore.roundScore],
      totalScore: p.totalScore + unrankedScore.roundScore,
    };
  });

  const { updatedHistory } = resolveRoundToReveal(
    rawQuestion,
    finalParticipants,
    game.currentRoundIndex,
    game.roundHistory
  );

  await cancelRankScheduledJob(ctx, game.scheduledJobId);
  await ctx.db.patch(game._id, {
    status: "round_reveal",
    scheduledJobId: undefined,
    participants: finalParticipants,
    roundHistory: updatedHistory,
  });
}

/**
 * Server-authoritative fallback scheduled at each round deadline.
 */
export const authoritativeExpireRound = internalMutation({
  args: {
    gameId: v.id("rankGames"),
    expectedRoundIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const game = await ctx.db.get(args.gameId);
    if (!game || game.status !== "round_active") return;
    if (game.currentRoundIndex !== args.expectedRoundIndex) return;

    const deadline = game.roundDeadline ?? 0;
    if (deadline > 0 && Date.now() < deadline - 500) return;

    await resolveExpiredRoundCore(ctx, game);
  },
});

/**
 * Authoritatively resolves an expired active round if the 45s round deadline
 * has elapsed. Any participant who hasn't submitted receives the default unranked
 * card order with 0 seconds remaining so the match never hangs or gets stuck.
 */
export const resolveExpiredRound = mutation({
  args: {
    gameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.gameId);
    if (!game) throw new ConvexError("Game not found");
    if (game.status !== "round_active") {
      return { status: game.status, alreadyResolved: true };
    }
    const isParticipant = game.participants.some((p) => p.guestId === args.guestId);
    if (!isParticipant) throw new ConvexError("Player not in this game");

    const now = Date.now();
    const deadline = game.roundDeadline ?? 0;
    const expired = deadline > 0 && now >= deadline - 1500;
    const allSubmitted = game.participants.every((p) => p.hasSubmittedCurrentRound);

    if (!expired && !allSubmitted) {
      return { resolved: false, reason: "waiting_for_timer_or_bids" };
    }

    await resolveExpiredRoundCore(ctx, game);
    return { resolved: true, status: "round_reveal" };
  },
});

/**
 * Gracefully abandons or forfeits a rank game.
 * If in waiting lobby -> room status becomes 'abandoned'.
 * If in active or reveal -> crowns opponent as winner and completes match.
 */
export const abandonGame = mutation({
  args: {
    gameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.gameId);
    if (!game) throw new ConvexError("Game not found");
    const isParticipant = game.participants.some((p) => p.guestId === args.guestId);
    if (!isParticipant) throw new ConvexError("Player not in this game");

    if (game.status === "completed" || game.status === "abandoned") {
      return { status: game.status };
    }

    await cancelRankScheduledJob(ctx, game.scheduledJobId);

    if (game.status === "waiting") {
      await ctx.db.patch(game._id, {
        status: "abandoned",
        scheduledJobId: undefined,
        completedAt: Date.now(),
      });
      return { status: "abandoned" };
    }

    // Active or Reveal in duel -> opponent wins by forfeit
    const opponent = game.participants.find((p) => p.guestId !== args.guestId);
    const winnerId = opponent ? opponent.guestId : undefined;

    await ctx.db.patch(game._id, {
      status: "completed",
      winnerId,
      scheduledJobId: undefined,
      completedAt: Date.now(),
    });

    return { status: "completed", winnerId };
  },
});

/**
 * Advances from reveal to next round or finishes game.
 */
export const advanceRound = mutation({
  args: {
    gameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.gameId);
    if (!game) throw new ConvexError("Game not found");
    if (!game.participants.some((p) => p.guestId === args.guestId)) {
      throw new ConvexError("Player not in this game");
    }
    if (game.status !== "round_reveal") {
      return { status: game.status, alreadyAdvanced: true };
    }

    const nextRoundIndex = game.currentRoundIndex + 1;

    const isGameOver = nextRoundIndex >= game.roundCount;
    const now = Date.now();

    if (isGameOver) {
      let winnerId: Id<"guestUsers"> | undefined = undefined;
      if (game.participants.length > 1) {
        const participantStats = game.participants.map((p) => {
          let totalTiebreakTime = 0;
          for (const round of game.roundHistory) {
            const r = round.results.find((res) => res.guestId === p.guestId);
            if (r) {
              totalTiebreakTime += r.secondsRemaining ?? 0;
            }
          }
          return {
            guestId: p.guestId,
            totalScore: p.totalScore,
            totalTiebreakTime,
          };
        });

        participantStats.sort((a, b) => {
          if (b.totalScore !== a.totalScore) {
            return b.totalScore - a.totalScore;
          }
          return b.totalTiebreakTime - a.totalTiebreakTime;
        });

        if (
          participantStats[0].totalScore !== participantStats[1]?.totalScore ||
          participantStats[0].totalTiebreakTime !== participantStats[1]?.totalTiebreakTime
        ) {
          winnerId = participantStats[0].guestId;
        }
      }

      await ctx.db.patch(game._id, {
        status: "completed",
        winnerId,
        scheduledJobId: undefined,
        completedAt: now,
      });

      return { status: "completed", winnerId };
    } else {
      const deadline = now + ROUND_DURATION_MS;
      const resetParticipants = game.participants.map((p) => ({
        ...p,
        hasSubmittedCurrentRound: false,
        submittedOrder: undefined,
        submittedAt: undefined,
        secondsRemainingOnSubmit: undefined,
      }));

      const scheduledJobId = await ctx.scheduler.runAt(
        deadline + 500,
        internal.rank.mutations.authoritativeExpireRound,
        { gameId: game._id, expectedRoundIndex: nextRoundIndex },
      );

      await ctx.db.patch(game._id, {
        status: "round_active",
        currentRoundIndex: nextRoundIndex,
        roundStartedAt: now,
        roundDeadline: deadline,
        scheduledJobId,
        participants: resetParticipants,
      });

      return { status: "round_active", currentRoundIndex: nextRoundIndex };
    }
  },
});

// ── Rematch Invitation System (1v1 Duels) ──────────────────────────

export const requestRankRematch = mutation({
  args: {
    completedGameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.completedGameId);
    if (!game) throw new ConvexError("Game not found");

    const isParticipant = game.participants.some((p) => p.guestId === args.guestId);
    if (!isParticipant) throw new ConvexError("Not a participant in this game");

    const existingRematchId = game.rematchGameId;
    if (existingRematchId) {
      const existingRematch = await ctx.db.get(existingRematchId);
      if (existingRematch && existingRematch.status === "waiting") {
        if (existingRematch.participants[0]?.guestId === args.guestId) {
          return { rematchGameId: existingRematch._id, alreadyExists: true };
        }
        const guest = await getGuestProfile(ctx, args.guestId);
        const hostGuestId = existingRematch.participants[0]?.guestId;
        const questionIds = await pickRandomQuestionIds(
          ctx,
          existingRematch.roundCount,
          hostGuestId ? [hostGuestId, args.guestId] : [args.guestId],
        );
        const now = Date.now();
        const deadline = now + ROUND_DURATION_MS;
        const updatedParticipants = [
          ...existingRematch.participants,
          {
            guestId: args.guestId,
            name: guest.nickname,
            avatarSeed: guest.avatarSeed,
            totalScore: 0,
            roundScores: [],
            hasSubmittedCurrentRound: false,
          },
        ];
        const scheduledJobId = await ctx.scheduler.runAt(
          deadline + 500,
          internal.rank.mutations.authoritativeExpireRound,
          { gameId: existingRematch._id, expectedRoundIndex: 0 },
        );
        await ctx.db.patch(existingRematch._id, {
          status: "round_active",
          player2Id: args.guestId,
          questionIds,
          roundStartedAt: now,
          roundDeadline: deadline,
          scheduledJobId,
          participants: updatedParticipants,
        });
        return { rematchGameId: existingRematch._id, autoAccepted: true };
      }
    }

    const host = await getGuestProfile(ctx, args.guestId);
    const now = Date.now();
    const code = await generateUniqueRankRoomCode(ctx);

    const newGameId = await ctx.db.insert("rankGames", {
      code,
      mode: "duel_private",
      isPublic: false,
      player1Id: args.guestId,
      status: "waiting",
      roundCount: game.roundCount,
      currentRoundIndex: 0,
      questionIds: [],
      participants: [
        {
          guestId: args.guestId,
          name: host.nickname,
          avatarSeed: host.avatarSeed,
          totalScore: 0,
          roundScores: [],
          hasSubmittedCurrentRound: false,
        },
      ],
      roundHistory: [],
      rematchFromGameId: game._id,
      rematchInviterId: args.guestId,
      createdAt: now,
    });

    await ctx.db.patch(game._id, {
      rematchGameId: newGameId,
      rematchInviterId: args.guestId,
    });

    return { rematchGameId: newGameId };
  },
});

export const acceptRankRematch = mutation({
  args: {
    completedGameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.completedGameId);
    if (!game) throw new ConvexError("Game not found");

    if (!game.participants.some((p) => p.guestId === args.guestId)) {
      throw new ConvexError("Forbidden: Not a participant in this game");
    }

    const rematchGameId = game.rematchGameId;
    if (!rematchGameId) throw new ConvexError("No rematch invitation found");

    const rematchGame = await ctx.db.get(rematchGameId);
    if (!rematchGame) throw new ConvexError("Rematch room not found");
    if (rematchGame.participants[0]?.guestId === args.guestId) {
      throw new ConvexError("Cannot accept your own rematch invitation");
    }

    if (rematchGame.status === "round_active") {
      return { rematchGameId: rematchGame._id };
    }
    if (rematchGame.status !== "waiting") {
      throw new ConvexError("Rematch invitation is no longer active");
    }

    const guest = await getGuestProfile(ctx, args.guestId);
    const hostGuestId = rematchGame.participants[0]?.guestId;
    const questionIds = await pickRandomQuestionIds(
      ctx,
      rematchGame.roundCount,
      hostGuestId ? [hostGuestId, args.guestId] : [args.guestId],
    );
    const now = Date.now();
    const deadline = now + ROUND_DURATION_MS;
    const updatedParticipants = [
      ...rematchGame.participants,
      {
        guestId: args.guestId,
        name: guest.nickname,
        avatarSeed: guest.avatarSeed,
        totalScore: 0,
        roundScores: [],
        hasSubmittedCurrentRound: false,
      },
    ];

    const scheduledJobId = await ctx.scheduler.runAt(
      deadline + 500,
      internal.rank.mutations.authoritativeExpireRound,
      { gameId: rematchGame._id, expectedRoundIndex: 0 },
    );

    await ctx.db.patch(rematchGame._id, {
      status: "round_active",
      player2Id: args.guestId,
      questionIds,
      roundStartedAt: now,
      roundDeadline: deadline,
      scheduledJobId,
      participants: updatedParticipants,
    });

    return { rematchGameId: rematchGame._id };
  },
});

export const declineRankRematch = mutation({
  args: {
    completedGameId: v.id("rankGames"),
    guestId: v.id("guestUsers"),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyGuestSession(ctx, args.guestId, args.sessionToken);
    const game = await ctx.db.get(args.completedGameId);
    if (!game) return { success: false };

    if (!game.participants.some((p) => p.guestId === args.guestId)) {
      throw new ConvexError("Forbidden: Not a participant in this game");
    }

    const rematchGameId = game.rematchGameId;
    if (rematchGameId) {
      const rematchGame = await ctx.db.get(rematchGameId);
      if (rematchGame && rematchGame.status === "waiting") {
        await ctx.db.patch(rematchGameId, { status: "abandoned" });
      }
    }
    return { success: true };
  },
});

