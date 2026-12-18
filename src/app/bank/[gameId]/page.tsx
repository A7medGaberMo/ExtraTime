'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { useToast } from '@/components/shared/toast';
import { useGuestSession } from '@/hooks/use-guest-session';
import { useBankHeartbeat } from '@/hooks/use-bank-heartbeat';
import { useI18n } from '@/lib/i18n';
import { CircularTimer } from '@/components/bank/circular-timer';
import { StreakLadder } from '@/components/bank/streak-ladder';
import { QuestionCard } from '@/components/bank/question-card';
import { BankActionControls } from '@/components/bank/bank-action-controls';
import { SpectatorArena } from '@/components/bank/spectator-arena';
import { SuddenDeathModal } from '@/components/bank/sudden-death-modal';
import { ResultsModal } from '@/components/bank/results-modal';
import { GameShell } from '@/components/game-ui';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { AppIcon } from '@/components/ui/app-icon';
import {
  ArrowLeft,
  Copy,
  Check,
  Users,
  CircleNotch,
  SpeakerHigh,
  SpeakerSlash,
  SignOut,
  Vault,
  Flame,
  Trophy,
} from '@phosphor-icons/react';
import { sfx, isAudioMuted, toggleAudioMuted } from '@/lib/sfx';

const BANK_TOTAL_QUESTIONS = 12;
const BANK_TOTAL_SPRINT_DURATION_MS = 90_000;
const ANSWER_FEEDBACK_DELAY_MS = 800;

