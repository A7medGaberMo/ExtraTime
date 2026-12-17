'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PlayerCard } from '@/components/shared/player-card';
import type { PlayerCardData } from '@/types/player';
import { Sword, X, ArrowRight, ArrowLeft, LockOpen, Trophy } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface LastCompletedRoundInfo {
  roundNumber: number;
  position: string;
  mainPlayer?: PlayerCardData | null;
  subPlayer?: PlayerCardData | null;
  /** Sealed bids from the round history (blind reveal). */
  myBid?: number | null;
  opponentBid?: number | null;
  wasTieLottery?: boolean;
  myPick: {
    isSub: boolean;
    cost: number;
    player: PlayerCardData | null;
  } | null;
  opponentPick: {
    isSub: boolean;
    cost: number;
    player: PlayerCardData | null;
  } | null;
  winnerUserId?: string | null;
  winnerIsMe: boolean;
  winnerName: string;
  winningBid: number;
}

interface BidRevealAnimationProps {
  isOpen: boolean;
  onClose: () => void;
  lastCompletedRound: LastCompletedRoundInfo | null;
}

const REVEAL_DURATION = 4200; // 4.2s staged reveal auto-dismiss
const CARDS_REVEAL_DELAY_MS = 550;

export function BidRevealAnimation({
  isOpen,
  onClose,
  lastCompletedRound,
}: BidRevealAnimationProps) {
  const { t, isRTL } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<'enter' | 'bids' | 'cards' | 'exit'>('enter');
  const [progressPct, setProgressPct] = useState(0);
  const onCloseRef = useRef(onClose);
  const continueBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStage('exit');
        setTimeout(() => onCloseRef.current(), 200);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    continueBtnRef.current?.focus();

    const bidTimer = setTimeout(() => setStage('bids'), 30);
    const cardsTimer = setTimeout(
      () => setStage('cards'),
      prefersReducedMotion ? 30 : CARDS_REVEAL_DELAY_MS,
    );

    const progressStart = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - progressStart;
      setProgressPct(Math.min(100, (elapsed / REVEAL_DURATION) * 100));
    }, 40);

    const dismissTimer = setTimeout(() => {
      setStage('exit');
      setTimeout(() => {
        onCloseRef.current();
      }, 220);
    }, REVEAL_DURATION);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(bidTimer);
      clearTimeout(cardsTimer);
      clearTimeout(dismissTimer);
      clearInterval(progressInterval);
      setStage('enter');
      setProgressPct(0);
    };
  }, [isOpen, prefersReducedMotion]);

  if (!isOpen || !lastCompletedRound) return null;

  const { roundNumber, position, myPick, opponentPick, winnerIsMe, winningBid } =
    lastCompletedRound;

  const yourPlayer = myPick?.player ?? null;
  const yourCost = myPick?.cost ?? 0;
  const rivalPlayer = opponentPick?.player ?? null;
  const rivalCost = opponentPick?.cost ?? 0;

  const myBid = lastCompletedRound.myBid ?? 0;
  const opponentBid = lastCompletedRound.opponentBid ?? 0;
  const wasTieLottery = lastCompletedRound.wasTieLottery ?? false;
  const cardsVisible = stage === 'cards' || stage === 'exit';

  const handleManualClose = () => {
    setStage('exit');
    setTimeout(() => onCloseRef.current(), 200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reveal-dialog-title"
      className={cn(
        'fixed inset-0 z-[95] flex items-center justify-center bg-[#07090F]/88 p-3 sm:p-4 backdrop-blur-2xl transition-all duration-300 select-none',
        stage === 'exit' ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100',
      )}
    >
      {/* Dynamic Ambient Mesh Glow */}
      <div
        className={cn(
          'pointer-events-none absolute top-1/2 left-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] transition-colors duration-500 sm:h-[460px] sm:w-[460px]',
          winnerIsMe
            ? 'bg-game-accent/25'
            : winningBid > 0
              ? 'bg-danger/20'
              : 'bg-warning/20',
        )}
        aria-hidden="true"
      />

      <div className="arena-surface-elevated relative flex max-h-[94dvh] w-full max-w-lg flex-col items-center gap-3 sm:gap-4 overflow-hidden rounded-3xl p-4 sm:p-6">
        {/* Top Dismiss Button (Logical end) */}
        <button
          type="button"
          onClick={handleManualClose}
          className="btn-haptic absolute top-3.5 end-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-[#07090F]/85 text-[#9AA0AE] transition-all hover:border-game-accent/40 hover:text-white cursor-pointer"
          title={t('auction.reveal.skipReveal')}
          aria-label={t('auction.reveal.skipReveal')}
        >
          <AppIcon icon={X} size={14} weight="bold" />
        </button>

        {/* Header */}
        <header className="z-10 flex flex-col items-center pt-1 text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-bold tracking-wider uppercase font-stats text-[#C5CAD6]">
            <AppIcon icon={Sword} size={13} weight="duotone" className="text-game-accent" />
            <span>{t('auction.reveal.roundLabel', { round: roundNumber, pos: position })}</span>
          </div>

          <h2
            id="reveal-dialog-title"
            className="text-base sm:text-lg font-black uppercase font-display tracking-tight pt-0.5"
          >
            {winnerIsMe ? (
              <span className="text-game-accent">{t('auction.reveal.youWon')}</span>
            ) : winningBid > 0 ? (
              <span className="text-danger">{t('auction.reveal.rivalWon')}</span>
            ) : (
              <span className="text-warning">{t('auction.reveal.bothPassed')}</span>
            )}
          </h2>

          {wasTieLottery && (
            <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning/10 px-2.5 py-0.5 text-[10px] font-bold text-warning uppercase font-stats">
              <AppIcon icon={Trophy} size={11} weight="fill" />
              <span>{t('auction.reveal.tieDraw')}</span>
            </span>
          )}
        </header>

        {/* ── 2-COLUMN STAGED REVEAL: [ YOU ] vs [ RIVAL ] ── */}
        <div className="z-10 grid grid-cols-2 gap-2.5 sm:gap-4 w-full">
          {/* LEFT: YOU */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className={cn(
              'flex flex-col items-center justify-between rounded-2xl border p-2.5 sm:p-3.5 transition-all',
              winnerIsMe
                ? 'border-game-accent/45 bg-game-accent/[0.08] shadow-[0_8px_28px_var(--hub-accent-glow)]'
                : 'border-white/10 bg-[#07090F]/70',
            )}
          >
            <div className="flex items-center justify-between w-full px-0.5 mb-2 font-stats">
              <span className="text-xs font-black text-white uppercase tracking-wider">
                {t('auction.you')}
              </span>
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.12, type: 'spring', stiffness: 360, damping: 22 }}
                className={cn(
                  'inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border tabular-nums',
                  winnerIsMe
                    ? 'border-game-accent/50 bg-game-accent/20 text-game-accent'
                    : 'border-white/12 bg-white/[0.05] text-[#C5CAD6]',
                )}
              >
                <AppIcon icon={LockOpen} size={10} weight="bold" />
                <bdi dir="ltr">{t('auction.reveal.bidAmount', { amount: myBid })}</bdi>
              </motion.span>
            </div>

            {/* Card Reveal */}
            <div className="py-1 flex justify-center items-center w-full min-h-[154px] sm:min-h-[178px]">
              {cardsVisible ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                >
                  {yourPlayer ? (
                    <PlayerCard player={yourPlayer} size="xs" />
                  ) : (
                    <div className="flex h-[148px] w-24 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19] text-xs text-[#9AA0AE]">
                      {t('auction.reveal.none')}
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex h-[148px] w-24 items-center justify-center rounded-2xl border border-game-accent/30 bg-game-accent/[0.06]">
                  <AppIcon icon={LockOpen} size={24} weight="duotone" className="text-game-accent" />
                </div>
              )}
            </div>

            <div className="mt-2 text-center w-full pt-2 border-t border-white/[0.08]">
              <span className="text-[10px] font-bold text-[#9AA0AE] uppercase font-stats tracking-wider">
                {!myPick?.isSub ? `★ ${t('auction.reveal.starTarget')}` : t('auction.reveal.backupSub')} ·{' '}
                <strong className="text-white tabular-nums">
                  <bdi dir="ltr">${yourCost}M</bdi>
                </strong>
              </span>
            </div>
          </motion.div>

          {/* RIGHT: RIVAL */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08 }}
            className={cn(
              'flex flex-col items-center justify-between rounded-2xl border p-2.5 sm:p-3.5 transition-all',
              !winnerIsMe && winningBid > 0
                ? 'border-danger/45 bg-danger/[0.08] shadow-[0_8px_28px_var(--et-danger-glow)]'
                : 'border-white/10 bg-[#07090F]/70',
            )}
          >
            <div className="flex items-center justify-between w-full px-0.5 mb-2 font-stats">
              <span className="text-xs font-black text-[#C5CAD6] uppercase tracking-wider">
                {t('auction.rival')}
              </span>
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.22, type: 'spring', stiffness: 360, damping: 22 }}
                className={cn(
                  'inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border tabular-nums',
                  !winnerIsMe && winningBid > 0
                    ? 'border-danger/50 bg-danger/20 text-danger'
                    : 'border-white/12 bg-white/[0.05] text-[#C5CAD6]',
                )}
              >
                <AppIcon icon={LockOpen} size={10} weight="bold" />
                <bdi dir="ltr">{t('auction.reveal.bidAmount', { amount: opponentBid })}</bdi>
              </motion.span>
            </div>

            {/* Card Reveal */}
            <div className="py-1 flex justify-center items-center w-full min-h-[154px] sm:min-h-[178px]">
              {cardsVisible ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.06 }}
                >
                  {rivalPlayer ? (
                    <PlayerCard player={rivalPlayer} size="xs" />
                  ) : (
                    <div className="flex h-[148px] w-24 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19] text-xs text-[#9AA0AE]">
                      {t('auction.reveal.none')}
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex h-[148px] w-24 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.03]">
                  <AppIcon icon={LockOpen} size={24} weight="duotone" className="text-[#9AA0AE]" />
                </div>
              )}
            </div>

            <div className="mt-2 text-center w-full pt-2 border-t border-white/[0.08]">
              <span className="text-[10px] font-bold text-[#9AA0AE] uppercase font-stats tracking-wider">
                {!opponentPick?.isSub ? `★ ${t('auction.reveal.starTarget')}` : t('auction.reveal.backupSub')} ·{' '}
                <strong className="text-white tabular-nums">
                  <bdi dir="ltr">${rivalCost}M</bdi>
                </strong>
              </span>
            </div>
          </motion.div>
        </div>

        {/* Bottom Progress & Continue */}
        <div className="z-10 flex w-full items-center justify-between gap-3 pt-1">
          <div className="flex-1 flex flex-col gap-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#07090F] border border-white/10">
              <div
                className="h-full rounded-full bg-game-accent transition-[width] duration-75 ease-linear"
                style={{ width: `${Math.max(0, 100 - progressPct)}%` }}
              />
            </div>
            <span className="text-[#9AA0AE] text-[10px] font-semibold tracking-wider uppercase font-stats">
              {t('auction.reveal.nextRoundStarting')}
            </span>
          </div>

          <button
            ref={continueBtnRef}
            type="button"
            onClick={handleManualClose}
            className="btn-haptic inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition-all cursor-pointer font-stats"
          >
            <span>{t('auction.reveal.continueBtn')}</span>
            <AppIcon icon={isRTL ? ArrowLeft : ArrowRight} size={13} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}
