'use client';

import { Trophy, CircleNotch } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface MatchScoreboardProps {
  hostName: string;
  guestName: string;
  score: { host: number; guest: number };
  minute: number | null;
  isSimulating?: boolean;
  shootoutScore?: { host: number; guest: number } | null;
  viewerIsHost?: boolean;
}

export function MatchScoreboard({
  hostName,
  guestName,
  score,
  minute,
  isSimulating = false,
  shootoutScore,
  viewerIsHost = true,
}: MatchScoreboardProps) {
  const { t } = useI18n();

  const winner =
    score.host !== score.guest
      ? score.host > score.guest
        ? 'host'
        : 'guest'
      : shootoutScore && shootoutScore.host !== shootoutScore.guest
        ? shootoutScore.host > shootoutScore.guest
          ? 'host'
          : 'guest'
        : null;

  const minuteLabel = (m: number | null): string => {
    if (m === null) return '–';
    if (m === 0) return t('results.scoreboard.kickoff');
    if (m === 45) return t('results.scoreboard.halfTime');
    if (m === 90) return t('results.scoreboard.fullTime');
    return `${m}'`;
  };

  // Viewer-relative color mapping: YOU = game-accent (gold), RIVAL = danger (rose)
  const hostIsYou = viewerIsHost;
  const hostColorClass = hostIsYou ? 'text-game-accent' : 'text-rose-400';
  const guestColorClass = !hostIsYou ? 'text-game-accent' : 'text-rose-400';
  const hostBadgeClass = hostIsYou
    ? 'border-game-accent/40 bg-game-accent/12 text-game-accent'
    : 'border-rose-500/40 bg-rose-500/12 text-rose-400';
  const guestBadgeClass = !hostIsYou
    ? 'border-game-accent/40 bg-game-accent/12 text-game-accent'
    : 'border-rose-500/40 bg-rose-500/12 text-rose-400';

  return (
    <div className="arena-surface-elevated relative overflow-hidden rounded-2xl p-3.5 sm:p-5 select-none">
      <div
        className="bg-game-accent/10 pointer-events-none absolute inset-x-0 -top-16 h-32 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between gap-3">
        {/* HOST */}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span
            className={cn(
              'truncate max-w-full text-[11px] font-black tracking-wider uppercase sm:text-xs font-display',
              hostIsYou ? 'text-game-accent' : 'text-[#C5CAD6]',
            )}
          >
            {hostName}
          </span>
          <span
            className={cn(
              'font-stats text-3xl leading-none sm:text-4xl font-black tabular-nums',
              winner === 'host' ? hostColorClass : 'text-white/95',
            )}
          >
            {score.host}
          </span>
          {winner === 'host' && !isSimulating && (
            <span
              className={cn(
                'flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-black tracking-widest uppercase font-stats',
                hostBadgeClass,
              )}
            >
              <AppIcon icon={Trophy} size={10} weight="fill" />
              <span>{t('results.scoreboard.winner')}</span>
            </span>
          )}
        </div>

        {/* CENTER: minute + status */}
        <div className="flex shrink-0 flex-col items-center gap-1">
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-black tracking-widest uppercase font-stats tabular-nums',
              isSimulating
                ? 'border-game-accent/45 bg-game-accent/12 text-game-accent'
                : 'text-[#C5CAD6] border-white/12 bg-[#07090F]/80',
            )}
          >
            {isSimulating && (
              <AppIcon icon={CircleNotch} size={12} weight="bold" className="animate-spin text-game-accent" />
            )}
            <span>{minuteLabel(minute)}</span>
          </span>
          <span className="text-[#9AA0AE] text-[10px] font-bold tracking-widest uppercase font-stats">
            {isSimulating ? t('results.scoreboard.live') : t('results.scoreboard.matchOver')}
          </span>
        </div>

        {/* GUEST */}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span
            className={cn(
              'truncate max-w-full text-[11px] font-black tracking-wider uppercase sm:text-xs font-display',
              !hostIsYou ? 'text-game-accent' : 'text-[#C5CAD6]',
            )}
          >
            {guestName}
          </span>
          <span
            className={cn(
              'font-stats text-3xl leading-none sm:text-4xl font-black tabular-nums',
              winner === 'guest' ? guestColorClass : 'text-white/95',
            )}
          >
            {score.guest}
          </span>
          {winner === 'guest' && !isSimulating && (
            <span
              className={cn(
                'flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-black tracking-widest uppercase font-stats',
                guestBadgeClass,
              )}
            >
              <AppIcon icon={Trophy} size={10} weight="fill" />
              <span>{t('results.scoreboard.winner')}</span>
            </span>
          )}
        </div>
      </div>

      {shootoutScore && (
        <div className="relative mt-2.5 flex justify-center">
          <span className="rounded-full border border-warning/30 bg-warning/10 px-3 py-0.5 text-[10px] font-black tracking-widest text-warning uppercase font-stats tabular-nums">
            <bdi dir="ltr">
              {t('results.scoreboard.penalties', {
                host: shootoutScore.host,
                guest: shootoutScore.guest,
              })}
            </bdi>
          </span>
        </div>
      )}
    </div>
  );
}
