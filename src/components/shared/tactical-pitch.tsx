'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Check,
  Crown,
  SoccerBall,
  HandPalm,
  X,
  Star,
} from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { PlayerImage } from './player-image';
import { ClubCrestBadge, CountryFlagBadge } from './card-badges';
import { formatDisplayName } from './player-card';
import { cn } from '@/lib/utils';
import { getTierStyle } from '@/lib/tier-styles';
import { useI18n } from '@/lib/i18n';

/* ── Types ─────────────────────────────────────────────────── */
export interface TacticalPlayerInfo {
  id?: string;
  name: string;
  tier?: string;
  imageUrl?: string;
  club?: string;
  clubLogo?: string;
  nation?: string;
  nationFlag?: string;
  isLegend?: boolean;
  kitNumber?: number;
  rating?: number;
  position?: string;
}

export interface TacticalSquadSlot {
  position: string;
  roundNumber?: number;
  player?: TacticalPlayerInfo | null;
  cost?: number;
  isSub?: boolean;
}

export interface TacticalRound {
  roundNumber: number;
  position: string;
}

export interface TacticalPlayerMatchStat {
  playerId: string;
  name: string;
  position: string;
  tier: string;
  isSub: boolean;
  rating: number;
  goals: number;
  assists: number;
  saves?: number;
}

export interface TacticalSectorStrength {
  attack: number;
  midfield: number;
  defense: number;
  totalRating: number;
}

export type PitchLens = 'squad' | 'impact';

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
  /** Per-player match simulation telemetry (enables Impact lens) */
  playerStats?: TacticalPlayerMatchStat[];
  /** Sector strength ratings shown along the pitch edge in result view */
  sectors?: TacticalSectorStrength;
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

function normalizeText(value?: string): string {
  return (value ?? '').trim().toLowerCase();
}

function getMatchRatingTone(rating: number): {
  text: string;
  bg: string;
  border: string;
} {
  if (rating >= 9.0) {
    return {
      text: 'text-[#7DD3FC]',
      bg: 'bg-[#0EA5E9]/20',
      border: 'border-[#38BDF8]/60',
    };
  }
  if (rating >= 8.0) {
    return {
      text: 'text-[#6EE7B7]',
      bg: 'bg-[#10B981]/20',
      border: 'border-[#34D399]/55',
    };
  }
  if (rating >= 7.0) {
    return {
      text: 'text-[#FDE68A]',
      bg: 'bg-[#F59E0B]/18',
      border: 'border-[#FBBF24]/50',
    };
  }
  return {
    text: 'text-[#C5CAD6]',
    bg: 'bg-white/10',
    border: 'border-white/25',
  };
}

