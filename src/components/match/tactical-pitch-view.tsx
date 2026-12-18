'use client';

import { useState } from 'react';
import { TacticalPitch, type TacticalSquadSlot } from '@/components/shared/tactical-pitch';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useI18n } from '@/lib/i18n';
import type { MatchSimulationResult } from '@/core/simulation/simulation.interface';

export interface PitchSquadPlayer {
  playerId: string;
  name: string;
  tier: string;
  position: string;
  imageUrl?: string;
  club?: string;
  clubLogo?: string;
  nation?: string;
  nationFlag?: string;
  isLegend?: boolean;
  kitNumber?: number;
  isSub?: boolean;
  rating?: number;
  cost?: number;
}

export interface TacticalPitchViewProps {
  formation: string;
  matchSize: 5 | 11;
  hostSquad: PitchSquadPlayer[];
  guestSquad: PitchSquadPlayer[];
  hostName: string;
  guestName: string;
  viewerIsHost?: boolean;
  defaultTab?: 'host' | 'guest';
  hostColor?: string;
  guestColor?: string;
  simulation?: MatchSimulationResult | null;
}

function toSlots(squad: PitchSquadPlayer[]): TacticalSquadSlot[] {
  return squad.map((p) => ({
    position: p.position,
    cost: p.cost,
    player: {
      id: p.playerId,
      name: p.name,
      tier: p.tier,
      imageUrl: p.imageUrl,
      club: p.club,
      clubLogo: p.clubLogo,
      nation: p.nation,
      nationFlag: p.nationFlag,
      isLegend: p.isLegend,
      kitNumber: p.kitNumber,
      rating: p.rating,
    },
    isSub: p.isSub,
  }));
}

/** Standard pitch view that any game mode can feed into the Score Hub. */
export function TacticalPitchView({
  formation,
  matchSize,
  hostSquad,
  guestSquad,
  hostName,
  guestName,
  viewerIsHost = true,
  defaultTab,
  hostColor = 'var(--game-accent)',
  guestColor = 'var(--et-danger)',
  simulation,
}: TacticalPitchViewProps) {
  const { t } = useI18n();
  const initialTab = defaultTab ?? (viewerIsHost ? 'host' : 'guest');
  const [tab, setTab] = useState<'host' | 'guest'>(initialTab);
  const squad = tab === 'host' ? hostSquad : guestSquad;
  const rawTeamName = tab === 'host' ? hostName : guestName;
  const cleanTeamName = rawTeamName.replace(/^You \((.*)\)$/i, '$1');
  const isViewerTab = (tab === 'host' && viewerIsHost) || (tab === 'guest' && !viewerIsHost);
  const accent = isViewerTab ? hostColor : guestColor;

  const activePlayerStats = simulation
    ? tab === 'host'
      ? simulation.playerRatings.host
      : simulation.playerRatings.guest
    : undefined;
  const activeSectors = simulation
    ? tab === 'host'
      ? simulation.sectors.host
      : simulation.sectors.guest
    : undefined;

  return (
    <div className="space-y-2.5 flex flex-col items-center">
      <SegmentedControl
        fullWidth
        size="sm"
        value={tab}
        onChange={setTab}
        ariaLabel={t('results.tabs.tactics')}
        className="max-w-sm"
        options={[
          {
            value: 'host',
            label: viewerIsHost ? `${hostName} (${t('results.pitchView.youTag')})` : hostName,
          },
          {
            value: 'guest',
            label: !viewerIsHost ? `${guestName} (${t('results.pitchView.youTag')})` : guestName,
          },
        ]}
      />
      <TacticalPitch
        formation={formation}
        matchSize={matchSize}
        squad={toSlots(squad)}
        totalRounds={
          formation === '1-2-1' || formation === '2-1-1' || formation === '1-1-2' ? 5 : 11
        }
        title={t('results.pitchView.lineupTitle', { name: cleanTeamName })}
        accentColor={accent}
        badgeLabel={tab === 'host' ? t('results.pitchView.homeSquad') : t('results.pitchView.awaySquad')}
        variant="result"
        compact={false}
        playerStats={activePlayerStats}
        sectors={activeSectors}
        className="w-full max-w-[340px] sm:max-w-[384px]"
      />
    </div>
  );
}
