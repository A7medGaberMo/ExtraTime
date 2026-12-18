'use client';

import React, { use, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { PlayerCard } from '@/components/shared/player-card';
import { AuctionTimer } from '@/components/shared/auction-timer';
import { BidSlider } from '@/components/shared/bid-slider';
import { BidRevealAnimation } from '@/components/shared/bid-reveal-animation';
import { TacticalPitch } from '@/components/shared/tactical-pitch';
import type { PlayerCardData } from '@/types/player';
import { useGuestSession } from '@/hooks/use-guest-session';
import { unlockAudio, sfx } from '@/lib/sfx';
import { getTierStyle } from '@/lib/tier-styles';
import {
  CircleNotch,
  Copy,
  Check,
  Crosshair,
  Eye,
  Binoculars,
  Lightning,
  Lock,
  LockKey,
  Shield,
  SignOut,
  WarningCircle,
  Snowflake,
  ArrowRight,
  ArrowLeft,
} from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import { StatPill } from '@/components/ui/stat-pill';
import { ModalShell } from '@/components/ui/modal-shell';
import { SegmentedControl } from '@/components/ui/segmented-control';
import {
  GameArenaShell,
  HubEyebrow,
  SnipeRadarVisual,
} from '@/components/hub';
import { useToast } from '@/components/shared/toast';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const BLIND_PHASE_SECONDS = 30;

export default function AuctionPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const router = useRouter();
  const { t, isRTL } = useI18n();
  const { toast } = useToast();
  const { guestId, sessionToken, isUpgrading } = useGuestSession(true);
  const [codeCopied, setCodeCopied] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const [showReveal, setShowReveal] = useState(false);
  const prevRoundRef = useRef<number | null>(null);
  const pendingRedirectRef = useRef(false);
  const completedTriggeredRef = useRef(false);
  const audioRef = useRef(false);

  const state = useQuery(
    api.auctions.queries.getState,
    guestId && !isUpgrading && roomId
      ? { roomId: roomId as Id<'rooms'>, userId: guestId, sessionToken: sessionToken ?? undefined }
      : 'skip',
  );

  // Detect match abandonment → notify and return directly to snipe hub
  useEffect(() => {
    if (state?.room?.status === 'abandoned') {
      toast(t('auction.matchCancelled'), 'info');
      router.replace('/snipe');
    }
  }, [state?.room?.status, router, toast, t]);

  // Detect auction completion → show final round reveal before redirect
  useEffect(() => {
    const isCompleted =
      (state?.auction?.status === 'completed' || state?.room?.status === 'completed') &&
      state?.room?.status !== 'abandoned';
    if (isCompleted) {
      if (state?.lastCompletedRound && !completedTriggeredRef.current) {
        completedTriggeredRef.current = true;
        setShowReveal(true);
        pendingRedirectRef.current = true;
      } else if (!state?.lastCompletedRound) {
        const timer = setTimeout(() => router.replace(`/result/${roomId}`), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [state?.auction?.status, state?.room?.status, state?.lastCompletedRound, roomId, router]);

  const submitSealedBid = useMutation(api.auctions.sealed.submitSealedBid);
  const resolveSealedRound = useMutation(api.auctions.sealed.resolveSealedRound);
  const cancelRoom = useMutation(api.rooms.mutations.cancel);
  const abandonMatch = useMutation(api.rooms.mutations.abandonUserActiveMatch);
  const mutatePerk = useMutation(api.auctions.mutations.usePerk);
  const autoResolveFired = useRef(false);

  const handleExitOrCancel = useCallback(async () => {
    setShowExitModal(false);
    router.replace('/snipe');
    toast(t('auction.matchCancelled'), 'info');
    if (guestId && roomId) {
      abandonMatch({
        guestId,
        sessionToken: sessionToken ?? undefined,
        matchType: 'snipe',
        matchId: roomId,
      }).catch(() => {
        cancelRoom({
          roomId: roomId as Id<'rooms'>,
          hostId: guestId,
          sessionToken: sessionToken ?? undefined,
        }).catch(() => {});
      });
    }
  }, [abandonMatch, cancelRoom, guestId, roomId, sessionToken, t, toast, router]);

  const [bidAmount, setBidAmount] = useState<number>(0);
  const [lockedAmount, setLockedAmount] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActivatingPerk, setIsActivatingPerk] = useState(false);
  const [activeTab, setActiveTab] = useState<'arena' | 'pitch'>('arena');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!state?.auction) return;
    const cur = state.auction.currentRound;
    const prev = prevRoundRef.current;
    if (prev !== null && cur > prev) setShowReveal(true);
    if (prev !== null && cur !== prev) {
      const budget = state.me?.budget ?? 0;
      const passes = state.me?.passesUsed ?? 0;
      const canP = budget === 0 || passes < 1;
      setBidAmount(canP ? 0 : Math.min(1, budget));
      setLockedAmount(null);
      setError(null);
      autoResolveFired.current = false;
    }
    prevRoundRef.current = cur;
  }, [state?.auction, state?.me?.budget, state?.me?.passesUsed]);

  const handleActivatePerk = useCallback(async () => {
    if (!guestId || !roomId || isActivatingPerk || state?.me?.perkUsed) return;
    setIsActivatingPerk(true);
    setError(null);
    try {
      await mutatePerk({
        roomId: roomId as Id<'rooms'>,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
      });
    } catch (e: unknown) {
      setError((e as { message?: string }).message || t('auction.perkError'));
    } finally {
      setIsActivatingPerk(false);
    }
  }, [mutatePerk, guestId, sessionToken, isActivatingPerk, roomId, state?.me?.perkUsed, t]);

  // ── Blind phase 30s countdown ──
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const deadline = state?.auction?.bidDeadline ?? state?.auction?.currentBidding?.turnExpiresAt;
  useEffect(() => {
    if (!deadline || state?.auction?.status !== 'active') return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(remaining);
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [deadline, state?.auction?.status]);

  // Authoritative fallback if server scheduler hasn't resolved within 1.5s after deadline
  useEffect(() => {
    if (!state || !state.auction || state.auction.status !== 'active' || !deadline) return;
    if (timeLeft === null || isSubmitting || !guestId) return;

    let initialTimer: NodeJS.Timeout | null = null;
    let retryTimer: NodeJS.Timeout | null = null;
    let isCancelled = false;

    const attemptResolve = async () => {
      if (isCancelled) return;
      try {
        const res = await resolveSealedRound({
          roomId: roomId as Id<'rooms'>,
          userId: guestId,
          sessionToken: sessionToken ?? undefined,
        });
        if (!res?.resolved && !isCancelled) {
          retryTimer = setTimeout(attemptResolve, 1200);
        }
      } catch {
        if (!isCancelled) {
          retryTimer = setTimeout(attemptResolve, 1500);
        }
      }
    };

    const msUntilFallback = deadline + 1500 - Date.now();
    if (msUntilFallback <= 0) {
      attemptResolve();
    } else {
      initialTimer = setTimeout(attemptResolve, msUntilFallback);
    }

    return () => {
      isCancelled = true;
      if (initialTimer) clearTimeout(initialTimer);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [
    timeLeft,
    deadline,
    state,
    state?.auction?.status,
    state?.auction?.currentRound,
    isSubmitting,
    resolveSealedRound,
    roomId,
    guestId,
    sessionToken,
  ]);

  /* ── Derived ───────────────────────────────────────────────── */
  const auction = state?.auction;
  const room = state?.room;
  const me = state?.me;
  const opponent = state?.opponent;
  const mainPlayer = state?.mainPlayer;
  const revealedSubPlayer = state?.revealedSubPlayer;
  const revealedNextMainPlayer = state?.revealedNextMainPlayer;
  const nextRoundInfo = state?.nextRoundInfo;
  const rawMySquad = state?.mySquad;
  const mySquad = useMemo(() => rawMySquad ?? [], [rawMySquad]);

  const formationSquad = mySquad.map((slot) => ({
    ...slot,
    player: slot.player
      ? {
          id: slot.player._id,
          name: slot.player.name,
          tier: slot.player.tier as PlayerCardData['tier'],
          position: slot.player.position,
          club: slot.player.club,
          clubLogo: slot.player.clubLogo,
          nation: slot.player.nation,
          nationFlag: slot.player.nationFlag,
          imageUrl: slot.player.imageUrl,
          isLegend: slot.player.isLegend,
          kitNumber: slot.player.kitNumber,
          rating: slot.player.rating,
        }
      : null,
  }));

  const isActive = auction?.status === 'active';
  const isHost = Boolean(state?.isHost);
  const myDisplayName = (isHost ? state?.hostName : state?.guestName) || t('auction.you');
  const rivalDisplayName = (isHost ? state?.guestName : state?.hostName) || t('auction.rival');
  const myBudget = me?.budget ?? 0;
  const isFrozen = Boolean(state?.isFrozen);
  const opponentFrozen = Boolean(state?.opponentFrozen);
  const freezeMaxBid = state?.freezeMaxBid ?? 15;
  const passesUsed = me?.passesUsed ?? 0;
  const canPass = myBudget === 0 || passesUsed < 1;
  const maxAllowedBid = isFrozen ? Math.min(myBudget, freezeMaxBid) : myBudget;
  const minAllowedBid = canPass ? 0 : Math.min(1, myBudget);
  const effectiveBidAmount = Math.max(minAllowedBid, Math.min(maxAllowedBid, bidAmount));

  const currentPosition =
    auction?.rounds && auction?.currentRound
      ? (auction.rounds[auction.currentRound - 1]?.position ?? '-')
      : '-';
  const totalRounds = auction?.rounds?.length ?? 11;
  const signedCount = mySquad.filter((s) => s.player).length;
  const tierColor = mainPlayer?.tier ? getTierStyle(mainPlayer.tier).highlight : 'var(--game-accent)';

  const mainPlayerCardData: PlayerCardData | null = useMemo(() => {
    if (!mainPlayer) return null;
    return {
      id: mainPlayer._id,
      name: mainPlayer.name,
      tier: mainPlayer.tier as PlayerCardData['tier'],
      position: mainPlayer.position || currentPosition,
      club: mainPlayer.club,
      nation: mainPlayer.nation,
      imageUrl: mainPlayer.imageUrl,
      isLegend: mainPlayer.isLegend,
      kitNumber: mainPlayer.kitNumber,
      rating: mainPlayer.rating,
    };
  }, [mainPlayer, currentPosition]);

  // ── Sealed lockbox state ──
  const sealedHost = auction?.sealedBids?.host ?? null;
  const sealedGuest = auction?.sealedBids?.guest ?? null;
  const mySeal = isHost ? sealedHost : sealedGuest;
  const opponentSeal = isHost ? sealedGuest : sealedHost;
  const myLocked = Boolean(mySeal && isActive);
  const opponentLocked = Boolean(opponentSeal && isActive);
  const bothLocked = myLocked && opponentLocked;
  const displayedLockedAmount = myLocked ? lockedAmount : null;

  const quickChips = useMemo(() => {
    if (myBudget <= 0) return [{ label: '$0M', value: 0 }];

    const quarter = Math.max(1, Math.round(maxAllowedBid * 0.25));
    const half = Math.max(1, Math.round(maxAllowedBid * 0.5));

    const rawChips = [
      ...(canPass ? [{ label: '$0M', value: 0 }] : []),
      { label: '$1M', value: 1 },
      { label: `$${quarter}M`, value: quarter },
      { label: `$${half}M`, value: half },
      { label: `$${maxAllowedBid}M ${t('auction.maxLabel')}`, value: maxAllowedBid },
    ];

    return rawChips.filter(
      (c, i, arr) =>
        c.value >= minAllowedBid &&
        c.value <= maxAllowedBid &&
        arr.findIndex((x) => x.value === c.value) === i,
    );
  }, [myBudget, maxAllowedBid, canPass, minAllowedBid, t]);

  /* ── Handlers ──────────────────────────────────────────────── */
  const handleLockBid = useCallback(async () => {
    if (!isActive || !guestId || myLocked) return;
    if (effectiveBidAmount < minAllowedBid || effectiveBidAmount > maxAllowedBid) {
      const errorMsg =
        effectiveBidAmount < minAllowedBid
          ? t('auction.passUsedError')
          : t('auction.maxBidError', { max: maxAllowedBid });
      setError(errorMsg);
      toast(errorMsg, 'error');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await submitSealedBid({
        roomId: roomId as Id<'rooms'>,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
        amount: effectiveBidAmount,
      });
      if ((res as Record<string, unknown> | null)?.expired) {
        toast(t('auction.roundExpiredResolving'), 'warning');
      } else {
        setLockedAmount(effectiveBidAmount);
        sfx.cardDeal();
      }
    } catch (e: unknown) {
      const msg = (e as { message?: string }).message || 'Bid failed';
      if (msg.toLowerCase().includes('expired')) {
        toast(t('auction.roundExpiredResolving'), 'warning');
      } else {
        setError(msg);
        toast(msg, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isActive,
    guestId,
    sessionToken,
    myLocked,
    effectiveBidAmount,
    minAllowedBid,
    maxAllowedBid,
    submitSealedBid,
    roomId,
    toast,
    t,
  ]);

  const handleRevealClose = useCallback(() => {
    setShowReveal(false);
    if (pendingRedirectRef.current) {
      pendingRedirectRef.current = false;
      router.replace(`/result/${roomId}`);
    }
  }, [router, roomId]);

  const copyCode = () => {
    if (!room?.code) return;
    navigator.clipboard.writeText(room.code).then(() => {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    });
  };

  useEffect(() => {
    if (showReveal && !audioRef.current) {
      audioRef.current = true;
      unlockAudio();
    }
  }, [showReveal]);

  /* ── Loading State (Seamless Radar Handoff) ─────────────────── */
  if (!guestId || isUpgrading || state === undefined) {
    return (
      <GameArenaShell gameId="snipe" maxWidth="md">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 py-8">
          <div className="h-[190px] w-[190px] flex items-center justify-center">
            <SnipeRadarVisual />
          </div>
          <div className="hub-live-pill inline-flex items-center justify-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-5 text-[#C5CAD6]">
            <AppIcon icon={CircleNotch} size={15} weight="bold" className="text-game-accent animate-spin" />
            <span className="font-semibold">{t('auction.enteringArena')}</span>
          </div>
        </div>
      </GameArenaShell>
    );
  }

  /* ── Not Found State ────────────────────────────────────────── */
  if (state === null || !auction || !room) {
    return (
      <GameArenaShell gameId="snipe" maxWidth="md">
        <div className="flex flex-1 items-center justify-center p-4">
          <div className="arena-surface-elevated max-w-sm w-full p-6 text-center space-y-4 rounded-3xl">
            <AppIcon icon={Crosshair} size={36} weight="duotone" className="text-game-accent mx-auto" />
            <h2 className="text-lg font-black text-white uppercase font-display">
              {t('auction.matchNotFound')}
            </h2>
            <Button variant="primary" size="md" fullWidth onClick={() => router.push('/snipe')}>
              {t('results.home')}
            </Button>
          </div>
        </div>
      </GameArenaShell>
    );
  }

  /* ── Waiting For Opponent (Dedicated Screen, No Bleeding HUD) ─ */
  if (room.status === 'waiting' && !auction.guest) {
    return (
      <GameArenaShell gameId="snipe" maxWidth="md">
        <div className="flex flex-1 flex-col items-center justify-between py-4 sm:py-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <HubEyebrow text={t('snipeHub.badge')} />
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase font-display tracking-tight">
              {t('auction.waitingOverlay.title')}
            </h1>
            <p className="text-[#C5CAD6] text-xs sm:text-sm font-light max-w-sm leading-relaxed">
              {t('auction.waitingOverlay.subtitle')}
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 my-auto py-3">
            <div className="h-[175px] w-[175px] sm:h-[200px] sm:w-[200px] flex items-center justify-center">
              <SnipeRadarVisual />
            </div>

            {/* Room Code Card */}
            <div className="arena-surface-accent flex flex-col items-center gap-1.5 rounded-2xl px-6 py-3.5 w-full max-w-xs">
              <span className="text-game-accent text-[10px] font-bold tracking-widest uppercase font-stats">
                {t('joinRoom.roomCode')}
              </span>
              <div className="flex items-center gap-3">
                <span className="font-stats text-white text-3xl font-black tracking-[0.22em] tabular-nums">
                  <bdi dir="ltr">{room.code}</bdi>
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  aria-label={t('auction.copyCode')}
                  title={t('auction.copyCode')}
                  className="btn-haptic flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#C5CAD6] hover:text-game-accent hover:border-game-accent/50 transition-colors cursor-pointer"
                >
                  <AppIcon
                    icon={codeCopied ? Check : Copy}
                    size={17}
                    weight="bold"
                    className={codeCopied ? 'text-game-accent' : ''}
                  />
                </button>
              </div>
            </div>

            {/* Live Waiting Pill */}
            <div className="hub-live-pill inline-flex items-center justify-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-5 text-[#C5CAD6]">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="hub-live-ping absolute inline-flex h-full w-full rounded-full bg-game-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-game-accent" />
              </span>
              <span className="font-semibold">{t('lobby.waitingOpponent')}</span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleExitOrCancel}
            className="text-[#9AA0AE] hover:text-rose-400 text-xs font-stats uppercase tracking-wider"
          >
            {t('auction.waitingOverlay.cancelMatch')}
          </Button>
        </div>
      </GameArenaShell>
    );
  }

  /* ── Active Auction Arena ───────────────────────────────────── */
  return (
    <GameArenaShell gameId="snipe" maxWidth="2xl">
      {/* ── 0. BID REVEAL DIALOG ──────────────────────────────── */}
      <BidRevealAnimation
        isOpen={showReveal}
        onClose={handleRevealClose}
        lastCompletedRound={state.lastCompletedRound}
      />

      {/* ── 1. TOP ARENA HUD ──────────────────────────────────── */}
      <header className="arena-surface relative z-30 w-full rounded-2xl px-2.5 py-2 sm:px-3.5 sm:py-2.5 shrink-0 flex items-center justify-between gap-2">
        {/* Dual Manager Budget Badges */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* YOU (Gold) */}
          <div className="flex flex-col justify-center rounded-xl border border-game-accent/35 bg-game-accent/[0.09] px-2.5 py-1 min-w-[76px] sm:min-w-[96px]">
            <span className="text-game-accent text-[10px] leading-tight font-bold truncate max-w-[84px] font-stats">
              {myDisplayName}
            </span>
            <span className="font-stats text-white text-sm sm:text-base font-black leading-tight tabular-nums">
              <bdi dir="ltr">${myBudget}M</bdi>
            </span>
          </div>

          <span className="text-[#9AA0AE] text-[10px] font-black uppercase font-stats shrink-0">
            {t('common.vs')}
          </span>

          {/* RIVAL (Rose + Integrated Lock State) */}
          <div
            className={cn(
              'flex flex-col justify-center rounded-xl border px-2.5 py-1 min-w-[76px] sm:min-w-[96px] transition-colors',
              opponentLocked
                ? 'border-rose-400/50 bg-rose-500/15'
                : 'border-rose-500/30 bg-rose-500/[0.07]',
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-rose-300 text-[10px] leading-tight font-bold truncate max-w-[72px] font-stats">
                {rivalDisplayName}
              </span>
              <span
                title={opponentLocked ? t('auction.rivalLocked') : t('auction.rivalThinking')}
                aria-label={opponentLocked ? t('auction.rivalLocked') : t('auction.rivalThinking')}
                className="shrink-0"
              >
                {opponentLocked ? (
                  <AppIcon icon={LockKey} size={11} weight="fill" className="text-rose-300" />
                ) : (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-400/60" />
                )}
              </span>
            </div>
            <span className="font-stats text-white text-sm sm:text-base font-black leading-tight tabular-nums">
              <bdi dir="ltr">${opponent?.budget ?? 0}M</bdi>
            </span>
          </div>
        </div>

        {/* Center: Formation + Round */}
        <div className="hidden min-[400px]:flex flex-col items-center leading-tight px-2 font-stats">
          <span className="text-[#9AA0AE] text-[10px] font-bold uppercase tracking-wider">
            {t('auction.scheme', { formation: auction.formation })}
          </span>
          <span className="text-white text-xs sm:text-sm font-black tracking-wide tabular-nums">
            {t('common.round')} {auction.currentRound}/{totalRounds}
          </span>
        </div>

        {/* Timer & Exit */}
        <div className="shrink-0 flex items-center gap-2">
          <AuctionTimer
            timeLeft={timeLeft ?? 30}
            maxTime={BLIND_PHASE_SECONDS}
            isActive={isActive}
            size={40}
            showBoost={isActivatingPerk}
            roundKey={auction.currentRound}
          />

          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            title={t('auction.leaveMatchLabel')}
            aria-label={t('auction.leaveMatchLabel')}
            className="btn-haptic flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-[#C5CAD6] hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            <AppIcon icon={SignOut} size={17} weight="bold" />
          </button>
        </div>
      </header>

      {/* ── EXIT CONFIRMATION MODAL ───────────────────────────── */}
      <ModalShell
        isOpen={showExitModal}
        onClose={() => setShowExitModal(false)}
        maxWidth="sm"
      >
        <div className="text-center space-y-4 py-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
            <AppIcon icon={WarningCircle} size={28} weight="duotone" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-black uppercase text-white font-display">
              {t('auction.exitModal.title')}
            </h3>
            <p className="text-[#9AA0AE] text-xs font-medium leading-relaxed max-w-xs mx-auto">
              {t('auction.exitModal.description')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowExitModal(false)}
              className="rounded-xl border-white/15"
            >
              {t('auction.exitModal.stay')}
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={handleExitOrCancel}
              className="rounded-xl"
            >
              {t('auction.exitModal.confirmExit')}
            </Button>
          </div>
        </div>
      </ModalShell>

      {/* ── 2. MAIN ARENA STAGE ───────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center min-h-0 py-2">
        <div className="w-full h-full flex flex-col lg:grid lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_420px] gap-2.5 sm:gap-3.5 lg:gap-5 items-center justify-center min-h-0">
          {/* LEFT: TARGET PLAYER & SEALED VAULT */}
          <div
            className={cn(
              'w-full flex-col gap-2.5 max-w-lg lg:max-w-xl mx-auto min-h-0',
              activeTab === 'arena' ? 'flex' : 'hidden lg:flex',
            )}
          >
            {/* Target Player Showcase */}
            <div className="arena-surface-elevated p-3 sm:p-4 relative overflow-hidden space-y-2.5 rounded-2xl">
              {/* Single Clean Tier Ambient Backlight */}
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 h-[170px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-28 blur-[65px] transition-colors duration-700"
                style={{ backgroundColor: tierColor }}
                aria-hidden="true"
              />

              {/* Top Row: Position/Tier Pill & Perk Action */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-black tracking-wider uppercase font-stats"
                  style={{
                    color: tierColor,
                    backgroundColor: `color-mix(in srgb, ${tierColor} 10%, transparent)`,
                    borderColor: `color-mix(in srgb, ${tierColor} 32%, transparent)`,
                  }}
                >
                  <AppIcon icon={Shield} size={13} weight="duotone" style={{ color: tierColor }} />
                  <span>
                    {currentPosition} · {t('auction.targetPlayer', { tier: mainPlayer?.tier || '' })}
                  </span>
                </div>

                {me?.perk && !me.perkUsed ? (
                  <button
                    type="button"
                    onClick={handleActivatePerk}
                    disabled={isActivatingPerk || myLocked}
                    className={cn(
                      'btn-haptic inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-stats',
                      me.perk === 'FREEZE'
                        ? 'border-cyan-400/45 bg-cyan-400/15 hover:bg-cyan-400/25 text-cyan-300'
                        : 'border-game-accent/45 bg-game-accent/15 hover:bg-game-accent/25 text-game-accent',
                    )}
                  >
                    <AppIcon
                      icon={me.perk === 'SCOUT' ? Binoculars : me.perk === 'FREEZE' ? Snowflake : Eye}
                      size={13}
                      weight="fill"
                    />
                    <span>{t('auction.usePerk', { perk: me.perk })}</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-[#9AA0AE] font-stats">
                    {opponentLocked ? t('auction.rivalLocked') : t('auction.rivalThinking')}
                  </span>
                )}
              </div>

              {/* Hero Target Player Card */}
              <div className="relative z-10 flex flex-col items-center justify-center">
                {mainPlayerCardData ? (
                  <PlayerCard
                    player={mainPlayerCardData}
                    size="sm"
                    className="hover:scale-[1.03] transition-transform duration-300 shadow-2xl"
                  />
                ) : (
                  <div className="flex h-[195px] w-32 sm:h-[220px] sm:w-36 items-center justify-center rounded-2xl border border-white/10 bg-[#07090F]/80">
                    <AppIcon icon={CircleNotch} size={26} weight="bold" className="text-game-accent animate-spin" />
                  </div>
                )}

                {/* Runner-up / Backup Sub Capsule */}
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#07090F]/80 px-3 py-1 text-[11px] text-[#C5CAD6] font-stats">
                  <span className="h-1.5 w-1.5 rounded-full bg-game-accent" aria-hidden="true" />
                  {revealedSubPlayer ? (
                    <span>
                      {t('auction.runnerUpGets')}: <strong className="text-white">{revealedSubPlayer.name}</strong> ({revealedSubPlayer.tier})
                    </span>
                  ) : (
                    <span>{t('auction.hiddenSub')}</span>
                  )}
                </div>
              </div>

              {/* Perk Intel Banner */}
              {me?.perkUsed && me?.perkUsedRound === auction.currentRound && (
                <div
                  className={cn(
                    'relative z-10 flex items-center gap-2 rounded-xl border p-2.5 text-start',
                    me.perk === 'FREEZE'
                      ? 'border-cyan-500/40 bg-cyan-500/12'
                      : 'border-game-accent/40 bg-game-accent/12',
                  )}
                >
                  <AppIcon
                    icon={me.perk === 'FREEZE' ? Snowflake : Lightning}
                    size={14}
                    weight="fill"
                    className={me.perk === 'FREEZE' ? 'text-cyan-300 shrink-0' : 'text-game-accent shrink-0'}
                  />
                  <p className="min-w-0 flex-1 text-xs font-semibold text-white truncate">
                    {me.perk === 'SPY' && revealedSubPlayer && (
                      <span>{t('auction.spyIntel', { name: revealedSubPlayer.name, tier: revealedSubPlayer.tier, pos: revealedSubPlayer.position })}</span>
                    )}
                    {me.perk === 'SCOUT' && revealedNextMainPlayer && (
                      <span>{t('auction.scoutIntel', { name: revealedNextMainPlayer.name, pos: nextRoundInfo?.position || '' })}</span>
                    )}
                    {me.perk === 'FREEZE' && <span>{t('auction.freezeIntel')}</span>}
                  </p>
                </div>
              )}
            </div>

            {/* Sealed Bidding Vault Console */}
            {isActive && (
              <div
                className={cn(
                  'p-3 sm:p-4 space-y-3 rounded-2xl transition-all',
                  myLocked ? 'arena-surface-accent' : 'arena-surface',
                )}
              >
                {/* Vault Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'rounded-xl border p-1.5',
                        myLocked
                          ? 'border-game-accent/50 bg-game-accent/15 text-game-accent'
                          : 'border-white/12 bg-white/[0.04] text-[#9AA0AE]',
                      )}
                    >
                      <AppIcon icon={myLocked ? LockKey : Lock} size={15} weight={myLocked ? 'fill' : 'bold'} />
                    </div>
                    <span
                      className={cn(
                        'text-xs font-black uppercase tracking-wider font-stats',
                        bothLocked
                          ? 'text-game-accent-light'
                          : myLocked
                            ? 'text-game-accent'
                            : 'text-white',
                      )}
                    >
                      {bothLocked
                        ? t('auction.bothSealed')
                        : myLocked
                          ? displayedLockedAmount != null
                            ? t('auction.mySealedAmount', { amount: displayedLockedAmount })
                            : t('auction.mySealed')
                          : t('auction.vaultTitle')}
                    </span>
                  </div>

                  {!myLocked && (
                    <span className="font-stats text-game-accent text-xl sm:text-2xl font-black tabular-nums leading-none">
                      <bdi dir="ltr">${effectiveBidAmount}M</bdi>
                    </span>
                  )}
                </div>

                {myLocked ? (
                  <div className="animate-fade-in flex flex-col items-center gap-2 py-2 text-center">
                    <StatPill
                      variant="gold"
                      size="md"
                      icon={<AppIcon icon={Check} size={15} weight="bold" />}
                      label={
                        lockedAmount != null
                          ? t('auction.envelopeLockedBadge', { amount: lockedAmount })
                          : t('auction.mySealed')
                      }
                    />
                    <p className="text-[#C5CAD6] text-xs font-medium max-w-md leading-relaxed">
                      {opponentLocked
                        ? t('auction.bothEnvelopesIn')
                        : t('auction.envelopeWaitingOther')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* Frozen Alert */}
                    {isFrozen && (
                      <div className="flex items-center gap-2 rounded-xl border border-cyan-400/45 bg-cyan-500/12 px-3 py-1.5 text-xs font-bold text-cyan-200">
                        <AppIcon icon={Snowflake} size={15} weight="fill" className="text-cyan-300 shrink-0" />
                        <span>{t('auction.frozenWarning')}</span>
                      </div>
                    )}

                    {/* Pass Status & Freeze Intel */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-stats border',
                          canPass
                            ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                            : 'border-white/10 bg-white/[0.04] text-[#9AA0AE]',
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', canPass ? 'bg-emerald-400' : 'bg-[#9AA0AE]')} />
                        <span>{canPass ? t('auction.passAvailable') : t('auction.passUsed')}</span>
                      </span>

                      {opponentFrozen && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-stats border border-cyan-400/35 bg-cyan-400/10 text-cyan-300">
                          <AppIcon icon={Snowflake} size={11} weight="fill" />
                          <span>{t('auction.freezeIntel')}</span>
                        </span>
                      )}
                    </div>

                    {/* Dynamic Quick Chips (No empty grid cells) */}
                    <div className="flex flex-wrap gap-1.5">
                      {quickChips.map((chip) => {
                        const selected = effectiveBidAmount === chip.value;
                        return (
                          <button
                            key={chip.value}
                            type="button"
                            onClick={() => setBidAmount(chip.value)}
                            className={cn(
                              'btn-haptic flex-1 min-w-[54px] rounded-xl border py-1.5 px-2 text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer font-stats tabular-nums',
                              selected
                                ? 'border-game-accent bg-game-accent text-[#07090F] shadow-[0_2px_12px_var(--hub-accent-glow)]'
                                : 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]',
                            )}
                          >
                            <bdi dir="ltr">{chip.label}</bdi>
                          </button>
                        );
                      })}
                    </div>

                    {/* RTL-Aware Slider (single bid display in header above) */}
                    <BidSlider
                      value={effectiveBidAmount}
                      min={minAllowedBid}
                      max={maxAllowedBid}
                      onChange={setBidAmount}
                      showBubble={false}
                    />

                    {error && (
                      <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300">
                        {error}
                      </p>
                    )}

                    {/* Hub-Grade Metallic Lock Bid CTA */}
                    <button
                      type="button"
                      onClick={handleLockBid}
                      disabled={isSubmitting || effectiveBidAmount < minAllowedBid || effectiveBidAmount > maxAllowedBid}
                      aria-busy={isSubmitting}
                      className="hub-cta-btn arena-cta-btn group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border px-4 sm:px-5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-55 disabled:cursor-wait cursor-pointer"
                      style={{
                        borderColor: 'color-mix(in srgb, var(--hub-accent-light) 60%, transparent)',
                        outlineColor: 'var(--hub-accent)',
                      }}
                    >
                      <span
                        className="hub-cta-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        aria-hidden="true"
                      />
                      {isSubmitting && <span className="hub-cta-progress" aria-hidden="true" />}

                      <div className="relative z-10 flex w-full items-center justify-between text-[#07090F]">
                        <span className="flex items-center gap-2 font-bold">
                          <AppIcon
                            icon={isSubmitting ? CircleNotch : LockKey}
                            size={18}
                            weight="fill"
                            className={cn('text-[#07090F]', isSubmitting && 'animate-spin')}
                          />
                          <span className="hub-cta-text leading-tight">
                            {effectiveBidAmount === 0
                              ? t('auction.lockZeroBid')
                              : t('auction.lockBidBtn', { amount: effectiveBidAmount })}
                          </span>
                        </span>
                        <span className="hub-cta-arrow flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#07090F]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                          <AppIcon
                            icon={isRTL ? ArrowLeft : ArrowRight}
                            size={16}
                            weight="bold"
                            style={{ color: 'var(--hub-accent-light)' }}
                          />
                        </span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT (OR MOBILE TAB): TACTICAL PITCH */}
          <div
            className={cn(
              'w-full flex-1 min-h-0 flex-col items-center justify-center',
              activeTab === 'pitch' ? 'flex' : 'hidden lg:flex',
            )}
          >
            <div className="arena-surface-elevated p-2.5 sm:p-3.5 rounded-2xl w-full h-full flex flex-col items-center justify-center min-h-0 gap-2">
              <div className="flex items-center justify-between w-full px-1 shrink-0">
                <span className="text-xs font-black text-white uppercase font-display">
                  {t('auction.scheme', { formation: auction.formation })}
                </span>
                <span className="rounded-full border border-game-accent/35 bg-game-accent/12 px-2.5 py-0.5 text-[10px] font-black text-game-accent uppercase font-stats tabular-nums">
                  {t('auction.signedCount', { count: signedCount, total: totalRounds })}
                </span>
              </div>
              <TacticalPitch
                formation={auction.formation}
                matchSize={(auction.matchSize as 5 | 11) || 11}
                squad={formationSquad}
                rounds={auction.rounds}
                currentRound={auction.currentRound}
                totalRounds={totalRounds}
                activePosition={currentPosition}
                variant="auction"
                compact={false}
                fillContainer
                className="w-full flex-1 min-h-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. MOBILE BOTTOM SEGMENTED CONTROL ────────────────── */}
      <footer className="lg:hidden w-full flex items-center justify-center shrink-0 pt-1">
        <SegmentedControl
          fullWidth
          size="sm"
          value={activeTab}
          onChange={(tab) => {
            sfx.tap();
            setActiveTab(tab);
          }}
          ariaLabel={t('auction.arenaTab')}
          className="max-w-sm"
          options={[
            {
              value: 'arena',
              label: t('auction.arenaTab'),
              icon: <AppIcon icon={Crosshair} size={14} weight="bold" />,
              badge:
                activeTab === 'pitch' && isActive && !myLocked ? (
                  <span className="inline-block h-2 w-2 rounded-full bg-game-accent animate-pulse motion-reduce:animate-none" />
                ) : undefined,
            },
            {
              value: 'pitch',
              label: t('auction.squadTab', { count: signedCount, total: totalRounds }),
              icon: <AppIcon icon={Shield} size={14} weight="bold" />,
            },
          ]}
        />
      </footer>
    </GameArenaShell>
  );
}
