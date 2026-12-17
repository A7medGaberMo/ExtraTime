'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { PlayerImage } from './player-image';
import { formatDisplayName } from './player-card';
import { cn } from '@/lib/utils';
import { getTierStyle } from '@/lib/tier-styles';
import { useI18n } from '@/lib/i18n';

/* ── Types ─────────────────────────────────────────────────── */
export interface TacticalSquadSlot {
  position: string;
  roundNumber?: number;
  player?: {
    id?: string;
    name: string;
    tier?: string;
    imageUrl?: string;
    club?: string;
    nation?: string;
    isLegend?: boolean;
    kitNumber?: number;
    rating?: number;
    position?: string;
  } | null;
  cost?: number;
  isSub?: boolean;
}

export interface TacticalRound {
  roundNumber: number;
  position: string;
}

export interface TacticalPitchProps {
  formation: string;
  matchSize?: 5 | 11;
  squad: TacticalSquadSlot[];
  rounds?: TacticalRound[];
  currentRound?: number;
  totalRounds?: number;
  title?: string;
  accentColor?: string;
  badgeLabel?: string;
  variant?: 'auction' | 'result';
  compact?: boolean;
  fillContainer?: boolean;
  scale?: number;
  activePosition?: string;
  onSelectSlot?: (position: string, slotIndex: number) => void;
  className?: string;
}

type Coord = { pos: string; x: number; y: number };

/* ── Broadcast Coordinates (Attackers Top 13%, GK Bottom 87%) ─ */
const FORMATION_11_COORDS: Record<string, Coord[]> = {
  '4-3-3': [
    { pos: 'ST', x: 50, y: 13 },
    { pos: 'LW', x: 18, y: 20 },
    { pos: 'RW', x: 82, y: 20 },
    { pos: 'CAM', x: 50, y: 35 },
    { pos: 'CM', x: 28, y: 50 },
    { pos: 'CM', x: 72, y: 50 },
    { pos: 'LB', x: 16, y: 68 },
    { pos: 'CB', x: 37, y: 70 },
    { pos: 'CB', x: 63, y: 70 },
    { pos: 'RB', x: 84, y: 68 },
    { pos: 'GK', x: 50, y: 87 },
  ],
  '4-2-3-1': [
    { pos: 'ST', x: 50, y: 13 },
    { pos: 'CAM', x: 50, y: 33 },
    { pos: 'LM', x: 18, y: 35 },
    { pos: 'RM', x: 82, y: 35 },
    { pos: 'CDM', x: 33, y: 51 },
    { pos: 'CDM', x: 67, y: 51 },
    { pos: 'LB', x: 16, y: 68 },
    { pos: 'CB', x: 37, y: 70 },
    { pos: 'CB', x: 63, y: 70 },
    { pos: 'RB', x: 84, y: 68 },
    { pos: 'GK', x: 50, y: 87 },
  ],
  '4-4-2': [
    { pos: 'ST', x: 35, y: 13 },
    { pos: 'CF', x: 65, y: 13 },
    { pos: 'LM', x: 17, y: 38 },
    { pos: 'RM', x: 83, y: 38 },
    { pos: 'CM', x: 37, y: 49 },
    { pos: 'CM', x: 63, y: 49 },
    { pos: 'LB', x: 16, y: 68 },
    { pos: 'CB', x: 37, y: 70 },
    { pos: 'CB', x: 63, y: 70 },
    { pos: 'RB', x: 84, y: 68 },
    { pos: 'GK', x: 50, y: 87 },
  ],
  '3-5-2': [
    { pos: 'ST', x: 35, y: 13 },
    { pos: 'ST', x: 65, y: 13 },
    { pos: 'CAM', x: 50, y: 32 },
    { pos: 'LM', x: 16, y: 45 },
    { pos: 'RM', x: 84, y: 45 },
    { pos: 'CDM', x: 36, y: 53 },
    { pos: 'CM', x: 64, y: 53 },
    { pos: 'CB', x: 24, y: 70 },
    { pos: 'CB', x: 50, y: 70 },
    { pos: 'CB', x: 76, y: 70 },
    { pos: 'GK', x: 50, y: 87 },
  ],
  '4-1-2-1-2': [
    { pos: 'ST', x: 35, y: 13 },
    { pos: 'CF', x: 65, y: 13 },
    { pos: 'CAM', x: 50, y: 31 },
    { pos: 'CM', x: 24, y: 46 },
    { pos: 'CM', x: 76, y: 46 },
    { pos: 'CDM', x: 50, y: 59 },
    { pos: 'LB', x: 16, y: 68 },
    { pos: 'CB', x: 37, y: 71 },
    { pos: 'CB', x: 63, y: 71 },
    { pos: 'RB', x: 84, y: 68 },
    { pos: 'GK', x: 50, y: 87 },
  ],
};

