'use client';

import React, { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { ScoreHub } from '@/components/match/score-hub';
import type { PitchSquadPlayer } from '@/components/match/tactical-pitch-view';
import type { MatchSimulationResult } from '@/core/simulation/simulation.interface';
import { useGuestSession } from '@/hooks/use-guest-session';
import { unlockAudio, sfx } from '@/lib/sfx';
import { Confetti } from '@/components/shared/confetti';
import { useToast } from '@/components/shared/toast';
import {
  CircleNotch,
  ArrowCounterClockwise,
  House,
  SpeakerHigh,
  SpeakerSlash,
  UserPlus,
  X,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Crosshair,
} from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import { ModalShell } from '@/components/ui/modal-shell';
import {
  GameArenaShell,
  HubEyebrow,
  SnipeRadarVisual,
} from '@/components/hub';
import { useI18n } from '@/lib/i18n';
import { gameIdForType } from '@/config/games';
import { cn } from '@/lib/utils';

interface SquadDetailItem {
  _id?: string;
  playerId?: string;
  name: string;
  position: string;
  tier: string;
  imageUrl?: string;
  isLegend?: boolean;
  kitNumber?: number;
  club?: string;
  nation?: string;
  rating?: number;
}

interface HydratedMatch {
  simulation?: MatchSimulationResult | null;
  hostSquadDetails?: SquadDetailItem[];
  guestSquadDetails?: SquadDetailItem[];
}

interface SquadSlot {
  position: string;
  isSub?: boolean;
  cost?: number;
  playerId: string;
  player?: {
    _id?: string;
    id?: string;
    name: string;
    tier?: string;
    position?: string;
    imageUrl?: string;
    club?: string;
    nation?: string;
    isLegend?: boolean;
    kitNumber?: number;
    rating?: number;
  };
}

function buildDisplaySquad(
  raw: unknown,
  details: SquadDetailItem[] | undefined,
  roundCount: number,
): PitchSquadPlayer[] {
  const slots = (raw as SquadSlot[] | undefined) ?? undefined;
  const mapSlot = (slot: SquadSlot): PitchSquadPlayer => ({
    playerId: slot.player?._id ?? slot.player?.id ?? slot.playerId,
    name: slot.player?.name ?? '',
    tier: slot.player?.tier ?? 'GOLD',
    position: slot.position || slot.player?.position || 'ST',
    imageUrl: slot.player?.imageUrl,
    club: slot.player?.club,
    nation: slot.player?.nation,
    isLegend: slot.player?.isLegend,
    kitNumber: slot.player?.kitNumber,
    isSub: slot.isSub,
    rating: slot.player?.rating,
    cost: slot.cost,
  });

  if (slots && slots.length >= roundCount) {
    return slots.map(mapSlot);
  }

  if (details && details.length > 0) {
    return details.filter(Boolean).map((p) => {
      const resolvedId = p._id ?? p.playerId ?? '';
      const matchingRaw = slots?.find(
        (s) => s.playerId === resolvedId || s.player?._id === resolvedId || s.player?.id === resolvedId,
      );
      return {
        playerId: resolvedId,
        name: p.name,
        tier: p.tier,
        position: matchingRaw?.position || p.position || 'ST',
        imageUrl: p.imageUrl,
        club: p.club,
        nation: p.nation,
        isLegend: p.isLegend,
        kitNumber: p.kitNumber,
        isSub: matchingRaw?.isSub ?? false,
        rating: p.rating,
        cost: matchingRaw?.cost,
      };
    });
  }

  if (slots && slots.length > 0) {
    return slots.map(mapSlot);
  }

  return [];
}

export default function ResultsPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const router = useRouter();
  const { t, isRTL } = useI18n();
  const { toast } = useToast();
  const { guestId, sessionToken } = useGuestSession(false);
  const roomIdTyped = roomId as Id<'rooms'>;
  const waitingForLegacyUpgrade = Boolean(guestId && !sessionToken);

  const state = useQuery(
    api.auctions.queries.getState,
    roomId && !waitingForLegacyUpgrade
      ? {
          roomId: roomIdTyped,
          userId: guestId ?? undefined,
          sessionToken: sessionToken ?? undefined,
        }
      : 'skip',
  );
  const match = useQuery(
    api.matches.queries.getByRoom,
    roomId && !waitingForLegacyUpgrade
      ? {
          roomId: roomIdTyped,
          userId: guestId ?? undefined,
          sessionToken: sessionToken ?? undefined,
        }
      : 'skip',
  );

  // ── Rematch invitation system ──
  const rematchState = useQuery(
    api.rooms.queries.getRematchState,
    guestId && sessionToken && roomId
      ? { roomId: roomIdTyped, userId: guestId, sessionToken }
      : 'skip',
  );
  const requestRematch = useMutation(api.rooms.mutations.requestSnipeRematch);
  const acceptRematch = useMutation(api.rooms.mutations.acceptRematchInvite);
  const declineRematch = useMutation(api.rooms.mutations.declineRematchInvite);
  const [isRematchLoading, setIsRematchLoading] = useState(false);

  const runSimulation = useMutation(api.matches.mutations.runSimulation);
  const triggeredRef = useRef(false);
  const [audioReady, setAudioReady] = useState(false);

  const viewerIsHost = state?.isHost ?? true;

  useEffect(() => {
    if (rematchState?.status === 'accepted' && rematchState.rematchRoomId) {
      router.push(`/auction/${rematchState.rematchRoomId}`);
    }
  }, [rematchState?.status, rematchState?.rematchRoomId, router]);

  const handleRequestRematch = useCallback(async () => {
    if (!guestId || isRematchLoading) return;
    setIsRematchLoading(true);
    try {
      const result = await requestRematch({
        completedRoomId: roomIdTyped,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
      });
      if ((result as Record<string, unknown>).autoAccepted) {
        router.push(`/auction/${result.rematchRoomId}`);
      }
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || t('results.rematchModal.requestError'), 'error');
    } finally {
      setIsRematchLoading(false);
    }
  }, [guestId, isRematchLoading, requestRematch, roomIdTyped, sessionToken, router, toast, t]);

  const handleAcceptRematch = useCallback(async () => {
    if (!guestId || !rematchState?.rematchRoomId || isRematchLoading) return;
    setIsRematchLoading(true);
    try {
      await acceptRematch({
        rematchRoomId: rematchState.rematchRoomId,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
      });
      router.push(`/auction/${rematchState.rematchRoomId}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || t('results.rematchModal.acceptError'), 'error');
    } finally {
      setIsRematchLoading(false);
    }
  }, [guestId, rematchState, isRematchLoading, acceptRematch, sessionToken, router, toast, t]);

  const handleDeclineRematch = useCallback(async () => {
    if (!guestId || !rematchState?.rematchRoomId || isRematchLoading) return;
    setIsRematchLoading(true);
    try {
      await declineRematch({
        rematchRoomId: rematchState.rematchRoomId,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
      });
      toast(t('results.rematchModal.declinedToast'), 'info');
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast(e.message || t('results.rematchModal.acceptError'), 'error');
    } finally {
      setIsRematchLoading(false);
    }
  }, [guestId, rematchState, isRematchLoading, declineRematch, sessionToken, toast, t]);

  useEffect(() => {
    const mat = match as HydratedMatch | null | undefined;
    const needsTrigger = mat && !mat.simulation && !triggeredRef.current && guestId && roomId;
    if (!needsTrigger || !guestId) return;

    if (viewerIsHost) {
      triggeredRef.current = true;
      void runSimulation({
        roomId: roomIdTyped,
        userId: guestId,
        sessionToken: sessionToken ?? undefined,
      }).catch(console.error);
    } else {
      const timer = setTimeout(() => {
        const currentMat = match as HydratedMatch | null | undefined;
        if (!triggeredRef.current && currentMat && !currentMat.simulation) {
          triggeredRef.current = true;
          void runSimulation({
            roomId: roomIdTyped,
            userId: guestId,
            sessionToken: sessionToken ?? undefined,
          }).catch(console.error);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [match, guestId, sessionToken, roomId, roomIdTyped, runSimulation, viewerIsHost]);

  useEffect(() => {
    if (audioReady) unlockAudio();
  }, [audioReady]);

  const simulation = (match as HydratedMatch | null | undefined)?.simulation ?? null;
  const expectedRoundCount = state?.auction?.rounds?.length ?? 11;

  const hostSquad = useMemo<PitchSquadPlayer[]>(() => {
    const raw = viewerIsHost ? state?.mySquad : state?.opponentSquad;
    const details = (match as HydratedMatch | null)?.hostSquadDetails;
    return buildDisplaySquad(raw, details, expectedRoundCount);
  }, [state?.mySquad, state?.opponentSquad, expectedRoundCount, viewerIsHost, match]);

  const guestSquad = useMemo<PitchSquadPlayer[]>(() => {
    const raw = viewerIsHost ? state?.opponentSquad : state?.mySquad;
    const details = (match as HydratedMatch | null)?.guestSquadDetails;
    return buildDisplaySquad(raw, details, expectedRoundCount);
  }, [state?.mySquad, state?.opponentSquad, expectedRoundCount, viewerIsHost, match]);

  // Clean manager names (no redundant "You (...)" wrapper — TacticalPitchView adds "(You)" cleanly)
  const cleanHostName = state?.hostName || t('results.hostTitle');
  const cleanGuestName = state?.guestName || t('results.guestTitle');

  const viewerWon =
    simulation == null
      ? null
      : simulation.winnerId == null
        ? null
        : simulation.winnerId === guestId;

  const formation = state?.auction?.formation ?? '4-3-3';
  const matchSize = ((state?.auction?.matchSize ?? 11) as 5 | 11) || 11;
  const game = gameIdForType(match?.gameType) ?? 'snipe';

  const celebratedRef = useRef(false);

  useEffect(() => {
    if (simulation && viewerWon === true && !celebratedRef.current) {
      celebratedRef.current = true;
      sfx.victory();
      sfx.haptic('success');
    } else if (simulation && viewerWon === false && !celebratedRef.current) {
      celebratedRef.current = true;
      sfx.runnerUp();
    }
  }, [simulation, viewerWon]);

  /* ── Loading State ──────────────────────────────────────────── */
  if (waitingForLegacyUpgrade || state === undefined || match === undefined) {
    return (
      <GameArenaShell gameId={game} maxWidth="md">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 py-8">
          <div className="h-[180px] w-[180px] flex items-center justify-center">
            <SnipeRadarVisual />
          </div>
          <div className="hub-live-pill inline-flex items-center justify-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-5 text-[#C5CAD6]">
            <AppIcon icon={CircleNotch} size={15} weight="bold" className="text-game-accent animate-spin" />
            <span className="font-semibold">{t('common.loading')}</span>
          </div>
        </div>
      </GameArenaShell>
    );
  }

  /* ── Abandoned / Unavailable Room ───────────────────────────── */
  if (state === null || state?.room?.status === 'abandoned') {
    return (
      <GameArenaShell gameId={game} maxWidth="md">
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
          <div className="arena-surface-elevated w-full max-w-sm rounded-3xl p-7 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-xl font-black tracking-tight text-white uppercase font-display">
                {t('auction.notFoundTitle')}
              </h2>
              <p className="text-[#C5CAD6] text-xs font-medium leading-relaxed">
                {t('auction.notFoundSub')}
              </p>
            </div>
            <Button variant="primary" size="md" fullWidth onClick={() => router.push('/snipe')}>
              {t('results.newMatch')}
            </Button>
          </div>
        </div>
      </GameArenaShell>
    );
  }

  /* ── Resolving Matchday State ───────────────────────────────── */
  if (!match || !simulation) {
    return (
      <GameArenaShell gameId={game} maxWidth="md">
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
          <div className="arena-surface-elevated w-full max-w-sm rounded-3xl p-7 space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-game-accent/40 bg-game-accent/12 text-game-accent">
              <AppIcon icon={CircleNotch} size={30} weight="bold" className="animate-spin" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-black tracking-tight text-white uppercase font-display">
                {t('results.resolvingTitle')}
              </h2>
              <p className="text-[#C5CAD6] text-xs font-medium leading-relaxed">
                {t('results.resolvingSub')}
              </p>
            </div>
            <Button variant="secondary" size="sm" fullWidth onClick={() => router.push('/snipe')}>
              {t('results.newMatch')}
            </Button>
          </div>
        </div>
      </GameArenaShell>
    );
  }

  const outcomeTitle =
    viewerWon === true
      ? t('results.victory')
      : viewerWon === false
        ? t('results.defeat')
        : t('results.draw');

  const isDeclined = rematchState?.status === 'declined';
  const isWaitingRematch = rematchState?.status === 'pending' && rematchState.iAmInviter;
  const isAcceptingRematch = rematchState?.status === 'accepted';

  return (
    <GameArenaShell
      gameId={game}
      maxWidth="lg"
      glowTone={viewerWon === true ? 'accent' : viewerWon === false ? 'danger' : 'neutral'}
    >
      <Confetti active={viewerWon === true} />

      {/* ── 1. HUB-GRAMMAR HERO HEADER ────────────────────────── */}
      <header className="relative z-20 flex w-full flex-col items-center gap-1 pt-0.5 shrink-0">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="w-9" aria-hidden="true" />
          <HubEyebrow text={t('results.eyebrow')} className="mb-0" />
          <button
            type="button"
            onClick={() => {
              setAudioReady(!audioReady);
              unlockAudio();
            }}
            className={cn(
              'btn-haptic flex h-9 w-9 items-center justify-center rounded-xl border transition-all cursor-pointer',
              audioReady
                ? 'border-game-accent/50 bg-game-accent/15 text-game-accent'
                : 'border-white/12 bg-white/[0.04] text-[#9AA0AE] hover:text-white',
            )}
            title={t('results.toggleAudio')}
            aria-label={t('results.toggleAudio')}
          >
            <AppIcon icon={audioReady ? SpeakerHigh : SpeakerSlash} size={16} weight="bold" />
          </button>
        </div>

        <h1 className="hub-title hub-title-sheen text-center leading-none !text-3xl sm:!text-4xl">
          {outcomeTitle}
        </h1>
      </header>

      {/* ── 2. MAIN SCOREHUB STAGE ────────────────────────────── */}
      <div className="flex-1 min-h-0 flex flex-col py-2 relative z-10">
        <ScoreHub
          simulation={simulation}
          hostName={cleanHostName}
          guestName={cleanGuestName}
          viewerWon={viewerWon}
          viewerIsHost={viewerIsHost}
          hostSquad={hostSquad}
          guestSquad={guestSquad}
          formation={formation}
          matchSize={matchSize}
        />
      </div>

      {/* ── INCOMING REMATCH INVITE DIALOG ────────────────────── */}
      <ModalShell
        isOpen={Boolean(rematchState?.status === 'pending' && !rematchState.iAmInviter)}
        onClose={handleDeclineRematch}
        maxWidth="sm"
        hideCloseButton
        badge={
          <div className="inline-flex items-center gap-1.5 rounded-full border border-game-accent/45 bg-game-accent/15 px-3 py-1">
            <AppIcon icon={UserPlus} size={14} weight="fill" className="text-game-accent" />
            <span className="text-[11px] font-black uppercase tracking-wider text-game-accent font-stats">
              {t('results.rematchModal.badge')}
            </span>
          </div>
        }
        title={t('results.rematchModal.title', { name: rematchState?.inviterName || '' })}
        subtitle={t('results.rematchModal.subtitle')}
      >
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button
            variant="gold"
            size="md"
            onClick={handleAcceptRematch}
            disabled={isRematchLoading}
            leftIcon={
              isRematchLoading ? (
                <AppIcon icon={CircleNotch} size={16} weight="bold" className="animate-spin text-[#07090F]" />
              ) : (
                <AppIcon icon={CheckCircle} size={16} weight="bold" className="text-[#07090F]" />
              )
            }
            className="font-bold text-[#07090F]"
          >
            {t('results.rematchModal.accept')}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={handleDeclineRematch}
            disabled={isRematchLoading}
            leftIcon={<AppIcon icon={X} size={15} weight="bold" className="text-rose-400" />}
            className="border-rose-500/35 bg-rose-500/10 hover:border-rose-500/55 text-rose-300 font-semibold"
          >
            {t('results.rematchModal.decline')}
          </Button>
        </div>
      </ModalShell>

      {/* ── 3. BALANCED 2-COLUMN FOOTER CTA BAR ───────────────── */}
      <footer className="grid grid-cols-[1.45fr_1fr] gap-2.5 shrink-0 pt-1 relative z-10">
        {isDeclined || !guestId ? (
          <button
            type="button"
            onClick={() => router.push('/snipe')}
            className="hub-cta-btn arena-cta-btn group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border px-4 text-start cursor-pointer"
            style={{
              borderColor: 'color-mix(in srgb, var(--hub-accent-light) 60%, transparent)',
            }}
          >
            <span
              className="hub-cta-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              aria-hidden="true"
            />
            <div className="relative z-10 flex w-full items-center justify-between text-[#07090F]">
              <span className="flex items-center gap-2 font-bold">
                <AppIcon icon={Crosshair} size={17} weight="bold" className="text-[#07090F]" />
                <span className="hub-cta-text leading-tight">{t('results.newMatch')}</span>
              </span>
              <span className="hub-cta-arrow flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#07090F]/90">
                <AppIcon
                  icon={isRTL ? ArrowLeft : ArrowRight}
                  size={15}
                  weight="bold"
                  style={{ color: 'var(--hub-accent-light)' }}
                />
              </span>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRequestRematch}
            disabled={isRematchLoading || isWaitingRematch || isAcceptingRematch}
            aria-busy={isRematchLoading || isWaitingRematch || isAcceptingRematch}
            className="hub-cta-btn arena-cta-btn group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border px-4 text-start disabled:opacity-75 disabled:cursor-wait cursor-pointer"
            style={{
              borderColor: 'color-mix(in srgb, var(--hub-accent-light) 60%, transparent)',
            }}
          >
            <span
              className="hub-cta-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              aria-hidden="true"
            />
            {(isRematchLoading || isWaitingRematch || isAcceptingRematch) && (
              <span className="hub-cta-progress" aria-hidden="true" />
            )}
            <div className="relative z-10 flex w-full items-center justify-between text-[#07090F]">
              <span className="flex items-center gap-2 font-bold">
                <AppIcon
                  icon={
                    isRematchLoading || isWaitingRematch || isAcceptingRematch
                      ? CircleNotch
                      : ArrowCounterClockwise
                  }
                  size={17}
                  weight="bold"
                  className={cn(
                    'text-[#07090F]',
                    (isRematchLoading || isWaitingRematch || isAcceptingRematch) && 'animate-spin',
                  )}
                />
                <span className="hub-cta-text leading-tight">
                  {isWaitingRematch
                    ? t('results.rematchModal.waiting')
                    : isAcceptingRematch
                      ? t('results.rematchModal.joining')
                      : t('results.rematch')}
                </span>
              </span>
              <span className="hub-cta-arrow flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#07090F]/90">
                <AppIcon
                  icon={isRTL ? ArrowLeft : ArrowRight}
                  size={15}
                  weight="bold"
                  style={{ color: 'var(--hub-accent-light)' }}
                />
              </span>
            </div>
          </button>
        )}

        <Button
          variant="secondary"
          size="md"
          onClick={() => router.push('/')}
          leftIcon={<AppIcon icon={House} size={16} weight="bold" />}
          className="h-[52px] sm:h-[56px] rounded-2xl border-white/12 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
        >
          {t('results.home')}
        </Button>
      </footer>
    </GameArenaShell>
  );
}
