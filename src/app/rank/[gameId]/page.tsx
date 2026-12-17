'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { useToast } from '@/components/shared/toast';
import { useGuestSession } from '@/hooks/use-guest-session';
import { RankHeader } from '@/components/rank/rank-header';
import { RankCardList } from '@/components/rank/rank-card-list';
import { RankRevealView } from '@/components/rank/rank-reveal-view';
import { RankDuelResult } from '@/components/rank/rank-duel-result';
import {
  CircleNotch,
  Copy,
  Check,
  Users,
  ArrowLeft,
  Clock,
} from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { useI18n } from '@/lib/i18n';

interface RankParticipant {
  guestId: Id<'guestUsers'>;
  name: string;
  avatarSeed: string;
  totalScore: number;
  hasSubmittedCurrentRound: boolean;
  roundScores?: number[];
}

interface RankAnswerItem {
  answerKey: string;
  name: { en: string; ar: string } | string;
  value?: number;
  valueLabel?: { en: string; ar: string } | string;
}

const INTRO_COUNTDOWN_SECONDS = 3;
const SERVER_GRACE_PERIOD_MS = 1200;
const CODE_COPIED_RESET_MS = 2500;

export default function RankArenaPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { lang, t } = useI18n();
  const { guestId, sessionToken } = useGuestSession();


  const gameId = params.gameId as Id<'rankGames'>;

  const waitingForLegacyUpgrade = Boolean(guestId && !sessionToken);

  const gameState = useQuery(
    api.rank.queries.getGameState,
    waitingForLegacyUpgrade
      ? 'skip'
      : {
          gameId,
          guestId: guestId ?? undefined,
          sessionToken: sessionToken ?? undefined,
          locale: lang,
        },
  );

  const isDuel = Boolean(gameState?.mode === 'duel_private' || gameState?.mode === 'duel_public');

  const rematchState = useQuery(
    api.rank.queries.getRematchState,
    guestId && sessionToken && isDuel && gameState?.status === 'completed'
      ? { gameId, guestId, sessionToken }
      : 'skip',
  );

  useEffect(() => {
    if (rematchState?.status === 'accepted' && rematchState.rematchGameId) {
      router.push(`/rank/${rematchState.rematchGameId}`);
    }
  }, [rematchState?.status, rematchState?.rematchGameId, router]);

  // Detect abandonment
  useEffect(() => {
    if (gameState?.status === 'abandoned') {
      toast(lang === 'ar' ? 'تم إلغاء المبارزة' : 'Duel cancelled', 'info');
      router.replace('/rank');
    }
  }, [gameState?.status, router, toast, lang]);

  const submitRoundMutation = useMutation(api.rank.mutations.submitRound);
  const advanceRoundMutation = useMutation(api.rank.mutations.advanceRound);
  const createSoloMutation = useMutation(api.rank.mutations.createSoloGame);
  const requestRankRematch = useMutation(api.rank.mutations.requestRankRematch);
  const acceptRankRematch = useMutation(api.rank.mutations.acceptRankRematch);
  const declineRankRematch = useMutation(api.rank.mutations.declineRankRematch);
  const [isRematching, setIsRematching] = useState(false);
  const resolveExpiredMutation = useMutation(api.rank.mutations.resolveExpiredRound);
  const abandonGameMutation = useMutation(api.rank.mutations.abandonGame);

  const [customOrder, setCustomOrder] = useState<string[] | null>(null);
  const [prevRound, setPrevRound] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Pre-round 3-second reveal state
  const [introSecondsLeft, setIntroSecondsLeft] = useState<number | null>(null);

  // Calculate default order from gameState
  const defaultOrder = React.useMemo(() => {
    if (gameState?.question?.answers) {
      return (gameState.question.answers as RankAnswerItem[]).map((a) => a.answerKey);
    }
    return [];
  }, [gameState?.question?.answers]);

  // Synchronize when round changes without cascading renders (official React pattern)
  if (gameState && gameState.currentRoundIndex !== prevRound) {
    setPrevRound(gameState.currentRoundIndex);
    setCustomOrder(null);
    setIntroSecondsLeft(INTRO_COUNTDOWN_SECONDS);
  }

  const currentOrder = customOrder ?? defaultOrder;

  // Intro reveal countdown timer
  useEffect(() => {
    if (introSecondsLeft === null || introSecondsLeft <= 0) return;

    const timer = setTimeout(() => {
      setIntroSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : null));
    }, 1000);

    return () => clearTimeout(timer);
  }, [introSecondsLeft]);

  const resolveInFlightRef = useRef(false);

  // Authoritative fallback: auto-resolve expired round if server scheduler hasn't transitioned yet
  useEffect(() => {
    if (
      !gameState ||
      gameState.status !== 'round_active' ||
      !gameState.roundDeadline ||
      !guestId
    ) {
      return;
    }

    const checkExpired = () => {
      const isExpired =
        Date.now() >= (gameState.roundDeadline ?? 0) + SERVER_GRACE_PERIOD_MS + 1500;
      if (isExpired && !isSubmitting && !resolveInFlightRef.current) {
        resolveInFlightRef.current = true;
        resolveExpiredMutation({
          gameId,
          guestId,
          sessionToken: sessionToken ?? undefined,
        })
          .catch(() => {
            // ignore error if already resolving
          })
          .finally(() => {
            resolveInFlightRef.current = false;
          });
      }
    };

    const interval = setInterval(checkExpired, 1500);
    return () => clearInterval(interval);
  }, [gameState, gameId, guestId, sessionToken, isSubmitting, resolveExpiredMutation]);

  if (waitingForLegacyUpgrade || gameState === undefined) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <AppIcon icon={CircleNotch} size={32} weight="bold" className="text-game-accent animate-spin" />
        <span className="text-xs font-black uppercase text-muted font-stats">{t('common.loading')}</span>
      </div>
    );
  }

  if (gameState === null) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <Panel variant="highlight" className="max-w-sm p-6 text-center space-y-4">
          <h2 className="text-xl font-black text-white uppercase">Room Not Found</h2>
          <p className="text-xs text-muted">This game session has expired or does not exist.</p>
          <Button variant="primary" size="md" fullWidth onClick={() => router.push('/rank')}>
            Back to Rank Hub
          </Button>
        </Panel>
      </div>
    );
  }

  // isDuel already derived above
  const participants = (gameState.participants as RankParticipant[]) || [];
  const userParticipant = participants.find((p) => p.guestId === guestId);
  const opponentParticipant = participants.find((p) => p.guestId !== guestId);
  const hasSubmitted = userParticipant?.hasSubmittedCurrentRound ?? false;

  async function handleSubmitRanking() {
    if (isSubmitting || hasSubmitted || !guestId) return;
    setIsSubmitting(true);
    try {
      await submitRoundMutation({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
        submittedOrder: currentOrder,
      });
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || 'Failed to submit ranking', 'error');
    } finally {

      setIsSubmitting(false);
    }
  }

  async function handleAdvance() {
    if (isAdvancing || !guestId) return;
    setIsAdvancing(true);
    try {
      await advanceRoundMutation({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || 'Failed to advance', 'error');
    } finally {
      setIsAdvancing(false);
    }
  }

  async function handlePlayAgain() {
    if (!guestId || !gameState) {
      router.push('/rank');
      return;
    }
    try {
      const result = await createSoloMutation({
        guestId,
        sessionToken: sessionToken ?? undefined,
        roundCount: (gameState.roundCount || 3) as 3 | 5,
      });
      router.push(`/rank/${result.gameId}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || 'Failed to create new game', 'error');
    }
  }

  const handleRequestRematch = async () => {
    if (!guestId || !isDuel || isRematching) return;
    setIsRematching(true);
    try {
      await requestRankRematch({
        completedGameId: gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      toast(lang === 'ar' ? 'تم إرسال دعوة إعادة الماتش للمنافس' : 'Rematch invitation sent to opponent', 'info');
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || 'Failed to request rematch', 'error');
    } finally {
      setIsRematching(false);
    }
  };

  const handleAcceptRematch = async () => {
    if (!guestId || !isDuel || isRematching) return;
    setIsRematching(true);
    try {
      const res = await acceptRankRematch({
        completedGameId: gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      if (res?.rematchGameId) {
        router.push(`/rank/${res.rematchGameId}`);
      }
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || 'Failed to accept rematch', 'error');
    } finally {
      setIsRematching(false);
    }
  };

  const handleDeclineRematch = async () => {
    if (!guestId || !isDuel) return;
    try {
      await declineRankRematch({
        completedGameId: gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      toast(lang === 'ar' ? 'تم رفض طلب الإعادة' : 'Rematch declined', 'info');
    } catch {
      // silent
    }
  };

  function handleCopyCode() {
    if (gameState?.code && navigator.clipboard) {
      navigator.clipboard.writeText(gameState.code);
      setCopied(true);
      toast('Room code copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), CODE_COPIED_RESET_MS);
    }
  }

  async function handleAbandon() {
    if (!guestId) return;
    // Direct cancel: immediate route to Rank Hub
    router.replace('/rank');
    toast(lang === 'ar' ? 'تم إلغاء المبارزة' : 'Duel cancelled', 'info');

    abandonGameMutation({
      gameId,
      guestId,
      sessionToken: sessionToken ?? undefined,
    }).catch(() => {});
  }

  // ── 1. WAITING LOBBY (Duel Mode) ──────────────────────────────────
  if (gameState.status === 'waiting') {
    return (
      <article className="animate-fade-in mx-auto flex max-w-lg flex-col items-center gap-6 px-3 py-8 text-center select-none">
        <div className="apple-glass-elevated relative w-full rounded-3xl p-6 sm:p-8 border border-white/18 shadow-[0_24px_50px_var(--et-shade-70)] backdrop-blur-3xl space-y-6">
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-44 w-72 rounded-full bg-game-accent/15 blur-3xl" />

          <div className="relative space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-game-accent/50 bg-game-accent/15 px-3 py-1 shadow-sm">
              <AppIcon icon={Users} size={14} weight="fill" className="text-game-accent" />
              <span className="text-micro sm:text-xs font-black uppercase tracking-wider text-game-accent">
                {lang === 'ar' ? 'في انتظار المنافس' : 'Waiting for Opponent'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase font-display tracking-tight">
              {lang === 'ar' ? 'غرفة المواجهة 1 ضد 1' : '1v1 Duel Lobby'}
            </h2>
            <p className="text-xs text-foreground">
              {lang === 'ar'
                ? 'شارك هذا الكود مع منافسك لبدء المواجهة:'
                : 'Share this code with your rival to start the match:'}
            </p>
          </div>

          {/* Apple Glass Room Code Card */}
          <div className="relative p-4 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between shadow-inner">
            <span className="text-2xl sm:text-3xl font-stats font-black text-white tracking-[0.24em] pl-2">
              {gameState.code}
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCopyCode}
              leftIcon={<AppIcon icon={copied ? Check : Copy} size={16} weight="bold" className="text-game-on-accent" />}
              className="bg-gradient-to-r from-game-accent to-game-accent-light text-game-on-accent font-black rounded-xl shadow-[0_4px_16px_var(--game-glow)]"
            >
              {copied ? t('common.copied') : t('common.copy')}
            </Button>
          </div>

          {/* SharePlay Radar Pulse */}
          <div className="relative flex items-center justify-center gap-2 text-xs text-game-accent font-black uppercase">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-game-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-game-accent" />
            </span>
            <span>{lang === 'ar' ? 'رادار الغرفة نشط • في انتظار دخول المنافس...' : 'Room radar active • Waiting for rival to connect...'}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAbandon}
          className="btn-haptic text-xs text-muted hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer font-black uppercase tracking-wider"
        >
          <AppIcon icon={ArrowLeft} size={14} weight="bold" />
          <span>{lang === 'ar' ? 'إلغاء والعودة لمركز الرانك' : 'Cancel and return to Rank Hub'}</span>
        </button>
      </article>
    );
  }


  // ── 2. FINAL COMPLETED RESULT SCREEN ──────────────────────────────
  if (gameState.status === 'completed') {
    const primaryParticipant = userParticipant ?? (isDuel ? participants[0] : participants[0]);
    const secondaryParticipant = userParticipant
      ? opponentParticipant
      : (isDuel ? participants[1] : undefined);

    const userSummary = {
      guestId: primaryParticipant?.guestId || guestId || 'viewer',
      name: primaryParticipant?.name || 'Player 1',
      avatarSeed: primaryParticipant?.avatarSeed || 'you',
      totalScore: primaryParticipant?.totalScore || 0,
      roundScores: primaryParticipant?.roundScores || [],
    };

    const opponentSummary = secondaryParticipant
      ? {
          guestId: secondaryParticipant.guestId,
          name: secondaryParticipant.name,
          avatarSeed: secondaryParticipant.avatarSeed,
          totalScore: secondaryParticipant.totalScore,
          roundScores: secondaryParticipant.roundScores || [],
        }
      : undefined;

    return (
      <RankDuelResult
        isDuel={isDuel}
        user={userSummary}
        opponent={opponentSummary}
        winnerId={gameState.winnerId}
        roundCount={gameState.roundCount}
        onPlayAgain={handlePlayAgain}
        onGoHome={() => router.push('/rank')}
        rematchState={gameState.isPlayer ? rematchState : undefined}
        onRequestRematch={gameState.isPlayer ? handleRequestRematch : undefined}
        onAcceptRematch={gameState.isPlayer ? handleAcceptRematch : undefined}
        onDeclineRematch={gameState.isPlayer ? handleDeclineRematch : undefined}
        isRematching={isRematching}
      />
    );
  }

  // ── 3. REVEAL STATE (Post-Submission) ──────────────────────────────
  if (gameState.status === 'round_reveal' && gameState.question) {
    const roundResults = gameState.currentRoundResult?.results || [];
    const userResult = roundResults.find((r) => r.guestId === guestId);
    const opponentResult = roundResults.find((r) => r.guestId !== guestId);

    return (
      <article className="mx-auto flex max-w-md lg:max-w-lg xl:max-w-xl w-full flex-col gap-2 sm:gap-3 px-3 select-none relative items-center justify-center">
        <RankHeader
          currentRound={gameState.currentRoundIndex + 1}
          totalRounds={gameState.roundCount}
          category={gameState.question?.category}
          isDuel={isDuel}
          participants={gameState.participants}
          currentGuestId={guestId ?? undefined}
        />

        <RankRevealView
          questionTitle={gameState.question.title}
          answers={gameState.question.answers || []}
          userDeltas={userResult?.cardDeltas || []}
          userRoundScore={userResult?.roundScore ?? 0}
          opponentRoundScore={opponentResult?.roundScore}
          opponentName={opponentParticipant?.name}
          isDuel={isDuel}
          isLastRound={gameState.currentRoundIndex >= gameState.roundCount - 1}
          onAdvance={handleAdvance}
          isAdvancing={isAdvancing}
        />
      </article>
    );
  }

  // ── 4. ACTIVE ROUND GAMEPLAY ───────────────────────────────────────
  return (
    <article className="mx-auto flex max-w-md lg:max-w-lg xl:max-w-xl w-full flex-col gap-2 sm:gap-3 px-2 sm:px-3 py-1 sm:py-2 select-none relative items-center">
      <RankHeader
        currentRound={gameState.currentRoundIndex + 1}
        totalRounds={gameState.roundCount}
        deadline={gameState.roundDeadline}
        onTimeExpired={handleSubmitRanking}
        category={gameState.question?.category}
        isDuel={isDuel}
        participants={gameState.participants}
        currentGuestId={guestId ?? undefined}
      />

      {/* Pre-Round Question Reveal Overlay — Apple Keynote Presentation */}
      {introSecondsLeft !== null && introSecondsLeft > 0 && gameState.question && (
        <div className="apple-glass-elevated absolute inset-0 z-30 flex flex-col items-center justify-center rounded-3xl p-6 text-center space-y-5 animate-fade-in border border-white/25 backdrop-blur-3xl shadow-[0_24px_60px_var(--et-shade-85)]">
          <div className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(ellipse_at_center,var(--game-tint),transparent_70%)]" />

          <div className="relative inline-flex items-center gap-1.5 rounded-full border border-game-accent/50 bg-game-accent/15 px-3 py-1 shadow-sm">
            <AppIcon icon={Clock} size={15} weight="fill" className="text-game-accent" />
            <span className="text-micro sm:text-xs font-black uppercase tracking-wider text-game-accent">
              {t('rank.roundStarting', {
                round: gameState.currentRoundIndex + 1,
                sec: introSecondsLeft,
              })}
            </span>
          </div>

          <h2 className="relative text-xl sm:text-2xl font-black text-white tracking-tight leading-snug font-display max-w-sm">
            {gameState.question.title}
          </h2>

          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-game-accent to-game-accent-light text-game-on-accent font-black text-3xl flex items-center justify-center font-stats shadow-[0_0_28px_var(--game-glow)] border-2 border-white/80 animate-pulse">
              {introSecondsLeft}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIntroSecondsLeft(null)}
            className="btn-haptic relative text-micro sm:text-xs text-muted hover:text-white font-black uppercase tracking-wider transition-colors cursor-pointer py-1 px-3 rounded-full border border-white/10 hover:border-white/20 bg-white/5"
          >
            {t('rank.skipCountdown')}
          </button>
        </div>
      )}

      {gameState.question && (
        <RankCardList
          questionTitle={gameState.question.title}
          items={gameState.question.answers || []}
          currentOrder={currentOrder}
          onOrderChange={(order) => setCustomOrder(order)}
          onSubmit={handleSubmitRanking}
          isSubmitting={isSubmitting}
          hasSubmitted={hasSubmitted}
        />
      )}
    </article>
  );
}
