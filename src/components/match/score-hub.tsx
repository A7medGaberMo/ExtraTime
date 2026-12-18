'use client';

import { useEffect, useMemo, useState } from 'react';
import type { MatchSimulationResult } from '@/core/simulation/simulation.interface';
import { MatchScoreboard } from '@/components/match/match-scoreboard';
import { MatchCommentaryFeed } from '@/components/match/match-commentary-feed';
import { TacticalPitchView, type PitchSquadPlayer } from '@/components/match/tactical-pitch-view';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { sfx } from '@/lib/sfx';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Trophy, Sword, CircleNotch, Lightning, Star, Tag, CurrencyDollar } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';

export interface ScoreHubProps {
  simulation: MatchSimulationResult;
  hostName: string;
  guestName: string;
  viewerWon: boolean | null;
  viewerIsHost: boolean;
  hostSquad: PitchSquadPlayer[];
  guestSquad: PitchSquadPlayer[];
  formation: string;
  matchSize: 5 | 11;
}

function replayWindow(eventCount: number): number {
  return Math.min(8000, Math.max(5000, eventCount * 320 + 1200));
}

function resolveWinnerSide(simulation: MatchSimulationResult): 'host' | 'guest' | null {
  if (simulation.winnerId == null) return null;

  if (simulation.isShootout && simulation.shootoutScore) {
    if (simulation.shootoutScore.host > simulation.shootoutScore.guest) return 'host';
    if (simulation.shootoutScore.guest > simulation.shootoutScore.host) return 'guest';
  }

  if (simulation.score.host > simulation.score.guest) return 'host';
  if (simulation.score.guest > simulation.score.host) return 'guest';
  return null;
}