const FORMATION_5_COORDS: Record<string, Coord[]> = {
  '1-2-1': [
    { pos: 'ATT', x: 50, y: 18 },
    { pos: 'MID', x: 28, y: 45 },
    { pos: 'MID', x: 72, y: 45 },
    { pos: 'DEF', x: 50, y: 66 },
    { pos: 'GK', x: 50, y: 84 },
  ],
  '2-1-1': [
    { pos: 'ATT', x: 50, y: 18 },
    { pos: 'MID', x: 50, y: 45 },
    { pos: 'DEF', x: 32, y: 66 },
    { pos: 'DEF', x: 68, y: 66 },
    { pos: 'GK', x: 50, y: 84 },
  ],
  '1-1-2': [
    { pos: 'ATT', x: 32, y: 18 },
    { pos: 'ATT', x: 68, y: 18 },
    { pos: 'MID', x: 50, y: 45 },
    { pos: 'DEF', x: 50, y: 66 },
    { pos: 'GK', x: 50, y: 84 },
  ],
};

const TACTICAL_LINKS: Record<string, Array<[number, number]>> = {
  '4-3-3': [
    [0, 1], [0, 2], [0, 3],
    [1, 4], [2, 5], [3, 4], [3, 5],
    [4, 6], [4, 7], [5, 8], [5, 9],
    [6, 7], [7, 8], [8, 9],
    [7, 10], [8, 10],
  ],
  '4-2-3-1': [
    [0, 1], [1, 2], [1, 3],
    [2, 4], [3, 5], [4, 5],
    [4, 6], [4, 7], [5, 8], [5, 9],
    [6, 7], [7, 8], [8, 9],
    [7, 10], [8, 10],
  ],
  '4-4-2': [
    [0, 1], [0, 2], [1, 3],
    [0, 4], [1, 5], [4, 5],
    [2, 4], [3, 5], [2, 6], [3, 9],
    [4, 7], [5, 8], [6, 7], [7, 8], [8, 9],
    [7, 10], [8, 10],
  ],
  '3-5-2': [
    [0, 1], [0, 2], [1, 2],
    [2, 3], [2, 4], [2, 5], [2, 6],
    [3, 5], [4, 6], [5, 6],
    [5, 7], [5, 8], [6, 8], [6, 9],
    [7, 8], [8, 9], [7, 10], [8, 10], [9, 10],
  ],
  '4-1-2-1-2': [
    [0, 1], [0, 2], [1, 2],
    [2, 3], [2, 4], [3, 5], [4, 5],
    [3, 6], [4, 9], [5, 7], [5, 8],
    [6, 7], [7, 8], [8, 9], [7, 10], [8, 10],
  ],
  '1-2-1': [
    [0, 1], [0, 2], [1, 3], [2, 3], [3, 4],
  ],
  '2-1-1': [
    [0, 1], [1, 2], [1, 3], [2, 4], [3, 4],
  ],
  '1-1-2': [
    [0, 1], [0, 2], [1, 2], [2, 3], [3, 4],
  ],
};

