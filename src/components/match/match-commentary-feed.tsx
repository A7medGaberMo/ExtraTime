'use client';

import type { MatchSimulationResult } from '@/core/simulation/simulation.interface';
import { SoccerBall, ShieldCheck } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface MatchCommentaryFeedProps {
  simulation: Pick<MatchSimulationResult, 'timeline' | 'score' | 'isShootout' | 'shootoutScore'>;
  hostName: string;
  guestName: string;
  revealedCount?: number;
  viewerIsHost?: boolean;
}

export function MatchCommentaryFeed({
  simulation,
  hostName,
  guestName,
  revealedCount = Infinity,
  viewerIsHost = true,
}: MatchCommentaryFeedProps) {
  const { t } = useI18n();

  // Slice the full timeline FIRST so late-minute goals never spoil the live scoreboard
  const revealedTimeline = Number.isFinite(revealedCount)
    ? simulation.timeline.slice(0, revealedCount)
    : simulation.timeline;

  const events = revealedTimeline.filter(
    (e) => e.type === 'GOAL' || e.type === 'PENALTY_SHOOTOUT',
  );

  const teamLabel = (team: 'host' | 'guest') => (team === 'host' ? hostName : guestName);
  const countLabel =
    events.length === 1
      ? t('results.commentary.goalSingular')
      : t('results.commentary.goalPlural', { count: events.length });

  return (
    <div className="arena-surface rounded-2xl p-3.5 sm:p-4 select-none">
      <div className="mb-2.5 flex items-center justify-between border-b border-white/[0.08] pb-2">
        <div className="flex items-center gap-1.5">
          <AppIcon icon={SoccerBall} size={15} weight="duotone" className="text-game-accent" />
          <span className="text-white text-xs font-black tracking-wider uppercase font-display">
            {t('results.commentary.title')}
          </span>
        </div>
        <span className="text-[#9AA0AE] text-[10px] font-bold tracking-wider uppercase font-stats tabular-nums">
          {countLabel}
        </span>
      </div>

      {events.length === 0 ? (
        <div className="py-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-canvas/70 px-3.5 py-2 text-xs text-foreground/80">
            <AppIcon icon={ShieldCheck} size={16} weight="duotone" className="text-game-accent" />
            <span className="font-stats text-[11px] font-bold uppercase tracking-wider">
              {t('results.commentary.cleanSheet')}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2 py-0.5">
          {events.map((event) => {
            const isViewerTeam = viewerIsHost ? event.team === 'host' : event.team === 'guest';
            const scorerName = event.player?.name || t('results.commentary.scorerFallback');
            const assistName = event.assistPlayer?.name;

            return (
              <div
                key={event.id}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border border-s-2 p-2.5 transition-all',
                  isViewerTeam
                    ? 'border-game-accent/25 border-s-game-accent bg-game-accent/[0.06]'
                    : 'border-rose-500/25 border-s-rose-400 bg-rose-500/[0.06]',
                )}
              >
                {/* Minute Badge */}
                <span
                  className={cn(
                    'flex h-7 min-w-[32px] shrink-0 items-center justify-center rounded-lg px-1.5 text-[11px] font-black font-stats tabular-nums',
                    isViewerTeam
                      ? 'bg-game-accent text-game-on-accent'
                      : 'bg-rose-500 text-white',
                  )}
                >
                  <bdi dir="ltr">{event.minute}&apos;</bdi>
                </span>

                {/* Scorer & Assist */}
                <div className="flex flex-col min-w-0 flex-1 text-start">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AppIcon
                      icon={SoccerBall}
                      size={12}
                      weight="fill"
                      className={isViewerTeam ? 'text-game-accent shrink-0' : 'text-rose-400 shrink-0'}
                    />
                    <span className="text-xs font-black text-white truncate">
                      {scorerName}
                    </span>
                    <span
                      className={cn(
                        'text-[10px] font-bold tracking-wider uppercase font-stats truncate',
                        isViewerTeam ? 'text-game-accent' : 'text-rose-400',
                      )}
                    >
                      · {teamLabel(event.team)}
                    </span>
                  </div>
                  {assistName && (
                    <span className="text-[10.5px] text-[#9AA0AE] font-medium truncate">
                      {t('results.commentary.assist', { name: assistName })}
                    </span>
                  )}
                </div>

                {/* Score Snapshot Pill */}
                <div
                  className={cn(
                    'shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-black font-stats tabular-nums bg-canvas/85',
                    isViewerTeam
                      ? 'border-game-accent/30 text-game-accent'
                      : 'border-rose-500/30 text-rose-400',
                  )}
                >
                  <bdi dir="ltr">
                    {event.scoreSnapshot.host} - {event.scoreSnapshot.guest}
                  </bdi>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
