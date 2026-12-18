import { query } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { v } from "convex/values";
import { verifyGuestSessionQuery } from "../lib/auth";
import { PUBLIC_QUEUE_SUMMARY_CAP, PUBLIC_QUEUE_TTL_MS } from "../lib/queue";

/**
 * Seeded deterministic shuffle helper to guarantee all players in a match see the exact
 * same scrambled initial card order, without revealing the correct rank order.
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

export const getGameState = query({
  args: {
    gameId: v.union(v.id("rankGames"), v.string()),
    guestId: v.optional(v.union(v.id("guestUsers"), v.string())),
    sessionToken: v.optional(v.string()),
    locale: v.optional(v.union(v.literal("en"), v.literal("ar"))),
  },
  handler: async (ctx, args) => {
    const normalizedGameId = ctx.db.normalizeId("rankGames", String(args.gameId));
    if (!normalizedGameId) return null;

    const game = await ctx.db.get(normalizedGameId);
    if (!game) return null;

    const verifiedGuest = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    const verifiedParticipant =
      verifiedGuest !== null && game.participants.some((p) => p.guestId === verifiedGuest._id);

    // Strictly lock active/waiting games to verified participants; allow sanitized read-only view once completed
    if (!verifiedParticipant && game.status !== "completed") {
      return null;
    }

    const viewerId = verifiedParticipant ? verifiedGuest!._id : null;
    const locale = args.locale ?? "en";
    const currentQId = game.questionIds[game.currentRoundIndex];
    const rawQuestion = currentQId ? await ctx.db.get(currentQId) : null;

    const isPlayer = verifiedParticipant;
    const isHost = viewerId !== null && game.participants[0]?.guestId === viewerId;

    // Helper to sanitize participant for client view (prevents active-round order & score leaks)
    const formatParticipant = (p: (typeof game.participants)[0]) => {
      const isSelf = viewerId !== null && p.guestId === viewerId;
      const isRevealOrDone = game.status === "round_reveal" || game.status === "completed";

      // During round_active, withhold the opponent's just-submitted round score until reveal
      const visibleRoundScores =
        !isSelf && game.status === "round_active"
          ? p.roundScores.slice(0, game.currentRoundIndex)
          : p.roundScores;
      const visibleTotalScore =
        !isSelf && game.status === "round_active"
          ? visibleRoundScores.reduce((sum, s) => sum + s, 0)
          : p.totalScore;

      return {
        guestId: p.guestId,
        name: p.name,
        avatarSeed: p.avatarSeed,
        totalScore: visibleTotalScore,
        roundScores: visibleRoundScores,
        hasSubmittedCurrentRound: p.hasSubmittedCurrentRound,
        submittedOrder: isSelf || isRevealOrDone ? p.submittedOrder : undefined,
        submittedAt: isSelf || isRevealOrDone ? p.submittedAt : undefined,
        secondsRemainingOnSubmit: isSelf || isRevealOrDone ? p.secondsRemainingOnSubmit : undefined,
        isDisconnected: p.isDisconnected,
      };
    };

    const participants = game.participants.map(formatParticipant);

    // ── 1. WAITING LOBBY ──────────────────────────────────────────────
    if (game.status === "waiting") {
      return {
        _id: game._id,
        code: game.code,
        mode: game.mode,
        isPublic: game.isPublic ?? false,
        status: game.status,
        roundCount: game.roundCount,
        currentRoundIndex: 0,
        roundStartedAt: undefined,
        roundDeadline: undefined,
        question: null,
        participants,
        currentRoundResult: null,
        roundHistory: [],
        winnerId: undefined,
        completedAt: undefined,
        isHost,
        isPlayer,
      };
    }

    // ── 2. ACTIVE ROUND (Cheat-Proof Sanitized DTO) ───────────────────
    if (game.status === "round_active" && rawQuestion) {
      const roundSeed = `${game.code}_round${game.currentRoundIndex}_${rawQuestion._id}`;
      const scrambledCards = seededShuffle(rawQuestion.answers, roundSeed);

      const sanitizedAnswers = scrambledCards.map((ans) => {
        let cleanSubText = ans.subText ? ans.subText[locale] : undefined;
        if (cleanSubText) {
          cleanSubText = cleanSubText.replace(/^\d+.*$/g, "").trim() || undefined;
        }

        return {
          answerKey: ans.answerKey,
          name: ans.name[locale],
          subText: cleanSubText,
          media: ans.media,
        };
      });

      return {
        _id: game._id,
        code: game.code,
        mode: game.mode,
        isPublic: game.isPublic ?? false,
        status: game.status,
        roundCount: game.roundCount,
        currentRoundIndex: game.currentRoundIndex,
        roundStartedAt: game.roundStartedAt,
        roundDeadline: game.roundDeadline,
        question: {
          title: rawQuestion.title[locale],
          subtitle: rawQuestion.subtitle ? rawQuestion.subtitle[locale] : undefined,
          category: rawQuestion.category,
          answers: sanitizedAnswers,
        },
        participants,
        currentRoundResult: null,
        roundHistory: game.roundHistory,
        winnerId: game.winnerId,
        completedAt: game.completedAt,
        isHost,
        isPlayer,
      };
    }

    // ── 3. REVEAL & COMPLETED PHASES (Full Details) ───────────────────
    const historyEntry = game.roundHistory[game.currentRoundIndex] ?? null;
    let localizedQuestion = null;

    if (rawQuestion) {
      localizedQuestion = {
        title: rawQuestion.title[locale],
        subtitle: rawQuestion.subtitle ? rawQuestion.subtitle[locale] : undefined,
        category: rawQuestion.category,
        answers: rawQuestion.answers.map((ans, idx) => ({
          answerKey: ans.answerKey,
          name: ans.name[locale],
          subText: ans.subText ? ans.subText[locale] : undefined,
          media: ans.media,
          stat: ans.stat[locale],
          correctRank: idx + 1,
        })),
      };
    }

    return {
      _id: game._id,
      code: game.code,
      mode: game.mode,
      isPublic: game.isPublic ?? false,
      status: game.status,
      roundCount: game.roundCount,
      currentRoundIndex: game.currentRoundIndex,
      roundStartedAt: game.roundStartedAt,
      roundDeadline: game.roundDeadline,
      question: localizedQuestion,
      participants,
      currentRoundResult: historyEntry,
      roundHistory: game.roundHistory,
      winnerId: game.winnerId,
      completedAt: game.completedAt,
      isHost,
      isPlayer,
    };
  },
});

export const getPublicQueueSummary = query({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - PUBLIC_QUEUE_TTL_MS;
    const freshRooms = await ctx.db
      .query("rankGames")
      .withIndex("by_public_status_created", (q) =>
        q.eq("isPublic", true).eq("status", "waiting").eq("mode", "duel_public").gt("createdAt", cutoff)
      )
      .order("desc")
      .take(PUBLIC_QUEUE_SUMMARY_CAP);

    return {
      waitingCount: freshRooms.length,
      waiting3: freshRooms.filter((r) => r.roundCount === 3).length,
      waiting5: freshRooms.filter((r) => r.roundCount === 5).length,
    };
  },
});

export const getBankStats = query({
  args: {},
  handler: async (ctx) => {
    const questions = await ctx.db
      .query("rankQuestions")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .take(500);

    const byCategory: Record<string, number> = {};
    for (const q of questions) {
      const cat = q.category || "general";
      byCategory[cat] = (byCategory[cat] || 0) + 1;
    }

    return {
      totalQuestions: questions.length,
      byCategory,
    };
  },
});

export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const cleanCode = args.code.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6);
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

    if (!game) return null;
    return {
      _id: game._id,
      code: game.code,
      status: game.status,
      mode: game.mode,
      roundCount: game.roundCount,
      hostName: game.participants[0]?.name ?? "Host",
      participantsCount: game.participants.length,
      isFull: game.participants.length >= 2,
    };
  },
});

export const getRematchState = query({
  args: {
    gameId: v.union(v.id("rankGames"), v.string()),
    guestId: v.union(v.id("guestUsers"), v.string()),
    sessionToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedGameId = ctx.db.normalizeId("rankGames", String(args.gameId));
    if (!normalizedGameId) return { status: "none" as const };

    const verified = await verifyGuestSessionQuery(ctx, args.guestId, args.sessionToken);
    if (!verified) return { status: "none" as const };

    const game = await ctx.db.get(normalizedGameId);
    if (!game) return { status: "none" as const };
    if (!game.participants.some((p) => p.guestId === verified._id)) {
      return { status: "none" as const };
    }

    const rematchGameId = game.rematchGameId;
    if (!rematchGameId) return { status: "none" as const };

    const rematchGame = await ctx.db.get(rematchGameId as Id<"rankGames">);
    if (!rematchGame) return { status: "none" as const };

    const inviterId = game.rematchInviterId;
    const iAmInviter = inviterId === verified._id;

    let inviterName = "Opponent";
    if (inviterId) {
      const inviterUser = await ctx.db.get(inviterId);
      if (inviterUser?.nickname) inviterName = inviterUser.nickname;
    }

    if (rematchGame.status === "round_active" || rematchGame.status === "round_reveal") {
      return {
        status: "accepted" as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchGame.status === "abandoned") {
      return {
        status: "declined" as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    if (rematchGame.status === "waiting") {
      return {
        status: "pending" as const,
        rematchGameId: rematchGame._id,
        iAmInviter,
        inviterName,
      };
    }

    return { status: "none" as const };
  },
});