export function ScoreHub({
  simulation,
  hostName,
  guestName,
  viewerWon,
  viewerIsHost = true,
  hostSquad,
  guestSquad,
  formation,
  matchSize,
}: ScoreHubProps) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<'simulating' | 'final'>('simulating');
  const [revealedCount, setRevealedCount] = useState(0);
  const [liveScore, setLiveScore] = useState({ host: 0, guest: 0 });
  const [liveMinute, setLiveMinute] = useState<number | null>(0);
  const [liveShootout, setLiveShootout] = useState<{ host: number; guest: number } | null>(null);

  const events = useMemo(() => simulation.timeline, [simulation]);

  useEffect(() => {
    if (phase !== 'simulating' || events.length === 0) {
      return;
    }
    const total = replayWindow(events.length);
    if (events[0]?.type === 'KICKOFF') sfx.kickoff();

    const timers: Array<ReturnType<typeof setTimeout>> = [];
    events.forEach((event, idx) => {
      const delay = 250 + idx * ((total - 250) / events.length);
      const prevSnapshot = idx > 0 ? events[idx - 1].scoreSnapshot : { host: 0, guest: 0 };
      timers.push(
        setTimeout(() => {
          setRevealedCount(idx + 1);
          setLiveMinute(event.minute);
          if (event.type === 'PENALTY_SHOOTOUT') {
            setLiveShootout(event.scoreSnapshot);
          } else {
            setLiveScore(event.scoreSnapshot);
          }
          if (event.type === 'GOAL') {
            const scored =
              event.scoreSnapshot.host + event.scoreSnapshot.guest >
              prevSnapshot.host + prevSnapshot.guest;
            if (scored) sfx.goal();
          } else if (event.type === 'SAVE') {
            sfx.save();
          } else if (event.type === 'CROSSBAR') {
            sfx.crossbar();
          }
        }, delay - 80),
      );
    });

    const finish = setTimeout(() => {
      setLiveMinute(events[events.length - 1]?.minute ?? 90);
      setRevealedCount(events.length);
      setPhase('final');
      if (viewerWon === true) sfx.victory();
      else if (viewerWon === false) sfx.runnerUp();
    }, total + 150);

    return () => {
      timers.forEach((tm) => clearTimeout(tm));
      clearTimeout(finish);
    };
  }, [events, phase, viewerWon]);

  const isSimulating = phase === 'simulating';
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'tactics'>('overview');
  const mySquad = viewerIsHost ? hostSquad : guestSquad;

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2.5 sm:gap-3 select-none">
      <MatchScoreboard
        hostName={hostName}
        guestName={guestName}
        score={isSimulating ? liveScore : simulation.score}
        minute={isSimulating ? liveMinute : 90}
        isSimulating={isSimulating}
        shootoutScore={isSimulating ? liveShootout : (simulation.shootoutScore ?? null)}
        viewerIsHost={viewerIsHost}
      />

      {isSimulating ? (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto scrollbar-none">
          <div className="animate-fade-in flex items-center justify-center gap-2 py-1.5">
            <AppIcon icon={CircleNotch} size={15} weight="bold" className="text-game-accent animate-spin" />
            <p className="text-[#C5CAD6] text-[11px] font-bold tracking-widest uppercase font-stats">
              {t('results.simulatingAction')}
            </p>
          </div>

          <MatchCommentaryFeed
            simulation={simulation}
            hostName={hostName}
            guestName={guestName}
            revealedCount={revealedCount}
            viewerIsHost={viewerIsHost}
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 animate-fade-in">
          {/* Unified Segmented Control */}
          <div className="flex items-center justify-center shrink-0">
            <SegmentedControl
              size="sm"
              value={activeTab}
              onChange={setActiveTab}
              ariaLabel={t('results.title')}
              options={[
                { value: 'overview', label: t('results.tabs.overview') },
                { value: 'events', label: t('results.tabs.events') },
                { value: 'tactics', label: t('results.tabs.tactics') },
              ]}
            />
          </div>

          {/* Tab Panels */}
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none pr-0.5">
            {activeTab === 'overview' && (
              <div className="space-y-2.5 animate-fade-in pb-1">
                <WinnerBanner
                  hostName={hostName}
                  guestName={guestName}
                  simulation={simulation}
                  viewerWon={viewerWon ?? null}
                />
                <SquadHighlights squad={mySquad} />
                <MatchupMeters
                  simulation={simulation}
                  hostName={hostName}
                  guestName={guestName}
                  viewerIsHost={viewerIsHost}
                />
              </div>
            )}

            {activeTab === 'events' && (
              <div className="animate-fade-in pb-1">
                <MatchCommentaryFeed
                  simulation={simulation}
                  hostName={hostName}
                  guestName={guestName}
                  revealedCount={revealedCount}
                  viewerIsHost={viewerIsHost}
                />
              </div>
            )}

            {activeTab === 'tactics' && (
              <div className="animate-fade-in pb-1">
                <TacticalPitchView
                  formation={formation}
                  matchSize={matchSize}
                  hostSquad={hostSquad}
                  guestSquad={guestSquad}
                  hostName={hostName}
                  guestName={guestName}
                  viewerIsHost={viewerIsHost}
                  simulation={simulation}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function WinnerBanner({
  hostName,
  guestName,
  simulation,
  viewerWon,
}: {
  hostName: string;
  guestName: string;
  simulation: MatchSimulationResult;
  viewerWon: boolean | null;
}) {
  const { t } = useI18n();
  const draw = simulation.winnerId == null;
  const winnerSide = resolveWinnerSide(simulation);
  const winnerLabel =
    winnerSide === 'host' ? hostName : winnerSide === 'guest' ? guestName : '';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border p-3 shadow-lg backdrop-blur-xl flex items-center justify-between gap-3 select-none',
        viewerWon
          ? 'border-game-accent/40 bg-gradient-to-r from-game-accent/15 via-[#0B0F19]/90 to-[#0B0F19] shadow-[0_0_24px_var(--hub-accent-glow)]'
          : draw
            ? 'border-warning/30 bg-gradient-to-r from-warning/15 via-[#0B0F19]/90 to-[#0B0F19]'
            : 'border-rose-500/30 bg-gradient-to-r from-rose-500/15 via-[#0B0F19]/90 to-[#0B0F19]',
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
            viewerWon
              ? 'border-game-accent/50 bg-game-accent/12 text-game-accent'
              : draw
                ? 'border-warning/40 bg-warning/10 text-warning'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-400',
          )}
        >
          <AppIcon icon={viewerWon ? Trophy : Sword} size={18} weight={viewerWon ? 'fill' : 'bold'} />
        </div>
        <div className="min-w-0">
          <h2 className="text-xs sm:text-sm font-black tracking-tight text-white uppercase font-display truncate">
            {viewerWon
              ? t('results.victoryBanner')
              : draw
                ? t('results.drawBanner')
                : t('results.defeatBanner', { winner: winnerLabel })}
          </h2>
          <p className="text-[#9AA0AE] text-[11px] font-medium truncate">
            {draw
              ? t('results.drawSub')
              : simulation.isShootout && simulation.shootoutScore
                ? t('results.penaltiesSub', {
                    host: simulation.shootoutScore.host,
                    guest: simulation.shootoutScore.guest,
                  })
                : viewerWon
                  ? t('results.victorySub')
                  : t('results.defeatSub', { winner: winnerLabel })}
          </p>
        </div>
      </div>

      <span
        className={cn(
          'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase font-stats',
          viewerWon
            ? 'border-game-accent/40 bg-game-accent/15 text-game-accent'
            : draw
              ? 'border-warning/40 bg-warning/15 text-warning'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-400',
        )}
      >
        {draw ? t('results.draw') : viewerWon ? t('results.victory') : t('results.defeat')}
      </span>
    </div>
  );
}

/** Post-match story highlights for the viewer's drafted squad */
function SquadHighlights({ squad }: { squad: PitchSquadPlayer[] }) {
  const { t } = useI18n();

  const stats = useMemo(() => {
    const valid = squad.filter((p) => p && p.name);
    if (valid.length === 0) return null;

    const mvp = [...valid].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0];
    const bestValue = [...valid].sort((a, b) => {
      const scoreA = (a.rating ?? 75) / Math.max(1, a.cost ?? 1);
      const scoreB = (b.rating ?? 75) / Math.max(1, b.cost ?? 1);
      return scoreB - scoreA;
    })[0];
    const totalSpent = valid.reduce((sum, p) => sum + (p.cost ?? 0), 0);

    return { mvp, bestValue, totalSpent };
  }, [squad]);

  if (!stats) return null;

  return (
    <div className="grid grid-cols-3 gap-2">
      {/* MVP */}
      <div className="arena-surface rounded-xl p-2.5 flex flex-col gap-0.5 min-w-0">
        <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-game-accent font-stats">
          <AppIcon icon={Star} size={11} weight="fill" />
          <span className="truncate">{t('results.highlights.mvp')}</span>
        </span>
        <span className="text-xs font-extrabold text-white truncate">{stats.mvp?.name}</span>
        <span className="text-[10px] font-bold text-[#9AA0AE] font-stats tabular-nums">
          {stats.mvp?.rating ? t('results.highlights.ovrLabel', { ovr: stats.mvp.rating }) : stats.mvp?.tier}
        </span>
      </div>

      {/* Best Value */}
      <div className="arena-surface rounded-xl p-2.5 flex flex-col gap-0.5 min-w-0">
        <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-emerald-400 font-stats">
          <AppIcon icon={Tag} size={11} weight="fill" />
          <span className="truncate">{t('results.highlights.bestValue')}</span>
        </span>
        <span className="text-xs font-extrabold text-white truncate">{stats.bestValue?.name}</span>
        <span className="text-[10px] font-bold text-[#9AA0AE] font-stats tabular-nums">
          <bdi dir="ltr">
            {stats.bestValue?.cost && stats.bestValue.cost > 0
              ? `$${stats.bestValue.cost}M`
              : t('results.highlights.freeSigning')}
          </bdi>
        </span>
      </div>

      {/* Total Spent */}
      <div className="arena-surface rounded-xl p-2.5 flex flex-col gap-0.5 min-w-0">
        <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#C5CAD6] font-stats">
          <AppIcon icon={CurrencyDollar} size={11} weight="bold" className="text-game-accent" />
          <span className="truncate">{t('results.highlights.totalSpent')}</span>
        </span>
        <span className="text-sm font-black text-game-accent font-stats tabular-nums">
          <bdi dir="ltr">${stats.totalSpent}M</bdi>
        </span>
        <span className="text-[10px] font-bold text-[#9AA0AE] font-stats">
          {t('results.highlights.playersLabel', { count: squad.length })}
        </span>
      </div>
    </div>
  );
}

