'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Clock, Sword, CheckCircle, ArrowLeft, SpeakerHigh, SpeakerSimpleSlash } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';
import { sfx, isAudioMuted, toggleAudioMuted } from '@/lib/sfx';

interface ParticipantInfo {
  guestId: string;
  name: string;
  avatarSeed: string;
  totalScore: number;
  hasSubmittedCurrentRound?: boolean;
}

interface RankHeaderProps {
  currentRound: number;
  totalRounds: number;
  deadline?: number;
  onTimeExpired?: () => void;
  category?: string;
  scopeType?: string;
  isDuel?: boolean;
  participants?: ParticipantInfo[];
  currentGuestId?: string;
  locale?: 'en' | 'ar';
}

export function RankHeader({
  currentRound,
  totalRounds,
  deadline,
  onTimeExpired,
  category,
  scopeType,
  isDuel,
  participants,
  currentGuestId,
}: RankHeaderProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [muted, setMuted] = useState(() => isAudioMuted());
  const [secondsRemaining, setSecondsRemaining] = useState<number>(45);
  const prevTickSec = useRef<number | null>(null);
  const onTimeExpiredRef = useRef(onTimeExpired);

  useEffect(() => {
    onTimeExpiredRef.current = onTimeExpired;
  }, [onTimeExpired]);

  useEffect(() => {
    if (!deadline) return;
    prevTickSec.current = null;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsRemaining(remaining);

      // Sound and haptic tick on low time
      if (remaining <= 5 && remaining > 0 && remaining !== prevTickSec.current) {
        prevTickSec.current = remaining;
        sfx.tick(true);
        sfx.haptic('light');
      }

      if (remaining === 0) {
        clearInterval(interval);
        onTimeExpiredRef.current?.();
      }
    }, 250);

    return () => clearInterval(interval);
  }, [deadline]);

  const opponent = participants?.find((p) => p.guestId !== currentGuestId);
  const user = participants?.find((p) => p.guestId === currentGuestId);

  const progressPercentage = (currentRound / totalRounds) * 100;

  const timerColor =
    secondsRemaining <= 10
      ? 'text-danger border-danger/40 bg-danger/30'
      : secondsRemaining <= 20
        ? 'text-warning border-warning/30 bg-warning/20'
        : 'text-game-accent border-white/10 bg-surface/90';

  return (
    <header className="w-full shrink-0 select-none space-y-2 pt-1.5 sm:pt-2">
      {/* Top Controls + Status Pills */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Back to Rank Hub */}
        <button
          type="button"
          onClick={() => router.push('/rank')}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="btn-haptic flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-surface/85 text-muted hover:border-game-accent/40 hover:text-foreground transition-colors backdrop-blur-xl cursor-pointer"
        >
          <AppIcon icon={ArrowLeft} size={15} weight="bold" />
        </button>

        {/* Round Pill */}
        <div className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-surface/85 px-3 py-1.5 text-xs font-semibold text-foreground whitespace-nowrap shadow-[0_4px_12px_var(--et-shade-30),inset_0_1px_0_0_var(--et-hi-08)] backdrop-blur-xl">
          <AppIcon
            icon={isDuel ? Sword : Trophy}
            size={14}
            weight="bold"
            className="text-game-accent"
          />
          <span className="font-stats font-bold uppercase tracking-wide text-white">
            {t('common.round')} {currentRound}/{totalRounds}
          </span>
        </div>

        {/* Score Pill */}
        <div className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-surface/85 px-3 py-1.5 text-xs font-semibold text-foreground whitespace-nowrap shadow-[0_4px_12px_var(--et-shade-30),inset_0_1px_0_0_var(--et-hi-08)] backdrop-blur-xl">
          {isDuel && opponent ? (
            <div className="flex items-center gap-1.5 font-stats text-xs">
              <span className="font-bold text-game-accent">
                {user?.totalScore !== undefined && user.totalScore > 0 ? `+${user.totalScore}` : user?.totalScore ?? 0}
              </span>
              <span className="text-muted font-medium">vs</span>
              <span className="font-bold text-danger">
                {opponent.totalScore > 0 ? `+${opponent.totalScore}` : opponent.totalScore}
              </span>
              {opponent.hasSubmittedCurrentRound && (
                <AppIcon icon={CheckCircle} size={13} weight="fill" className="text-game-accent inline-block" />
              )}
            </div>
          ) : (
            <span className="font-stats font-bold text-white">
              {user?.totalScore !== undefined && user.totalScore > 0 ? `+${user.totalScore}` : user?.totalScore ?? 0} pts
            </span>
          )}
        </div>

        {/* Timer Pill */}
        {deadline ? (
          <div
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-all duration-300 whitespace-nowrap shadow-[0_4px_12px_var(--et-shade-30)] backdrop-blur-xl ${timerColor}`}
          >
            <AppIcon
              icon={Clock}
              size={14}
              weight="bold"
              className={secondsRemaining <= 10 ? 'text-danger' : 'text-game-accent'}
            />
            <span className="font-stats font-bold">{secondsRemaining}s</span>
          </div>
        ) : (
          <div className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-surface/85 text-xs font-semibold text-muted whitespace-nowrap shadow-[0_4px_12px_var(--et-shade-30),inset_0_1px_0_0_var(--et-hi-08)] backdrop-blur-xl px-2">
            <span className="text-[11px] font-bold text-muted uppercase truncate">{category?.replace('_', ' ') || scopeType?.replace('_', ' ') || 'RANK'}</span>
          </div>
        )}

        {/* Sound Mute Toggle */}
        <button
          type="button"
          onClick={() => setMuted(toggleAudioMuted())}
          aria-label={muted ? t('common.soundMuted') : t('common.soundOn')}
          title={muted ? t('common.soundMuted') : t('common.soundOn')}
          className="btn-haptic flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-surface/85 text-muted hover:border-game-accent/40 hover:text-foreground transition-colors backdrop-blur-xl cursor-pointer"
        >
          <AppIcon
            icon={muted ? SpeakerSimpleSlash : SpeakerHigh}
            size={15}
            weight="bold"
            className={muted ? 'text-danger' : 'text-game-accent'}
          />
        </button>
      </div>

      {/* Progress Track (Apple Sunken Track) */}
      <div className="h-1.5 w-full rounded-full bg-canvas/80 border border-white/5 overflow-hidden shadow-inner">
        <div
          className="h-full rounded-full bg-game-accent transition-all duration-500 shadow-[0_0_10px_var(--game-glow)]"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </header>
  );
}