export function TacticalPitch({
  formation,
  matchSize = 11,
  squad,
  rounds,
  currentRound,
  title,
  accentColor,
  badgeLabel,
  variant = 'auction',
  compact = false,
  fillContainer = false,
  scale,
  activePosition,
  onSelectSlot,
  className,
}: TacticalPitchProps) {
  const { t } = useI18n();
  const isInteractive = Boolean(onSelectSlot);

  const coords = useMemo(() => {
    if (matchSize === 5) {
      return FORMATION_5_COORDS[formation] || FORMATION_5_COORDS['1-2-1'];
    }
    return FORMATION_11_COORDS[formation] || FORMATION_11_COORDS['4-3-3'];
  }, [formation, matchSize]);

  const links = useMemo(() => {
    return TACTICAL_LINKS[formation] || [];
  }, [formation]);

  const mappedSlots = useMemo(() => {
    const assignedPlayers = new Set<string>();
    const usedSquadIndices = new Set<number>();

    const DEF_POS = new Set(['CB', 'LB', 'RB', 'LWB', 'RWB', 'DEF']);
    const MID_POS = new Set(['CDM', 'CM', 'CAM', 'LM', 'RM', 'MID']);
    const ATT_POS = new Set(['ST', 'CF', 'LW', 'RW', 'LF', 'RF', 'ATT']);

    const getSector = (pos?: string): 'GK' | 'DEF' | 'MID' | 'ATT' | 'OTHER' => {
      if (!pos) return 'OTHER';
      const clean = pos.toUpperCase();
      if (clean === 'GK') return 'GK';
      if (DEF_POS.has(clean)) return 'DEF';
      if (MID_POS.has(clean)) return 'MID';
      if (ATT_POS.has(clean)) return 'ATT';
      return 'OTHER';
    };

    const result: Array<{
      slotIndex: number;
      expectedPos: string;
      slot: TacticalSquadSlot;
    }> = coords.map((c, idx) => {
      const directMatch = squad[idx];
      if (
        directMatch?.player &&
        (directMatch.position === c.pos || directMatch.player.position === c.pos) &&
        !assignedPlayers.has(directMatch.player.name)
      ) {
        assignedPlayers.add(directMatch.player.name);
        usedSquadIndices.add(idx);
        return { slotIndex: idx, expectedPos: c.pos, slot: directMatch };
      }

      const exactIndex = squad.findIndex(
        (s, sIdx) =>
          !usedSquadIndices.has(sIdx) &&
          s.player &&
          (s.position === c.pos || s.player.position === c.pos),
      );
      if (exactIndex !== -1) {
        const found = squad[exactIndex];
        assignedPlayers.add(found.player!.name);
        usedSquadIndices.add(exactIndex);
        return { slotIndex: idx, expectedPos: c.pos, slot: found };
      }

      return { slotIndex: idx, expectedPos: c.pos, slot: { position: c.pos } };
    });

    result.forEach((item, idx) => {
      if (item.slot.player) return;
      const targetSector = getSector(item.expectedPos);
      const sectorIndex = squad.findIndex(
        (s, sIdx) =>
          !usedSquadIndices.has(sIdx) &&
          s.player &&
          (getSector(s.position) === targetSector || getSector(s.player.position) === targetSector),
      );
      if (sectorIndex !== -1) {
        const found = squad[sectorIndex];
        assignedPlayers.add(found.player!.name);
        usedSquadIndices.add(sectorIndex);
        result[idx] = { ...item, slot: found };
      }
    });

    result.forEach((item, idx) => {
      if (item.slot.player) return;
      const anyIndex = squad.findIndex((s, sIdx) => !usedSquadIndices.has(sIdx) && s.player);
      if (anyIndex !== -1) {
        const found = squad[anyIndex];
        assignedPlayers.add(found.player!.name);
        usedSquadIndices.add(anyIndex);
        result[idx] = { ...item, slot: found };
      }
    });

    return result;
  }, [coords, squad]);

  return (
    <div
      className={cn(
        'relative mx-auto w-full select-none flex flex-col items-center justify-center gap-2',
        className,
      )}
    >
      {(title || badgeLabel) && (
        <div className="flex w-full items-center justify-between px-1">
          {title ? (
            <span className="truncate text-xs font-extrabold tracking-tight text-white">
              {title}
            </span>
          ) : (
            <span />
          )}
          {badgeLabel && (
            <span
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase font-stats"
              style={
                accentColor
                  ? {
                      color: accentColor,
                      borderColor: `color-mix(in srgb, ${accentColor} 38%, transparent)`,
                      backgroundColor: `color-mix(in srgb, ${accentColor} 12%, transparent)`,
                    }
                  : undefined
              }
            >
              {badgeLabel}
            </span>
          )}
        </div>
      )}

      {/* ── PITCH BOARD CONTAINER ──────────────────────────── */}
      <div
        style={scale ? { transform: `scale(${scale})`, transformOrigin: 'top center' } : undefined}
        className={cn(
          'arena-pitch-turf relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-white/12 p-1.5 sm:p-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]',
          fillContainer
            ? 'h-full min-h-[340px] max-w-full aspect-[3/3.65]'
            : compact
              ? 'aspect-[3/3.65] max-w-[280px] sm:max-w-[310px]'
              : 'aspect-[3/3.65] max-w-[330px] sm:max-w-[360px]',
        )}
      >
        {/* Crisp Broadcast Chalk Markings */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-2.5 sm:inset-3 rounded-xl border border-white/[0.11]" />
          <div className="absolute top-1/2 inset-x-2.5 sm:inset-x-3 h-[1px] bg-white/[0.11]" />
          <div className="absolute top-1/2 left-1/2 h-16 w-16 sm:h-22 sm:w-22 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.11]" />
          <div className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30" />

          {/* Top Penalty Area */}
          <div className="absolute top-2.5 sm:top-3 left-1/2 h-13 sm:h-16 w-32 sm:w-40 -translate-x-1/2 rounded-b-xl border-b border-x border-white/[0.11]" />
          <div className="absolute top-2.5 sm:top-3 left-1/2 h-5 sm:h-7 w-16 sm:w-20 -translate-x-1/2 rounded-b-lg border-b border-x border-white/[0.08]" />

          {/* Bottom Penalty Area */}
          <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 h-13 sm:h-16 w-32 sm:w-40 -translate-x-1/2 rounded-t-xl border-t border-x border-white/[0.11]" />
          <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 h-5 sm:h-7 w-16 sm:w-20 -translate-x-1/2 rounded-t-lg border-t border-x border-white/[0.08]" />
        </div>

        {/* Tactical Connection Links */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 5 }} aria-hidden="true">
          {links.map(([fromIdx, toIdx], lIdx) => {
            const coordFrom = coords[fromIdx];
            const coordTo = coords[toIdx];
            if (!coordFrom || !coordTo) return null;

            return (
              <line
                key={`link-${lIdx}`}
                x1={`${coordFrom.x}%`}
                y1={`${coordFrom.y}%`}
                x2={`${coordTo.x}%`}
                y2={`${coordTo.y}%`}
                stroke="rgba(255, 255, 255, 0.14)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Pitch Formation Slots */}
        {mappedSlots.map(({ slotIndex, expectedPos, slot }) => {
          const coord = coords[slotIndex];
          if (!coord) return null;

          const player = slot?.player;
          const hasPlayer = Boolean(player);
          const cost = slot?.cost;

          const isTargetActive =
            variant === 'auction' &&
            !hasPlayer &&
            (activePosition === expectedPos ||
              (rounds && currentRound && rounds[currentRound - 1]?.position === expectedPos));

          const displayName = player ? formatDisplayName(player.name) : '';
          const tierStyle = player?.tier ? getTierStyle(player.tier) : null;

          const SlotTag = isInteractive ? motion.button : motion.div;

          return (
            <div
              key={`slot-${slotIndex}`}
              style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center select-none"
            >
              {hasPlayer && player ? (
                <SlotTag
                  {...(isInteractive ? { type: 'button' as const, onClick: () => onSelectSlot?.(expectedPos, slotIndex) } : {})}
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  className={cn(
                    'group relative flex flex-col items-center justify-between rounded-xl border bg-[#0A0F1A]/92 px-1 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.65)] backdrop-blur-md w-[54px] h-[68px] sm:w-[62px] sm:h-[76px] transition-transform',
                    isInteractive ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default',
                  )}
                  style={{
                    borderColor: tierStyle ? `${tierStyle.accent}70` : 'rgba(255,255,255,0.18)',
                    boxShadow: tierStyle ? `0 0 14px ${tierStyle.glow}` : undefined,
                  }}
                  title={`${player.name} (${expectedPos})`}
                >
                  {/* Avatar + Logical Position Badge */}
                  <div className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/20 bg-[#121928]">
                    <PlayerImage
                      imageUrl={player.imageUrl}
                      name={player.name}
                      tier={player.tier}
                      size={32}
                    />
                    <span className="absolute bottom-0 end-0 rounded-full bg-[#07090F]/95 px-1 text-[7.5px] sm:text-[8px] font-black uppercase text-[#C5CAD6] font-stats border border-white/20 leading-tight">
                      {expectedPos}
                    </span>
                  </div>

                  {/* Readable Name */}
                  <span className="font-card font-extrabold uppercase text-[9px] sm:text-[10px] text-white truncate max-w-full text-center leading-none tracking-tight px-0.5">
                    {displayName}
                  </span>

                  {/* Price or Rating Pill */}
                  <div className="flex w-full items-center justify-center">
                    {cost !== undefined ? (
                      <span className="font-stats font-black text-game-accent bg-game-accent/15 border border-game-accent/40 px-1.5 py-[1px] rounded-full text-[8.5px] sm:text-[9px] leading-none tabular-nums">
                        <bdi dir="ltr">${cost}M</bdi>
                      </span>
                    ) : player.rating ? (
                      <span className="font-stats font-black text-tier-gold bg-tier-gold/15 border border-tier-gold/40 px-1.5 py-[1px] rounded-full text-[8.5px] sm:text-[9px] leading-none tabular-nums">
                        {player.rating}
                      </span>
                    ) : (
                      <span className="font-stats font-black text-[#9AA0AE] bg-white/10 px-1.5 py-[1px] rounded-full text-[8px] leading-none">
                        <AppIcon icon={Check} size={9} weight="bold" />
                      </span>
                    )}
                  </div>
                </SlotTag>
              ) : (
                <SlotTag
                  {...(isInteractive ? { type: 'button' as const, onClick: () => onSelectSlot?.(expectedPos, slotIndex) } : {})}
                  whileHover={isInteractive ? { scale: 1.05 } : undefined}
                  whileTap={isInteractive ? { scale: 0.96 } : undefined}
                  className={cn(
                    'group relative flex flex-col items-center justify-center rounded-xl transition-all w-[50px] h-[64px] sm:w-[58px] sm:h-[72px] select-none',
                    isInteractive ? 'cursor-pointer' : 'cursor-default',
                    isTargetActive
                      ? 'border-2 border-game-accent bg-game-accent/15 text-game-accent shadow-[0_0_22px_var(--hub-accent-glow)] z-20'
                      : 'border border-dashed border-white/16 bg-[#07090F]/65 text-[#9AA0AE] backdrop-blur-sm z-10',
                    isInteractive && !isTargetActive && 'hover:border-game-accent/50 hover:text-white',
                  )}
                  title={expectedPos}
                >
                  {isTargetActive ? (
                    <>
                      {/* Single calm radar-style ping ring */}
                      <span
                        className="arena-target-ping pointer-events-none absolute inset-0 rounded-xl border border-game-accent/60"
                        aria-hidden="true"
                      />
                      <div className="relative flex flex-col items-center gap-0.5 text-center">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-game-accent/25 text-game-accent border border-game-accent/50">
                          <AppIcon icon={Plus} size={13} weight="bold" />
                        </span>
                        <span className="text-[9.5px] font-black tracking-wider text-game-accent uppercase font-stats leading-tight">
                          {expectedPos}
                        </span>
                        <span className="text-[8px] font-black uppercase tracking-wider text-game-accent/90 leading-none">
                          {t('auction.liveSlot')}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-center">
                      <AppIcon
                        icon={Plus}
                        size={12}
                        weight="bold"
                        className="opacity-45"
                      />
                      <span className="text-[9px] sm:text-[9.5px] font-extrabold tracking-wider uppercase text-[#9AA0AE] font-stats leading-none">
                        {expectedPos}
                      </span>
                    </div>
                  )}
                </SlotTag>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