/** 3 Core Pillars: Overall Rating, Chemistry Synergy, and Budget Discipline */
function MatchupMeters({
  simulation,
  hostName,
  guestName,
  viewerIsHost,
}: {
  simulation: MatchSimulationResult;
  hostName: string;
  guestName: string;
  viewerIsHost: boolean;
}) {
  const { t } = useI18n();

  const metrics = [
    {
      key: 'overall',
      label: t('results.meters.overall'),
      hostVal: simulation.sectors.host.totalRating,
      guestVal: simulation.sectors.guest.totalRating,
      format: (v: number) => v.toFixed(1),
    },
    {
      key: 'chemistry',
      label: t('results.meters.chemistry'),
      hostVal: simulation.synergy.host.totalSynergyPoints,
      guestVal: simulation.synergy.guest.totalSynergyPoints,
      format: (v: number) => `+${v.toFixed(1)}`,
    },
    {
      key: 'budget',
      label: t('results.meters.budget'),
      hostVal: simulation.synergy.host.budgetBonusPoints,
      guestVal: simulation.synergy.guest.budgetBonusPoints,
      format: (v: number) => `+${v.toFixed(1)}`,
    },
  ];

  const hostColorText = viewerIsHost ? 'text-game-accent' : 'text-rose-400';
  const guestColorText = !viewerIsHost ? 'text-game-accent' : 'text-rose-400';
  const hostBarGradient = viewerIsHost ? 'from-game-accent/55 to-game-accent' : 'from-rose-500/60 to-rose-400';
  const guestBarGradient = !viewerIsHost ? 'from-game-accent/55 to-game-accent' : 'from-rose-500/60 to-rose-400';

  return (
    <div className="arena-surface rounded-2xl p-3.5 sm:p-4 select-none">
      <div className="mb-2.5 flex items-center justify-between border-b border-white/[0.08] pb-2">
        <span className="flex items-center gap-1.5 text-xs font-black tracking-wider text-white uppercase font-display">
          <AppIcon icon={Lightning} size={15} weight="fill" className="text-game-accent" />
          <span>{t('results.meters.title')}</span>
        </span>
        <span className="text-[#9AA0AE] text-[10px] font-bold tracking-wider uppercase font-stats truncate max-w-[45%]">
          {hostName} {t('common.vs')} {guestName}
        </span>
      </div>

      {/* 3 Metric Rows */}
      <div className="space-y-2.5 py-0.5">
        {metrics.map((row) => {
          const maxVal = Math.max(1, row.hostVal, row.guestVal);
          return (
            <div key={row.key} className="space-y-1">
              <div className="flex items-center justify-between px-0.5 text-[11px] font-black font-stats tabular-nums">
                <span className={hostColorText}>
                  <bdi dir="ltr">{row.format(row.hostVal)}</bdi>
                </span>
                <span className="text-[#9AA0AE] tracking-wider uppercase text-[10px]">
                  {row.label}
                </span>
                <span className={guestColorText}>
                  <bdi dir="ltr">{row.format(row.guestVal)}</bdi>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-2.5 flex-1 overflow-hidden rounded-full border border-white/[0.06] bg-[#07090F]">
                  <div className="flex-1" />
                  <div
                    className={cn('h-full bg-gradient-to-r transition-all duration-700 rounded-full', hostBarGradient)}
                    style={{ width: `${(row.hostVal / maxVal) * 100}%` }}
                  />
                </div>
                <div className="flex h-2.5 flex-1 overflow-hidden rounded-full border border-white/[0.06] bg-[#07090F]">
                  <div
                    className={cn('h-full bg-gradient-to-r transition-all duration-700 rounded-full', guestBarGradient)}
                    style={{ width: `${(row.guestVal / maxVal) * 100}%` }}
                  />
                  <div className="flex-1" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Synergy Summary Cards */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div
          className={cn(
            'rounded-xl border p-2.5',
            viewerIsHost
              ? 'border-game-accent/25 bg-game-accent/[0.06]'
              : 'border-rose-500/25 bg-rose-500/[0.06]',
          )}
        >
          <p className="text-[#9AA0AE] truncate text-[10px] font-bold tracking-wider uppercase font-stats">
            {t('results.meters.synergyTitle', { name: hostName })}
          </p>
          <span className={cn('font-stats text-xs sm:text-sm font-black tabular-nums block mt-0.5', hostColorText)}>
            +{simulation.synergy.host.totalSynergyPoints.toFixed(1)} {t('results.meters.chemShort')} · +
            {simulation.synergy.host.budgetBonusPoints.toFixed(1)} {t('results.meters.budgetShort')}
          </span>
          <span className="text-[#9AA0AE] text-[10px] font-semibold font-stats">
            {t('results.meters.clubLinks', { count: simulation.synergy.host.clubChemLinks })} ·{' '}
            {t('results.meters.nationLinks', { count: simulation.synergy.host.nationChemLinks })}
          </span>
        </div>

        <div
          className={cn(
            'rounded-xl border p-2.5 text-end',
            !viewerIsHost
              ? 'border-game-accent/25 bg-game-accent/[0.06]'
              : 'border-rose-500/25 bg-rose-500/[0.06]',
          )}
        >
          <p className="text-[#9AA0AE] truncate text-[10px] font-bold tracking-wider uppercase font-stats">
            {t('results.meters.synergyTitle', { name: guestName })}
          </p>
          <span className={cn('font-stats text-xs sm:text-sm font-black tabular-nums block mt-0.5', guestColorText)}>
            +{simulation.synergy.guest.totalSynergyPoints.toFixed(1)} {t('results.meters.chemShort')} · +
            {simulation.synergy.guest.budgetBonusPoints.toFixed(1)} {t('results.meters.budgetShort')}
          </span>
          <span className="text-[#9AA0AE] text-[10px] font-semibold font-stats">
            {t('results.meters.clubLinks', { count: simulation.synergy.guest.clubChemLinks })} ·{' '}
            {t('results.meters.nationLinks', { count: simulation.synergy.guest.nationChemLinks })}
          </span>
        </div>
      </div>
    </div>
  );
}