/* ── Pitch ViewBox Constants (matches aspect-[3/3.65]) ────── */
const VB_W = 300;
const VB_H = 365;
const toSvgX = (pct: number) => (pct / 100) * VB_W;
const toSvgY = (pct: number) => (pct / 100) * VB_H;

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
  playerStats,
  sectors,
  onSelectSlot,
  className,
}: TacticalPitchProps) {
  const { t } = useI18n();
  const hasStats = Boolean(playerStats && playerStats.length > 0);
  const [lens, setLens] = useState<PitchLens>(hasStats ? 'impact' : 'squad');
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);

  const effectiveLens: PitchLens = lens === 'impact' && !hasStats ? 'squad' : lens;

  const coords = useMemo(() => {
    if (matchSize === 5) {
      return FORMATION_5_COORDS[formation] || FORMATION_5_COORDS['1-2-1'];
    }
    return FORMATION_11_COORDS[formation] || FORMATION_11_COORDS['4-3-3'];
  }, [formation, matchSize]);

  const rawLinks = useMemo(() => TACTICAL_LINKS[formation] || [], [formation]);

  /* ── Slot Mapping ─────────────────────────────────────────── */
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

  /* ── Match Telemetry Lookup & MOTM ────────────────────────── */
  const { statBySlotIdx, motmSlotIdx } = useMemo(() => {
    const map = new Map<number, TacticalPlayerMatchStat>();
    if (!playerStats?.length) return { statBySlotIdx: map, motmSlotIdx: null as number | null };

    let bestIdx: number | null = null;
    let bestRating = -1;

    mappedSlots.forEach((item) => {
      const p = item.slot.player;
      if (!p) return;
      const matched = playerStats.find(
        (st) => (p.id && st.playerId === p.id) || normalizeText(st.name) === normalizeText(p.name),
      );
      if (matched) {
        map.set(item.slotIndex, matched);
        if (matched.rating > bestRating) {
          bestRating = matched.rating;
          bestIdx = item.slotIndex;
        }
      }
    });

    return { statBySlotIdx: map, motmSlotIdx: bestIdx };
  }, [mappedSlots, playerStats]);

  /* ── Active Target Slot (Auction Mode) ────────────────────── */
  const activeSlotIdx = useMemo(() => {
    if (variant !== 'auction') return -1;
    const roundPos = rounds && currentRound ? rounds[currentRound - 1]?.position : undefined;
    return mappedSlots.findIndex(
      (item) =>
        !item.slot.player &&
        (activePosition === item.expectedPos || (roundPos && roundPos === item.expectedPos)),
    );
  }, [variant, mappedSlots, activePosition, rounds, currentRound]);

  /* ── Inspector Selected Item ──────────────────────────────── */
  const selectedItem =
    selectedSlotIdx !== null ? mappedSlots.find((m) => m.slotIndex === selectedSlotIdx) ?? null : null;
  const selectedPlayer = selectedItem?.slot.player ?? null;
  const selectedStat = selectedItem ? statBySlotIdx.get(selectedItem.slotIndex) ?? null : null;

  const handleSlotClick = (expectedPos: string, slotIndex: number, hasPlayer: boolean) => {
    if (hasPlayer) {
      setSelectedSlotIdx((prev) => (prev === slotIndex ? null : slotIndex));
    }
    onSelectSlot?.(expectedPos, slotIndex);
  };

  return (
    <div
      className={cn(
        'relative mx-auto w-full select-none flex flex-col items-center justify-center gap-2',
        className,
      )}
    >
      {/* ── Header: Title / Optional Squad-Impact Toggle / Badge ── */}
      {(title || badgeLabel || (!compact && hasStats)) && (
        <div className="flex w-full items-center justify-between gap-2 px-0.5 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            {title ? (
              <span className="truncate text-xs font-extrabold tracking-tight text-white">
                {title}
              </span>
            ) : (
              badgeLabel && (
                <span
                  className="rounded-full border px-2 py-0.5 text-[9.5px] font-bold tracking-wider uppercase font-stats shrink-0"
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
              )
            )}
          </div>

          {!compact && hasStats && (
            <div className="flex items-center rounded-full border border-white/10 bg-[#070B10]/80 p-0.5 backdrop-blur-md shrink-0">
              {(['squad', 'impact'] as const).map((id) => {
                const active = effectiveLens === id;
                const label =
                  id === 'squad' ? t('results.pitchView.lensSquad') : t('results.pitchView.lensImpact');
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLens(id)}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider font-stats transition-all cursor-pointer',
                      active
                        ? 'bg-white/16 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                        : 'text-[#8E96A6] hover:text-white/80',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {title && badgeLabel && (
            <span
              className="hidden sm:inline-flex rounded-full border px-2 py-0.5 text-[9.5px] font-bold tracking-wider uppercase font-stats shrink-0"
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
          'arena-pitch-turf relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-emerald-200/15 shadow-[0_18px_46px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.1)]',
          fillContainer
            ? 'h-full min-h-[340px] max-w-full aspect-[3/3.65]'
            : compact
              ? 'aspect-[3/3.65] max-w-[280px] sm:max-w-[310px]'
              : 'aspect-[3/3.65] max-w-[340px] sm:max-w-[384px]',
        )}
      >
        {/* ── True Broadcast SVG Pitch Markings ────────────── */}
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Outer Touchline */}
          <rect
            x="10"
            y="10"
            width="280"
            height="345"
            rx="10"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.2"
          />
          {/* Subtle Horizontal Tactical Zone Dividers (ATT / MID / DEF) */}
          <line
            x1="10"
            y1="102"
            x2="290"
            y2="102"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="0.9"
            strokeDasharray="4 5"
          />
          <line
            x1="10"
            y1="224"
            x2="290"
            y2="224"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="0.9"
            strokeDasharray="4 5"
          />
          {/* Halfway Line */}
          <line x1="10" y1="182.5" x2="290" y2="182.5" stroke="rgba(255,255,255,0.16)" strokeWidth="1.15" />
          {/* Center Circle + Spot */}
          <circle cx="150" cy="182.5" r="36" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.15" />
          <circle cx="150" cy="182.5" r="2.4" fill="rgba(255,255,255,0.34)" />

          {/* Top Penalty Box, 6-Yard Box, Spot & Arc */}
          <rect x="76" y="10" width="148" height="58" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.15" />
          <rect x="114" y="10" width="72" height="22" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="1" />
          <circle cx="150" cy="49" r="1.9" fill="rgba(255,255,255,0.28)" />
          <path d="M 122 68 A 34 34 0 0 0 178 68" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.1" />

          {/* Bottom Penalty Box, 6-Yard Box, Spot & Arc */}
          <rect x="76" y="297" width="148" height="58" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.15" />
          <rect x="114" y="333" width="72" height="22" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="1" />
          <circle cx="150" cy="316" r="1.9" fill="rgba(255,255,255,0.28)" />
          <path d="M 122 297 A 34 34 0 0 1 178 297" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.1" />

          {/* Corner Arcs */}
          <path d="M 10 20 A 10 10 0 0 0 20 10" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
          <path d="M 280 10 A 10 10 0 0 0 290 20" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
          <path d="M 10 345 A 10 10 0 0 1 20 355" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
          <path d="M 280 355 A 10 10 0 0 1 290 345" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
        </svg>

        {/* ── Subtle Formation Structure Lines ──────────────── */}
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ zIndex: 5 }}
          aria-hidden="true"
        >
          {rawLinks.map(([fromIdx, toIdx], lIdx) => {
            const from = coords[fromIdx];
            const to = coords[toIdx];
            if (!from || !to) return null;
            return (
              <line
                key={`link-${lIdx}`}
                x1={toSvgX(from.x)}
                y1={toSvgY(from.y)}
                x2={toSvgX(to.x)}
                y2={toSvgY(to.y)}
                stroke="rgba(255,255,255,0.13)"
                strokeWidth="1.1"
                strokeDasharray="3 4"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* ── Edge Sector Strength Pills (Result Mode) ──────── */}
        {sectors && !compact && (
          <div className="pointer-events-none absolute inset-y-0 start-1.5 z-10 flex flex-col justify-around py-11">
            {[
              { label: t('results.pitchView.sectorAtt'), value: sectors.attack, color: '#38BDF8' },
              { label: t('results.pitchView.sectorMid'), value: sectors.midfield, color: '#34D399' },
              { label: t('results.pitchView.sectorDef'), value: sectors.defense, color: '#FBBF24' },
            ].map((sec) => (
              <div
                key={sec.label}
                className="flex flex-col items-center rounded-lg border border-white/10 bg-[#050C0B]/75 px-1 py-0.5 backdrop-blur-sm"
              >
                <span className="text-[6.5px] font-black uppercase tracking-wider text-white/45 font-stats leading-none">
                  {sec.label}
                </span>
                <span
                  className="text-[9px] font-black tabular-nums font-stats leading-tight"
                  style={{ color: sec.color }}
                >
                  {Math.round(sec.value)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ── Player Crest Medallions ───────────────────────── */}
        {mappedSlots.map(({ slotIndex, expectedPos, slot }) => {
          const coord = coords[slotIndex];
          if (!coord) return null;

          const player = slot?.player;
          const hasPlayer = Boolean(player);
          const cost = slot?.cost;
          const matchStat = statBySlotIdx.get(slotIndex);
          const isMotm = motmSlotIdx === slotIndex && effectiveLens === 'impact';
          const isSelected = selectedSlotIdx === slotIndex;

          const isTargetActive =
            variant === 'auction' &&
            !hasPlayer &&
            (slotIndex === activeSlotIdx ||
              activePosition === expectedPos ||
              (rounds && currentRound && rounds[currentRound - 1]?.position === expectedPos));

          const displayName = player ? formatDisplayName(player.name) : '';
          const tierStyle = player?.tier ? getTierStyle(player.tier) : null;
          const ratingTone = matchStat ? getMatchRatingTone(matchStat.rating) : null;
          const EmptyTag = onSelectSlot ? motion.button : motion.div;

          return (
            <div
              key={`slot-${slotIndex}`}
              style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center select-none"
            >
              {hasPlayer && player ? (
                <motion.button
                  type="button"
                  onClick={() => handleSlotClick(expectedPos, slotIndex, true)}
                  initial={{ scale: 0.86, opacity: 0 }}
                  animate={{ scale: isSelected ? 1.08 : 1, opacity: 1 }}
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  className={cn(
                    'group relative flex flex-col items-center justify-between rounded-xl border bg-[#060E10]/92 px-1 py-1 backdrop-blur-md cursor-pointer transition-all',
                    compact
                      ? 'w-[50px] h-[66px]'
                      : 'w-[58px] h-[74px] sm:w-[66px] sm:h-[81px]',
                    isMotm && 'motm-pulse z-20',
                    isSelected && 'ring-2 ring-white/80 z-30',
                  )}
                  style={{
                    borderColor: isMotm
                      ? 'rgba(251,191,36,0.9)'
                      : tierStyle
                        ? `${tierStyle.accent}88`
                        : 'rgba(255,255,255,0.2)',
                    boxShadow: isMotm
                      ? undefined
                      : tierStyle
                        ? `0 6px 18px rgba(0,0,0,0.65), 0 0 14px ${tierStyle.glow}`
                        : '0 6px 18px rgba(0,0,0,0.65)',
                  }}
                  title={`${player.name} (${expectedPos})`}
                >
                  {/* Subtle Top Metallic Accent Bar */}
                  {tierStyle && (
                    <span
                      className="pointer-events-none absolute inset-x-1.5 top-0 h-[2px] rounded-full opacity-90"
                      style={{ background: tierStyle.frame }}
                      aria-hidden="true"
                    />
                  )}

                  {/* MOTM Crown (physical left-1/2 so RTL stays centered) */}
                  {isMotm && (
                    <span
                      className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[#1A1207] shadow-md"
                      title={t('results.pitchView.motm')}
                    >
                      <AppIcon icon={Crown} size={10} weight="fill" />
                    </span>
                  )}

                  {/* Goal / Assist / Save Micro-Badges (Impact Mode) */}
                  {effectiveLens === 'impact' && matchStat && (
                    <div className="pointer-events-none absolute -top-1.5 -end-1.5 z-20 flex flex-col gap-0.5">
                      {matchStat.goals > 0 && (
                        <span className="flex items-center gap-[1px] rounded-full border border-emerald-400/50 bg-[#051512]/95 px-1 py-[0.5px] text-[7px] font-black text-emerald-300 leading-none tabular-nums">
                          <AppIcon icon={SoccerBall} size={7.5} weight="fill" />
                          {matchStat.goals > 1 ? matchStat.goals : ''}
                        </span>
                      )}
                      {matchStat.assists > 0 && (
                        <span className="flex items-center rounded-full border border-sky-400/50 bg-[#06131D]/95 px-1 py-[0.5px] text-[7px] font-black text-sky-300 leading-none">
                          A{matchStat.assists > 1 ? matchStat.assists : ''}
                        </span>
                      )}
                      {(matchStat.saves ?? 0) > 0 && (
                        <span className="flex items-center gap-[1px] rounded-full border border-amber-400/50 bg-[#1A1405]/95 px-1 py-[0.5px] text-[7px] font-black text-amber-300 leading-none tabular-nums">
                          <AppIcon icon={HandPalm} size={7} weight="fill" />
                          {matchStat.saves}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Legend Star */}
                  {player.isLegend && !isMotm && (
                    <span
                      className="pointer-events-none absolute -top-1 -start-1 z-20 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-amber-200/60 bg-[#231B0E] text-amber-300"
                      aria-hidden="true"
                    >
                      <AppIcon icon={Star} size={8} weight="fill" />
                    </span>
                  )}

                  {/* Medallion Portrait + Docked Club Crest & Nation Flag */}
                  <div className="relative mt-0.5 flex items-center justify-center">
                    <div
                      className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0F1B1A]"
                      style={{
                        boxShadow: tierStyle
                          ? `0 0 0 1.5px ${tierStyle.accent}95`
                          : '0 0 0 1px rgba(255,255,255,0.2)',
                      }}
                    >
                      <PlayerImage
                        imageUrl={player.imageUrl}
                        name={player.name}
                        tier={player.tier}
                        size={32}
                      />
                    </div>

                    {/* Docked Club Crest (Fixed physical left) */}
                    {player.club && (
                      <ClubCrestBadge
                        clubName={player.club}
                        clubLogoUrl={player.clubLogo}
                        className="absolute -bottom-0.5 -left-3 h-3.5 w-3.5 sm:h-4 sm:w-4 border border-white/30 bg-[#050C0B]/95 p-[1px] shadow-md"
                      />
                    )}

                    {/* Docked Nation Flag (Fixed physical right, crisp 3:2 ratio) */}
                    {player.nation && (
                      <CountryFlagBadge
                        nationName={player.nation}
                        flagUrl={player.nationFlag}
                        className="absolute -bottom-0.5 -right-3 h-[10px] w-[14px] sm:h-[11px] sm:w-4 rounded-[2px] border border-white/30 shadow-md"
                      />
                    )}
                  </div>

                  {/* Readable Name + Mini Pos */}
                  <div className="flex w-full flex-col items-center leading-none gap-[1px]">
                    <span className="font-card font-extrabold uppercase text-[8.5px] sm:text-[9.5px] text-white truncate max-w-full text-center tracking-tight px-0.5">
                      {displayName}
                    </span>
                    <span className="text-[6.5px] sm:text-[7px] font-black uppercase text-white/45 font-stats tracking-wider">
                      {expectedPos}
                      {player.kitNumber !== undefined ? ` · #${player.kitNumber}` : ''}
                    </span>
                  </div>

                  {/* Bottom Value Pill (Impact Rating / Auction Price / OVR) */}
                  <div className="flex w-full items-center justify-center">
                    {effectiveLens === 'impact' && matchStat && ratingTone ? (
                      <span
                        className={cn(
                          'font-stats font-black px-1.5 py-[1px] rounded-full text-[8.5px] sm:text-[9px] leading-none tabular-nums border',
                          ratingTone.text,
                          ratingTone.bg,
                          ratingTone.border,
                        )}
                      >
                        {matchStat.rating.toFixed(1)}
                      </span>
                    ) : cost !== undefined ? (
                      <span className="font-stats font-black text-game-accent bg-game-accent/15 border border-game-accent/40 px-1.5 py-[1px] rounded-full text-[8px] sm:text-[8.5px] leading-none tabular-nums">
                        <bdi dir="ltr">${cost}M</bdi>
                      </span>
                    ) : player.rating ? (
                      <span className="font-stats font-black text-tier-gold bg-tier-gold/15 border border-tier-gold/40 px-1.5 py-[1px] rounded-full text-[8px] sm:text-[8.5px] leading-none tabular-nums">
                        {player.rating}
                      </span>
                    ) : (
                      <span className="font-stats font-black text-[#9AA0AE] bg-white/10 px-1.5 py-[1px] rounded-full text-[8px] leading-none">
                        <AppIcon icon={Check} size={8} weight="bold" />
                      </span>
                    )}
                  </div>
                </motion.button>
              ) : (
                <EmptyTag
                  {...(onSelectSlot
                    ? {
                        type: 'button' as const,
                        onClick: () => handleSlotClick(expectedPos, slotIndex, false),
                        whileHover: { scale: 1.05 },
                        whileTap: { scale: 0.96 },
                      }
                    : {})}
                  className={cn(
                    'group relative flex flex-col items-center justify-center rounded-xl transition-all select-none',
                    compact
                      ? 'w-[46px] h-[60px]'
                      : 'w-[52px] h-[66px] sm:w-[60px] sm:h-[74px]',
                    onSelectSlot ? 'cursor-pointer' : 'cursor-default',
                    isTargetActive
                      ? 'border-2 border-game-accent bg-game-accent/15 text-game-accent shadow-[0_0_24px_var(--hub-accent-glow)] z-20'
                      : 'border border-dashed border-white/18 bg-[#050C0B]/60 text-[#9AA0AE] backdrop-blur-sm z-10',
                    onSelectSlot && !isTargetActive && 'hover:border-game-accent/50 hover:text-white',
                  )}
                  title={expectedPos}
                >
                  {isTargetActive ? (
                    <>
                      <span
                        className="arena-target-ping pointer-events-none absolute inset-0 rounded-xl border border-game-accent/60"
                        aria-hidden="true"
                      />
                      <div className="relative flex flex-col items-center gap-0.5 text-center">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-game-accent/25 text-game-accent border border-game-accent/50">
                          <AppIcon icon={Plus} size={13} weight="bold" />
                        </span>
                        <span className="text-[9px] font-black tracking-wider text-game-accent uppercase font-stats leading-tight">
                          {expectedPos}
                        </span>
                        <span className="text-[7.5px] font-black uppercase tracking-wider text-game-accent/90 leading-none">
                          {t('auction.liveSlot')}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-center">
                      <AppIcon icon={Plus} size={12} weight="bold" className="opacity-45" />
                      <span className="text-[9px] font-extrabold tracking-wider uppercase text-[#9AA0AE] font-stats leading-none">
                        {expectedPos}
                      </span>
                    </div>
                  )}
                </EmptyTag>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Tap-to-Inspect Bottom Glass Strip ──────────────── */}
      <AnimatePresence>
        {selectedItem && selectedPlayer && (
          <motion.div
            key={selectedPlayer.id ?? selectedPlayer.name}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-[340px] sm:max-w-[384px] rounded-2xl border border-white/12 bg-[#071110]/92 px-3 py-2 backdrop-blur-xl shadow-[0_12px_28px_rgba(0,0,0,0.55)] flex items-center justify-between gap-2.5 shrink-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-9 w-9 shrink-0 rounded-full overflow-hidden ring-1 ring-white/25 bg-[#0F1B1A]">
                <PlayerImage
                  imageUrl={selectedPlayer.imageUrl}
                  name={selectedPlayer.name}
                  tier={selectedPlayer.tier}
                  size={36}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate text-xs font-extrabold text-white leading-tight">
                    {selectedPlayer.name}
                  </span>
                  {selectedItem.slot.isSub && (
                    <span className="rounded bg-white/10 px-1 py-[1px] text-[7.5px] font-black text-white/70 font-stats uppercase shrink-0">
                      {t('results.pitchView.subBadge')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#9AA8A6] truncate">
                  <span className="font-stats font-bold text-white/80">{selectedItem.expectedPos}</span>
                  {selectedPlayer.club && (
                    <>
                      <ClubCrestBadge
                        clubName={selectedPlayer.club}
                        clubLogoUrl={selectedPlayer.clubLogo}
                        className="h-3.5 w-3.5 border-0 p-0 shadow-none bg-transparent"
                      />
                      <span className="truncate">{selectedPlayer.club}</span>
                    </>
                  )}
                  {selectedPlayer.nation && (
                    <>
                      <CountryFlagBadge
                        nationName={selectedPlayer.nation}
                        flagUrl={selectedPlayer.nationFlag}
                        className="h-[10px] w-[14px] rounded-[2px] border-0 shadow-none"
                      />
                      <span className="truncate">{selectedPlayer.nation}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {selectedStat ? (
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-black font-stats text-emerald-300 tabular-nums">
                      {selectedStat.rating.toFixed(1)}
                      {selectedStat.goals > 0 && ` · ${selectedStat.goals}G`}
                      {selectedStat.assists > 0 && ` · ${selectedStat.assists}A`}
                      {(selectedStat.saves ?? 0) > 0 && ` · ${selectedStat.saves}SV`}
                    </span>
                  ) : selectedItem.slot.cost !== undefined ? (
                    <span className="text-[9.5px] font-black font-stats text-game-accent tabular-nums">
                      <bdi dir="ltr">${selectedItem.slot.cost}M</bdi>
                    </span>
                  ) : selectedPlayer.rating ? (
                    <span className="text-[9.5px] font-black font-stats text-tier-gold tabular-nums">
                      OVR {selectedPlayer.rating}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSlotIdx(null)}
              aria-label={t('results.pitchView.closeInspector')}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
            >
              <AppIcon icon={X} size={13} weight="bold" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