export default function BankArenaPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const isArabic = lang === 'ar';

  const gameId = params.gameId as Id<'bankGames'>;
  const { guestId, sessionToken, isUpgrading, ensureGuestId } = useGuestSession();

  // Auto-bootstrap guest session if user visits room URL directly
  useEffect(() => {
    if (!guestId) {
      void ensureGuestId();
    }
  }, [guestId, ensureGuestId]);

  // Single unified reactive query (includes sanitized currentQuestion — cuts active subscriptions in half)
  const game = useQuery(
    api.bank.queries.getGame,
    guestId && !isUpgrading
      ? { gameId, guestId, sessionToken: sessionToken ?? undefined }
      : 'skip'
  );

  const rematchState = useQuery(
    api.bank.queries.getRematchState,
    guestId && sessionToken && game?.mode !== 'solo' && game?.status === 'completed'
      ? { gameId, guestId, sessionToken }
      : 'skip'
  );

  useEffect(() => {
    if (rematchState?.status === 'accepted' && rematchState.rematchGameId) {
      router.push(`/bank/${rematchState.rematchGameId}`);
    }
  }, [rematchState?.status, rematchState?.rematchGameId, router]);
  const currentQuestion = game?.currentQuestion ?? null;

  // Mutations
  const submitAnswer = useMutation(api.bank.mutations.submitAnswer);
  const bankPoints = useMutation(api.bank.mutations.bankPoints);
  const passQuestion = useMutation(api.bank.mutations.passQuestion);
  const handleTimeExpiry = useMutation(api.bank.mutations.handleTimeExpiry);
  const claimOpponentAbandon = useMutation(api.bank.mutations.claimOpponentAbandon);
  const forfeitMatch = useMutation(api.bank.mutations.forfeitMatch);
  const submitSuddenDeathAnswer = useMutation(api.bank.mutations.submitSuddenDeathAnswer);
  const handleSuddenDeathTimeExpiry = useMutation(api.bank.mutations.handleSuddenDeathTimeExpiry);
  const requestBankRematch = useMutation(api.bank.mutations.requestBankRematch);
  const acceptBankRematch = useMutation(api.bank.mutations.acceptBankRematch);
  const declineBankRematch = useMutation(api.bank.mutations.declineBankRematch);

  // Local UI state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [confirmForfeitOpen, setConfirmForfeitOpen] = useState(false);
  const [isBanking, setIsBanking] = useState(false);
  const [isPassing, setIsPassing] = useState(false);
  const [isSubmittingSD, setIsSubmittingSD] = useState(false);
  const [isRematching, setIsRematching] = useState(false);
  const isAnySubmitting = isAnswering || isBanking || isPassing;
  const [copiedCode, setCopiedCode] = useState(false);
  const [muted, setMuted] = useState(() => isAudioMuted());

  // Freeze the displayed question so it doesn't snap away instantly upon answer submission
  const [displayedQuestion, setDisplayedQuestion] = useState(currentQuestion);
  const [revealedCorrectId, setRevealedCorrectId] = useState<string | null>(null);

  if (currentQuestion && currentQuestion._id !== displayedQuestion?._id && !isAnswering) {
    setDisplayedQuestion(currentQuestion);
    setRevealedCorrectId(null);
  }

  // Heartbeat integration (duel modes only — zero unnecessary Solo writes/invalidations)
  const isMatchActive =
    (game?.status === 'in_progress' || game?.status === 'sudden_death') && game?.mode !== 'solo';
  useBankHeartbeat(gameId, guestId, sessionToken, isMatchActive);

  // Sound toggle
  const handleToggleSound = () => {
    const next = toggleAudioMuted();
    setMuted(next);
  };

  // Copy code helper
  const handleCopyCode = async () => {
    if (!game?.code) return;
    try {
      await navigator.clipboard.writeText(game.code);
      setCopiedCode(true);
      sfx.tap();
      setTimeout(() => setCopiedCode(false), 2000);
      toast({
        title: isArabic ? 'تم نسخ الكود' : 'Code Copied',
        message: game.code,
        type: 'success',
      });
    } catch {
      // ignore
    }
  };

  // Submit Answer handler
  const handleAnswerSelect = async (optionId: string) => {
    if (!game || !guestId || isAnySubmitting || game.status !== 'in_progress') return;
    setSelectedOptionId(optionId);
    setIsAnswering(true);

    try {
      const res = await submitAnswer({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
        optionId,
      });

      if (res.expired) {
        sfx.wipeout();
        sfx.haptic('warning');
        toast({
          title: isArabic ? 'انتهى الوقت' : "Time's Up",
          message: isArabic ? 'انتهت الجولة!' : 'Run expired!',
          type: 'warning',
        });
      } else if (res.correct) {
        sfx.goal();
        sfx.haptic('success');
        setRevealedCorrectId(res.correctOptionId || optionId);
      } else {
        sfx.wipeout();
        sfx.haptic('error');
        setRevealedCorrectId(res.correctOptionId || null);
      }
      
      // Delay so the user can see the outcome (green/red flash) before moving to next question
      await new Promise((resolve) => setTimeout(resolve, ANSWER_FEEDBACK_DELAY_MS));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit answer';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setSelectedOptionId(null);
      setIsAnswering(false);
    }
  };

  // Bank Points handler
  const handleBank = async () => {
    if (!game || !guestId || isAnySubmitting || game.status !== 'in_progress') return;
    setIsBanking(true);
    try {
      const res = await bankPoints({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      if (res.banked && res.banked > 0) {
        sfx.bank();
        sfx.haptic('success');
        toast({
          title: isArabic ? 'تم التبنيك!' : 'Points Banked!',
          message: isArabic ? `+${res.banked} نقطة مضمونة` : `+${res.banked} points secured!`,
          type: 'success',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to bank';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setIsBanking(false);
    }
  };

  // Pass Question handler
  const handlePass = async () => {
    if (!game || !guestId || isAnySubmitting || game.status !== 'in_progress') return;
    setIsPassing(true);
    try {
      await passQuestion({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      sfx.tap();
      sfx.haptic('warning');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to pass';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setIsPassing(false);
    }
  };

  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  // Memoized timer expiration handler so CircularTimer does not recreate its 100ms interval every render
  const handleCountdownExpire = useCallback(async () => {
    const g = gameRef.current;
    if (!g || !guestId || g.status !== 'in_progress') return;
    try {
      await handleTimeExpiry({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
        expectedRound: g.currentRound,
        expectedTurnPlayerIndex: g.activeTurnPlayerIndex,
      });
    } catch {
      // fallback handled by authoritative server scheduler
    }
  }, [gameId, guestId, sessionToken, handleTimeExpiry]);

  // Claim Abandonment Victory
  const handleClaimVictory = async () => {
    if (!game || !guestId) return;
    try {
      await claimOpponentAbandon({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      sfx.victory();
      sfx.haptic('success');
      toast({
        title: isArabic ? 'فوز بالانسحاب!' : 'Victory by Forfeit!',
        message: isArabic ? 'المنافس غير متصل' : 'Opponent disconnected',
        type: 'success',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Claim failed';
      toast({ title: isArabic ? 'تنبيه' : 'Notice', message: msg, type: 'info' });
    }
  };

  // Detect match abandonment → notify and return directly to bank hub
  useEffect(() => {
    if (game?.status === 'abandoned') {
      toast(isArabic ? 'تم إلغاء الماتش' : 'Match cancelled', 'info');
      router.replace('/bank');
    }
  }, [game?.status, router, toast, isArabic]);

  // Execute forfeit / cancel match
  const executeForfeit = async () => {
    if (!game || !guestId) return;
    setConfirmForfeitOpen(false);

    // Direct cancel: immediate route to Bank Hub
    router.replace('/bank');
    toast(isArabic ? 'تم إلغاء الغرفة' : 'Lobby cancelled', 'info');

    try {
      await forfeitMatch({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
    } catch {}
  };

  // Forfeit / Cancel Match
  const handleForfeit = async () => {
    if (!game || !guestId) return;
    const isWaiting = game.status === 'waiting';
    if (!isWaiting) {
      setConfirmForfeitOpen(true);
      return;
    }
    await executeForfeit();
  };

  // Sudden Death answer handler
  const handleSuddenDeathSelect = async (optionId: string) => {
    if (!game || !guestId || game.status !== 'sudden_death' || isSubmittingSD || !isSuddenDeathTurn) return;
    setIsSubmittingSD(true);
    setSelectedOptionId(optionId);
    try {
      const res = await submitSuddenDeathAnswer({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
        optionId,
      });
      if (res.winner) {
        if (res.winner === guestId) {
          sfx.victory();
        } else {
          sfx.runnerUp();
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Shootout error';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setIsSubmittingSD(false);
      setSelectedOptionId(null);
    }
  };

  // Sudden Death 15s Timer Expiry (memoized so CircularTimer does not reset interval every render)
  const handleSuddenDeathExpire = useCallback(async () => {
    const g = gameRef.current;
    if (!g || !guestId || g.status !== 'sudden_death') return;
    try {
      await handleSuddenDeathTimeExpiry({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
        expectedPairIndex: g.suddenDeathState?.pairIndex ?? 1,
        expectedTurnPlayerIndex: g.activeTurnPlayerIndex,
      });
    } catch {
      // Server authoritative scheduler provides fallback
    }
  }, [gameId, guestId, sessionToken, handleSuddenDeathTimeExpiry]);

  // Unified Rematch action (creates linked rematch room or joins pending challenge)
  const handleRematch = async () => {
    if (!game || !guestId || isRematching) return;
    setIsRematching(true);
    try {
      const res = await requestBankRematch({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      if (isSolo) {
        router.push(`/bank/${res.gameId}`);
      } else {
        toast({
          title: isArabic ? 'تم إرسال الدعوة' : 'Rematch Sent',
          message: isArabic ? 'في انتظار موافقة المنافس...' : 'Waiting for opponent to accept...',
          type: 'info',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Rematch failed';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setIsRematching(false);
    }
  };

  const handleAcceptRematch = async () => {
    if (!game || !guestId || isRematching) return;
    setIsRematching(true);
    try {
      const res = await acceptBankRematch({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      if (res?.gameId) {
        router.push(`/bank/${res.gameId}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to accept rematch';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setIsRematching(false);
    }
  };

  const handleDeclineRematch = async () => {
    if (!game || !guestId) return;
    try {
      await declineBankRematch({
        gameId,
        guestId,
        sessionToken: sessionToken ?? undefined,
      });
      toast({
        title: isArabic ? 'تم الرفض' : 'Declined',
        message: isArabic ? 'تم رفض طلب الإعادة' : 'Rematch declined',
        type: 'info',
      });
    } catch {
      // silent
    }
  };

  // Loading Screen
  if (!guestId || isUpgrading || game === undefined) {
    return (
      <div
        className="min-h-[100dvh] relative flex flex-col items-center justify-center p-4 selection:bg-game-accent/20 overflow-hidden animate-fade-in"
        style={{
          background:
            'radial-gradient(ellipse 26rem 22rem at 50% 42%, color-mix(in srgb, var(--game-accent) 10%, transparent), transparent 72%), var(--page-bg)',
        }}
      >
        <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full bg-game-accent/[0.06] blur-[72px]" />

        <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-4">
          {/* Vault Prep Card */}
          <div className="w-full apple-glass-elevated bg-gradient-to-br from-surface/92 via-surface/78 to-game-accent/[0.06] rounded-3xl p-6 sm:p-7 flex flex-col items-center justify-center gap-4 text-center border border-game-accent/20 shadow-[var(--et-shadow-elev-2)] backdrop-blur-2xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-game-accent/50 to-transparent" />

            <div className="relative flex items-center justify-center">
              <span className="absolute h-16 w-16 rounded-2xl border border-game-accent/25 animate-ping opacity-30" />
              <div className="relative w-14 h-14 rounded-2xl bg-game-accent/12 border border-game-accent/30 flex items-center justify-center text-game-accent shadow-[0_0_20px_var(--game-glow)]">
                <AppIcon icon={Vault} size={28} weight="duotone" className="animate-pulse" />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-stats font-black uppercase tracking-[0.2em] text-game-accent">
                {isArabic ? 'بنك • صالة التحدي' : 'BANK ARENA'}
              </span>
              <h2 className={`text-lg sm:text-xl font-black text-white tracking-tight ${isArabic ? 'font-cairo' : 'font-display'}`}>
                {isArabic ? 'جاري تجهيز صالة بنك...' : 'Opening the Vault...'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-muted mt-0.5">
                <AppIcon icon={CircleNotch} size={14} className="text-game-accent animate-spin" />
                <span className={isArabic ? 'font-cairo' : 'font-ui'}>
                  {isArabic ? 'الاتصال بالقاعة وتجهيز الأسئلة...' : 'Connecting & loading questions...'}
                </span>
              </div>
            </div>

            {/* Subtle Arena Skeleton Preview */}
            <div className="w-full pt-3 border-t border-white/[0.07] space-y-2.5 opacity-60">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < 3 ? 'bg-game-accent/35' : 'bg-white/[0.08]'
                    }`}
                  />
                ))}
              </div>
              <div className="h-10 w-full rounded-xl bg-white/[0.04] border border-white/[0.06] animate-pulse" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-9 rounded-xl bg-white/[0.04] border border-white/[0.06] animate-pulse" />
                <div className="h-9 rounded-xl bg-white/[0.04] border border-white/[0.06] animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not Found Screen
  if (!game) {
    return (
      <div
        className="min-h-screen relative flex flex-col items-center justify-center p-4 text-center animate-fade-in overflow-hidden"
        style={{ background: 'var(--page-bg)' }}
      >
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 rounded-full bg-game-accent/10 blur-[110px]" />
        <div className="apple-glass-elevated relative z-10 rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-center max-w-sm border border-white/12 shadow-[var(--et-shadow-elev-3)] backdrop-blur-3xl overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-danger/50 to-transparent" />
          <div className="w-14 h-14 rounded-2xl bg-danger/12 border border-danger/25 flex items-center justify-center text-danger shadow-sm">
            <AppIcon icon={Vault} size={28} weight="duotone" />
          </div>
          <h2 className={`text-xl font-bold text-white ${isArabic ? 'font-cairo' : 'font-display'}`}>
            {isArabic ? 'الماتش غير موجود أو انتهى' : 'Match Not Found'}
          </h2>
          <Button
            variant="gold"
            onClick={() => router.push('/bank')}
            className="w-full bg-gradient-to-r from-game-accent-light via-game-accent to-game-accent-deep rtl:bg-gradient-to-l text-game-on-accent font-black shadow-lg shadow-game-accent/25 rounded-2xl cursor-pointer"
          >
            <span className={isArabic ? 'font-cairo font-bold' : 'font-display font-bold'}>
              {isArabic ? 'الرجوع إلى مركز بنك' : 'Back to Bank Hub'}
            </span>
          </Button>
        </div>
      </div>
    );
  }

  // Participants resolution
  const isSolo = game.mode === 'solo';
  const myParticipant =
    game.participants.find((p) => p.guestId === guestId) || game.participants[0];
  const opponent = game.participants.find((p) => p.guestId !== guestId);

  const isMyTurn =
    isSolo || game.participants[game.activeTurnPlayerIndex]?.guestId === guestId;

  const isSuddenDeathTurn =
    game.status === 'sudden_death' &&
    game.participants[game.activeTurnPlayerIndex]?.guestId === guestId;

  // --- LOBBY WAITING SCREEN (Duel Mode) ---
  if (game.status === 'waiting') {
    return (
      <article
        className="min-h-screen relative flex flex-col items-center justify-center px-4 py-8 text-center select-none overflow-hidden animate-fade-in"
        style={{ background: 'var(--page-bg)' }}
      >
        <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-80 rounded-full bg-game-accent/10 blur-[120px]" />

        <div className="apple-glass-elevated relative w-full max-w-md rounded-3xl p-6 sm:p-8 border border-white/14 shadow-[var(--et-shadow-elev-3)] backdrop-blur-3xl space-y-6 overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-game-accent/50 to-transparent" />
          <div className="relative space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-game-accent/35 bg-game-accent/10 px-3 py-1 shadow-sm">
              <AppIcon icon={Users} size={14} weight="fill" className="text-game-accent" />
              <span className={`text-xs font-black uppercase tracking-wider text-game-accent ${isArabic ? 'font-cairo' : 'font-barlow-condensed'}`}>
                {isArabic ? 'في انتظار المنافس' : 'Waiting for Opponent'}
              </span>
            </div>

            <h2 className={`text-2xl sm:text-3xl font-black text-white uppercase tracking-tight ${isArabic ? 'font-cairo' : 'font-display'}`}>
              {isArabic ? 'غرفة مواجهة بنك 1 ضد 1' : '1v1 Bank Duel Lobby'}
            </h2>
            <p className={`text-xs text-foreground ${isArabic ? 'font-cairo' : 'font-ui'}`}>
              {isArabic
                ? 'شارك هذا الكود مع منافسك لبدء المواجهة:'
                : 'Share this code with your rival to start the match:'}
            </p>
          </div>

          {/* Apple Glass Room Code Card */}
          <div className="relative p-4 rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-between shadow-inner">
            <span className="text-2xl sm:text-3xl font-stats font-black text-white tracking-[0.24em] ps-2">
              {game.code}
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCopyCode}
              leftIcon={<AppIcon icon={copiedCode ? Check : Copy} size={16} weight="bold" className="text-game-on-accent" />}
              className="bg-gradient-to-r from-game-accent-light via-game-accent to-game-accent-deep rtl:bg-gradient-to-l text-game-on-accent font-black rounded-xl shadow-[0_4px_16px_var(--game-glow)] cursor-pointer"
            >
              <span className={isArabic ? 'font-cairo font-bold' : 'font-display font-bold'}>
                {copiedCode ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}
              </span>
            </Button>
          </div>

          {/* SharePlay Radar Pulse */}
          <div className="relative flex items-center justify-center gap-2 text-xs text-game-accent font-black uppercase">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-game-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-game-accent" />
            </span>
            <span className={isArabic ? 'font-cairo' : 'font-ui'}>
              {isArabic
                ? 'رادار الغرفة نشط • في انتظار دخول المنافس...'
                : 'Room radar active • Waiting for rival to connect...'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleForfeit}
          className="btn-haptic text-xs text-muted hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer font-black uppercase tracking-wider mt-5"
        >
          <AppIcon icon={ArrowLeft} size={14} weight="bold" />
          <span className={isArabic ? 'font-cairo' : 'font-ui'}>
            {isArabic ? 'إلغاء والعودة لمركز بنك' : 'Cancel and return to Bank Hub'}
          </span>
        </button>
      </article>
    );
  }

  // --- ACTIVE GAMEPLAY ARENA ---
  return (
    <GameShell
      game="bank"
      className="selection:bg-game-accent selection:text-game-on-accent"
      bodyClassName="flex flex-col"
      header={
        /* 🧭 Top Unified Navigation & HUD Header — Fixed 56px/64px single-line rhythm */
      <header className="sticky top-0 z-40 bg-canvas/85 backdrop-blur-xl border-b border-white/10 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 select-none shrink-0">
        {/* Left: Back & Question / Round info */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => router.push('/bank')}
            className="btn-haptic w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label={t('common.back')}
          >
            <AppIcon icon={ArrowLeft} size={16} weight="bold" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <div className="hidden md:flex w-8 h-8 rounded-xl bg-game-accent/10 border border-game-accent/25 items-center justify-center text-game-accent shrink-0">
              <AppIcon icon={Vault} size={18} weight="duotone" />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className={`text-xs sm:text-sm font-black tracking-wide text-white ${isArabic ? 'font-cairo' : 'font-display'}`}>
                  {isArabic ? 'بنك' : 'BANK'}
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-white/10 text-game-accent font-stats tabular-nums shrink-0">
                  {Math.min(game.currentQuestionIndex + 1, BANK_TOTAL_QUESTIONS)}/{BANK_TOTAL_QUESTIONS}
                </span>
              </div>
              <span className={`text-[10px] text-muted font-medium hidden xs:inline-block truncate ${isArabic ? 'font-cairo' : 'font-ui'}`}>
                {isSolo
                  ? isArabic
                    ? 'تحدي الـ 90 ثانية'
                    : '90s Solo Sprint'
                  : isArabic
                    ? `جولة ${game.currentRound}/2`
                    : `Round ${game.currentRound}/2`}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Live Banked Score & Pot Counters */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Safe Banked Score */}
          <div className="apple-glass-card flex items-center gap-1 sm:gap-1.5 border border-game-accent/25 bg-game-accent/[0.07] px-2 sm:px-3 py-1 rounded-xl shadow-inner shrink-0">
            <span className="text-[9px] sm:text-[10px] font-bold text-game-accent uppercase hidden xs:inline font-stats">
              {isArabic ? 'المضمون' : 'Banked'}
            </span>
            <span className="text-xs sm:text-sm font-black font-stats text-white tabular-nums">
              {myParticipant.totalBankedScore} <span className="text-[9px] sm:text-[10px] text-game-accent font-sans">pts</span>
            </span>
          </div>

          {/* If Duel: Opponent Score */}
          {!isSolo && opponent && (
            <div className="apple-glass-card flex items-center gap-1 sm:gap-1.5 border border-white/10 bg-surface/60 px-2 sm:px-3 py-1 rounded-xl text-foreground shrink-0">
              <span className="text-[9px] sm:text-[10px] text-muted hidden md:inline truncate max-w-[80px]">{opponent.name}</span>
              <span className="text-xs sm:text-sm font-black font-stats text-game-accent tabular-nums">
                {opponent.totalBankedScore} pts
              </span>
            </div>
          )}

          {/* Live At-Risk Pot (glowing gold pill if unbankedPoints > 0) */}
          {game.unbankedPoints > 0 && (
            <div className="flex items-center gap-1 sm:gap-1.5 border border-game-accent/50 bg-game-accent/20 px-2 sm:px-2.5 py-1 rounded-xl shadow-[0_0_15px_var(--game-glow)] animate-pulse text-game-accent shrink-0">
              <AppIcon icon={Flame} size={13} weight="fill" className="text-game-accent shrink-0" />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase hidden sm:inline font-stats">
                {isArabic ? 'معلق' : 'Pot'}
              </span>
              <span className="text-xs sm:text-sm font-black font-stats tabular-nums">
                +{game.unbankedPoints}
              </span>
            </div>
          )}
        </div>

        {/* Right: Circular Timer & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {game.runDeadline && (
            <div className="shrink-0">
              <CircularTimer
                deadline={game.runDeadline}
                totalDurationMs={BANK_TOTAL_SPRINT_DURATION_MS}
                size={38}
                strokeWidth={3}
                onExpire={handleCountdownExpire}
              />
            </div>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              className="btn-haptic w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? (
                <AppIcon icon={SpeakerSlash} size={15} weight="bold" />
              ) : (
                <AppIcon icon={SpeakerHigh} size={15} weight="bold" />
              )}
            </button>

            {!isSolo && (
              <button
                type="button"
                onClick={handleForfeit}
                title={isArabic ? 'انسحاب' : 'Forfeit'}
                aria-label={isArabic ? 'انسحاب' : 'Forfeit'}
                className="btn-haptic w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-danger/10 border border-danger/25 flex items-center justify-center text-danger hover:bg-danger/20 transition-colors cursor-pointer shrink-0"
              >
                <AppIcon icon={SignOut} size={15} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </header>
      }
    >

      {/* 🏟️ Main Pitch Content — Exact Same Invariant max-w-md Frame as Rank */}
      <main className="max-w-md mx-auto w-full px-3 py-2 sm:px-4 sm:py-3 flex flex-col justify-center gap-2 sm:gap-2.5 flex-1 min-h-0 select-none">
        {/* CASE 1: Opponent Turn (Render Live Spectator Arena) */}
        {!isSolo && !isMyTurn && opponent ? (
          <SpectatorArena
            opponent={opponent}
            currentRound={game.currentRound}
            runDeadline={game.runDeadline}
            currentQuestionIndex={game.currentQuestionIndex}
            currentStreak={game.currentStreak}
            unbankedPoints={game.unbankedPoints}
            lastAction={game.lastAction}
            currentQuestion={currentQuestion}
            lang={lang}
            onClaimVictory={handleClaimVictory}
          />
        ) : (
          /* CASE 2: My Active Turn (Render Active Runner Controls) */
          <div className="w-full flex flex-col gap-2 sm:gap-2.5 min-h-0">
            {/* 🎯 Prominent Apple-Style Duel Turn Capsule */}
            {!isSolo && opponent && (
              <div className="w-full bg-gradient-to-r from-game-accent/10 via-game-accent/15 to-game-accent/10 border border-game-accent/30 rounded-2xl px-3 sm:px-3.5 py-1.5 flex items-center justify-between animate-fade-in shrink-0">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-game-accent opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-game-accent" />
                  </span>
                  <span className={`text-xs sm:text-sm font-black text-game-accent tracking-wide ${isArabic ? 'font-cairo' : 'font-display'}`}>
                    {isArabic ? `دورك الآن · الجولة ${game.currentRound}/2` : `YOUR TURN · Round ${game.currentRound}/2`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-stats font-bold text-white">
                  {myParticipant.totalBankedScore > opponent.totalBankedScore ? (
                    <span className="text-game-accent bg-game-accent/15 border border-game-accent/30 px-2 py-0.5 rounded-full">
                      {isArabic
                        ? `متقدم بـ +${myParticipant.totalBankedScore - opponent.totalBankedScore}`
                        : `Leading by +${myParticipant.totalBankedScore - opponent.totalBankedScore}`}
                    </span>
                  ) : myParticipant.totalBankedScore < opponent.totalBankedScore ? (
                    <span className="text-game-accent-light bg-game-accent/20 border border-game-accent/40 px-2 py-0.5 rounded-full">
                      {isArabic
                        ? `تحتاج +${opponent.totalBankedScore - myParticipant.totalBankedScore + 1} للتفوق`
                        : `Need +${opponent.totalBankedScore - myParticipant.totalBankedScore + 1} to lead`}
                    </span>
                  ) : (
                    <span className="text-foreground bg-white/10 px-2 py-0.5 rounded-full">
                      {isArabic ? 'النتيجة متعادلة' : 'Tied Score'}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Top Multiplier Rail */}
            <div className="w-full shrink-0">
              <StreakLadder
                currentStreak={game.currentStreak}
                unbankedPoints={game.unbankedPoints}
                bankedPoints={myParticipant.totalBankedScore}
                variant="horizontal"
                lang={lang}
              />
            </div>

            {/* Active Question Card OR Sprint Complete Final Bank Phase */}
            {game.currentQuestionIndex >= BANK_TOTAL_QUESTIONS ? (
              <div className="w-full max-w-md mx-auto h-[290px] min-h-[290px] max-h-[290px] sm:h-[300px] sm:min-h-[300px] sm:max-h-[300px] apple-glass-elevated rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 border border-game-accent/30 bg-gradient-to-b from-surface/95 via-well/95 to-canvas/95 shadow-[0_16px_36px_var(--et-shade-60),0_0_40px_var(--game-glow)] flex flex-col items-center justify-between text-center relative overflow-hidden select-none animate-fade-in shrink-0">
                {/* Monaco Vault Gold Ambient Top Shimmer */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-game-accent to-transparent" />
                
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-game-accent/20 border border-game-accent/40 flex items-center justify-center text-game-accent shadow-[0_0_24px_var(--game-glow)] animate-bounce shrink-0 mt-0.5">
                  <AppIcon icon={Trophy} size={24} weight="fill" />
                </div>

                <div className="space-y-1 max-w-sm px-2">
                  <h3 className={`text-sm sm:text-base font-black text-game-accent tracking-tight ${isArabic ? 'font-cairo' : 'font-display'}`}>
                    {isArabic ? 'أكملت جميع الـ 12 سؤالاً بنجاح!' : 'ALL 12 QUESTIONS COMPLETED!'}
                  </h3>
                  <p className={`text-[11px] sm:text-xs text-foreground leading-snug ${isArabic ? 'font-cairo' : 'font-ui'}`}>
                    {isArabic
                      ? 'تم تأمين رصيدك ونقاطك تلقائياً بنجاح!'
                      : 'All questions answered! Your score has been automatically secured.'}
                  </p>
                </div>

                <div className="w-full flex flex-col items-center gap-1.5 mb-0.5">
                  {game.unbankedPoints > 0 ? (
                    <>
                      <div className="flex items-center gap-2 bg-game-accent/15 border border-game-accent/40 px-3.5 py-1 rounded-xl shadow-[0_0_20px_var(--game-glow)]">
                        <AppIcon icon={Flame} size={15} weight="fill" className="text-game-accent animate-pulse" />
                        <span className={`text-[11px] sm:text-xs font-bold text-game-accent ${isArabic ? 'font-cairo' : 'font-ui'}`}>
                          {isArabic ? 'نقاط معلقة:' : 'Unbanked Pot:'}
                        </span>
                        <span className="text-xs sm:text-sm font-black font-stats text-game-accent tabular-nums">
                          +{game.unbankedPoints} pts
                        </span>
                      </div>

                      <Button
                        type="button"
                        size="lg"
                        variant="gold"
                        onClick={handleBank}
                        loading={isBanking}
                        className="w-full max-w-xs min-h-[40px] sm:min-h-[44px] bg-gradient-to-r from-game-accent-light via-game-accent to-game-accent-deep rtl:bg-gradient-to-l text-game-on-accent font-black shadow-[0_0_30px_var(--game-glow)] rounded-xl sm:rounded-2xl animate-pulse cursor-pointer"
                      >
                        <AppIcon icon={Vault} size={17} weight="duotone" />
                        <span className={isArabic ? 'font-cairo font-black text-xs sm:text-sm' : 'font-display font-black text-xs sm:text-sm'}>
                          {isArabic ? `بنِّك +${game.unbankedPoints} نقطة فوراً` : `BANK +${game.unbankedPoints} PTS NOW`}
                        </span>
                      </Button>
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 text-game-accent font-bold text-xs bg-game-accent/10 border border-game-accent/20 px-3 py-1.5 rounded-xl">
                      <AppIcon icon={Check} size={15} weight="bold" />
                      <span className={isArabic ? 'font-cairo' : 'font-ui'}>
                        {isArabic ? 'تم تأمين جميع النقاط تلقائياً' : 'All Points Auto-Banked & Secured'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : displayedQuestion ? (
              <div className="w-full max-w-md mx-auto h-[290px] min-h-[290px] max-h-[290px] sm:h-[300px] sm:min-h-[300px] sm:max-h-[300px] shrink-0 animate-fade-in">
                <QuestionCard
                  questionText={displayedQuestion.question}
                  options={displayedQuestion.options}
                  type={displayedQuestion.type}
                  category={displayedQuestion.category}
                  difficulty={displayedQuestion.difficulty}
                  lang={lang}
                  onSelectOption={handleAnswerSelect}
                  selectedOptionId={selectedOptionId}
                  correctOptionId={revealedCorrectId}
                  disabled={isAnySubmitting}
                />
              </div>
            ) : (
              <div className="w-full max-w-md mx-auto h-[290px] min-h-[290px] max-h-[290px] sm:h-[300px] sm:min-h-[300px] sm:max-h-[300px] apple-glass-elevated rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 border border-white/12 bg-gradient-to-b from-surface/95 via-well/95 to-canvas/95 shadow-[var(--et-shadow-elev-2)] backdrop-blur-3xl flex flex-col justify-between relative overflow-hidden shrink-0">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-game-accent/45 to-transparent" />
                <div className="flex items-center justify-between">
                  <div className="h-6 w-24 rounded-full bg-game-accent/12 border border-game-accent/20 animate-pulse" />
                  <div className="h-6 w-20 rounded-full bg-white/[0.05] border border-white/10 animate-pulse" />
                </div>
                <div className="flex flex-col items-center justify-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-game-accent/10 border border-game-accent/25 flex items-center justify-center text-game-accent">
                    <AppIcon icon={CircleNotch} size={20} weight="bold" className="animate-spin" />
                  </div>
                  <span className={`text-xs font-semibold text-muted ${isArabic ? 'font-cairo' : 'font-ui'}`}>
                    {isArabic ? 'جاري تجهيز السؤال...' : 'Loading question...'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-[58px] sm:h-[60px] rounded-xl sm:rounded-2xl bg-white/[0.04] border border-white/[0.07] animate-pulse"
                    />
                  ))}
                </div>
              </div>
            )}

              {/* Action Buttons: BANK & PASS */}
              <div className="w-full shrink-0">
                <BankActionControls
                  unbankedPoints={game.unbankedPoints}
                  currentStreak={game.currentStreak}
                  isSprintComplete={game.currentQuestionIndex >= 12}
                  onBank={handleBank}
                  onPass={handlePass}
                  isBanking={isBanking}
                  isPassing={isPassing}
                  isSubmitting={isAnySubmitting}
                  disabled={game.status !== 'in_progress' || !isMyTurn}
                  lang={lang}
                />
              </div>
            </div>
        )}
      </main>

      {/* ⚡ Sudden Death Shootout Modal */}
      <SuddenDeathModal
        isOpen={game.status === 'sudden_death'}
        pairIndex={game.suddenDeathState?.pairIndex ?? 1}
        deadline={game.suddenDeathDeadline}
        question={currentQuestion}
        isMyTurn={isSuddenDeathTurn}
        isSubmitting={isSubmittingSD}
        onSelectOption={handleSuddenDeathSelect}
        onExpire={handleSuddenDeathExpire}
        selectedOptionId={selectedOptionId}
        lang={lang}
      />

      {/* 🏆 Post-Game Results Modal */}
      <ResultsModal
        isOpen={game.status === 'completed'}
        isSolo={isSolo}
        winnerId={game.winnerId}
        isDraw={game.isDraw}
        myParticipant={myParticipant}
        opponent={opponent}
        rematchGameId={game.rematchGameId}
        isRematchPending={isRematching}
        onRematch={handleRematch}
        onHome={() => router.push('/')}
        onHub={() => router.push('/bank')}
        lang={lang}
        rematchState={rematchState}
        onAcceptRematch={handleAcceptRematch}
        onDeclineRematch={handleDeclineRematch}
      />
      <ConfirmModal
        isOpen={confirmForfeitOpen}
        onClose={() => setConfirmForfeitOpen(false)}
        onConfirm={executeForfeit}
        title={isArabic ? 'الانسحاب من الماتش' : 'Forfeit Match'}
        description={
          isArabic
            ? 'هل أنت متأكد من الانسحاب من الماتش؟ سيتم إنهاء الجولة الحالية.'
            : 'Are you sure you want to forfeit this match? Your current run will end.'
        }
        confirmLabel={isArabic ? 'انسحاب' : 'Forfeit'}
        cancelLabel={isArabic ? 'إلغاء' : 'Cancel'}
        variant="danger"
      />
    </GameShell>
  );
}
