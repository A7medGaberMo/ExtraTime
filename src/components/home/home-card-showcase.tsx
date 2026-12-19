'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  Detective,
  DotsSixVertical,
  Lightning,
  Prohibit,
  SortDescending,
  Vault,
} from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { PlayerCard } from '@/components/shared/player-card';
import { RankEntityAvatar } from '@/components/rank/rank-entity-avatar';
import {
  SNIPE_TOP_TIER_POOL,
  RANK_SHOWCASE_POOL,
  BANK_SHOWCASE_POOL,
  FAKE_SHOWCASE_POOL,
  shuffleArray,
} from '@/components/home/home-showcase-data';
import type { GameId } from '@/config/games';
import { cn } from '@/lib/utils';

const BANK_MULTIPLIERS = ['1×', '2×', '4×', '8×'];
const RANK_BAR_WIDTHS = ['w-full', 'w-[76%]', 'w-[56%]'];

interface HomeCardShowcaseProps {
  mode: GameId;
  isActive: boolean;
  isRTL: boolean;
}

/**
 * Zero-server-read auto-shuffling card displayer for Home active game cards.
 * - Snipe: 3D staggered deal-in + subtle levitation + holographic sheen sweep.
 * - Rank: Cascading leaderboard rows with animated stat-bar fills & #1 highlight sweep.
 * - Bank: Cascading trivia options with timed lock-in glow & multiplier pulse.
 */
export function HomeCardShowcase({ mode, isActive, isRTL }: HomeCardShowcaseProps) {
  const [snipeDeck, setSnipeDeck] = useState(SNIPE_TOP_TIER_POOL);
  const [rankDeck, setRankDeck] = useState(RANK_SHOWCASE_POOL);
  const [bankDeck, setBankDeck] = useState(BANK_SHOWCASE_POOL);
  const [fakeDeck, setFakeDeck] = useState(FAKE_SHOWCASE_POOL);
  const [index, setIndex] = useState(0);

  // Auto-shuffle all decks client-side after mount (SSR-safe, 0 server reads)
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setSnipeDeck(shuffleArray(SNIPE_TOP_TIER_POOL));
      setRankDeck(shuffleArray(RANK_SHOWCASE_POOL));
      setBankDeck(shuffleArray(BANK_SHOWCASE_POOL));
      setFakeDeck(shuffleArray(FAKE_SHOWCASE_POOL));
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const slideCount =
    mode === 'snipe'
      ? Math.max(1, Math.floor(snipeDeck.length / 3))
      : mode === 'rank'
        ? rankDeck.length
        : mode === 'fake'
          ? fakeDeck.length
          : bankDeck.length;

  // Auto-cycle and automatically reshuffle when a full cycle completes (0 server reads)
  useEffect(() => {
    if (!isActive) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = setInterval(() => {
      setIndex((prev) => {
        const next = prev + 1;
        if (next >= slideCount) {
          if (mode === 'snipe') {
            setSnipeDeck(shuffleArray(SNIPE_TOP_TIER_POOL));
          } else if (mode === 'rank') {
            setRankDeck(shuffleArray(RANK_SHOWCASE_POOL));
          } else if (mode === 'fake') {
            setFakeDeck(shuffleArray(FAKE_SHOWCASE_POOL));
          } else {
            setBankDeck(shuffleArray(BANK_SHOWCASE_POOL));
          }
          return 0;
        }
        return next;
      });
    }, 3800);
    return () => clearInterval(timer);
  }, [isActive, mode, slideCount]);

  if (mode === 'snipe') {
    const base = (index * 3) % snipeDeck.length;
    const leftPlayer = snipeDeck[base];
    const centerPlayer = snipeDeck[(base + 1) % snipeDeck.length];
    const rightPlayer = snipeDeck[(base + 2) % snipeDeck.length];
    const trioKey = `${leftPlayer.id}-${centerPlayer.id}-${rightPlayer.id}`;

    return (
      <div
        aria-hidden="true"
        className="home-showcase-inner flex flex-col items-center justify-center shrink-0 select-none my-auto py-0.5 pointer-events-none"
      >
        {/* 3D Spotlight Auction Trio — staggered deal-in + levitation + holo sweep */}
        <div
          key={trioKey}
          dir="ltr"
          className="home-snipe-deck relative flex items-center justify-center w-[220px] h-[132px] sm:w-[290px] sm:h-[192px] xl:w-[320px] xl:h-[214px]"
        >
          {/* Pulsing radial spotlight halo behind the featured card */}
          <div className="pointer-events-none absolute inset-x-10 inset-y-3 rounded-full bg-game-accent/22 blur-2xl animate-pulse" />
          <div className="pointer-events-none absolute w-28 h-28 sm:w-40 sm:h-40 rounded-full border border-game-accent/20 bg-radial from-game-accent/15 to-transparent" />

          {/* Left Wing Card (staggered 3D fan-out) */}
          <div className="absolute z-10 -translate-x-12 sm:-translate-x-18 xl:-translate-x-21 translate-y-1.5 sm:translate-y-2 scale-[0.68] sm:scale-[0.84] xl:scale-[0.92]">
            <div className="et-card-fan-left">
              <PlayerCard player={leftPlayer} size="xs" />
            </div>
          </div>

          {/* Right Wing Card (staggered 3D fan-out) */}
          <div className="absolute z-10 translate-x-12 sm:translate-x-18 xl:translate-x-21 translate-y-1.5 sm:translate-y-2 scale-[0.68] sm:scale-[0.84] xl:scale-[0.92]">
            <div className="et-card-fan-right">
              <PlayerCard player={rightPlayer} size="xs" />
            </div>
          </div>

          {/* Center Hero Card (3D deal-in + weightless levitation + holographic sheen) */}
          <div className="absolute z-20 scale-[0.82] sm:scale-100 xl:scale-110 drop-shadow-[0_20px_34px_rgba(0,0,0,0.72)]">
            <div className="et-card-levitate">
              <div className="et-card-deal-center relative rounded-[14px] overflow-hidden">
                <PlayerCard player={centerPlayer} size="xs" />
                {/* Diagonal holographic sweep across card surface */}
                <div className="et-holo-sheen pointer-events-none absolute inset-y-0 -inset-x-6 w-12 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'rank') {
    const activeIdx = index % rankDeck.length;
    const preview = rankDeck[activeIdx];

    return (
      <div
        aria-hidden="true"
        className="home-showcase-inner w-full max-w-[290px] sm:max-w-[320px] xl:max-w-[340px] mx-auto lg:mx-0 shrink-0 select-none my-auto pointer-events-none"
      >
        <div
          key={preview.id}
          className="relative rounded-2xl border border-game-accent/35 bg-black/48 backdrop-blur-md p-2.5 sm:p-3.5 shadow-[0_14px_32px_-10px_var(--et-shade-80),0_0_24px_-8px_var(--game-glow)] overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-game-accent/60 to-transparent" />

          {/* Mini challenge header */}
          <div className="et-row-cascade flex items-center justify-between gap-2 mb-1.5 sm:mb-2.5">
            <span className="text-[11px] sm:text-xs font-bold text-foreground truncate">
              {isRTL ? preview.titleAr : preview.titleEn}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-game-accent/15 border border-game-accent/35 px-2 py-0.5 text-[9px] font-black font-stats uppercase text-game-accent">
              <AppIcon icon={SortDescending} size={11} weight="bold" />
              {isRTL ? 'ترتيب' : 'RANK'}
            </span>
          </div>

          {/* 3 cascading RankEntityAvatar rows with animated stat-bar fills */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            {preview.items.map((item, idx) => (
              <div
                key={`${preview.id}-${item.rank}`}
                style={{ animationDelay: `${80 + idx * 85}ms` }}
                className={cn(
                  'et-row-cascade relative overflow-hidden flex items-center justify-between gap-2 rounded-xl border px-2 py-1 sm:px-2.5 sm:py-1.5',
                  item.rank === 3 && 'home-rank-row-3',
                  item.rank === 1
                    ? 'bg-game-accent/10 border-game-accent/45'
                    : 'bg-white/[0.03] border-white/10',
                )}
              >
                {/* Animated proportional stat bar backdrop */}
                <div
                  className={cn(
                    'et-bar-fill pointer-events-none absolute inset-y-0 start-0',
                    RANK_BAR_WIDTHS[idx] ?? 'w-1/2',
                    item.rank === 1
                      ? 'bg-gradient-to-r rtl:bg-gradient-to-l from-game-accent/20 to-transparent'
                      : 'bg-gradient-to-r rtl:bg-gradient-to-l from-white/[0.06] to-transparent',
                  )}
                />
                {item.rank === 1 && (
                  <div className="et-holo-sheen pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-game-accent/25 to-transparent" />
                )}

                <div className="relative z-10 flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      'flex h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-md text-[9px] sm:text-[10px] font-black font-stats',
                      item.rank === 1
                        ? 'bg-game-accent text-game-on-accent shadow-[0_0_10px_var(--game-glow)]'
                        : 'bg-white/10 text-white/80',
                    )}
                  >
                    #{item.rank}
                  </span>
                  <div className="shrink-0 scale-75 sm:scale-85 -m-1">
                    <RankEntityAvatar
                      media={item.media}
                      name={isRTL ? item.nameAr : item.nameEn}
                      size="sm"
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-foreground truncate">
                    {isRTL ? item.nameAr : item.nameEn}
                  </span>
                </div>
                <div className="relative z-10 flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] sm:text-[11px] font-black font-stats text-game-accent">
                    {isRTL ? item.statAr : item.statEn}
                  </span>
                  <AppIcon icon={DotsSixVertical} size={12} className="text-white/30" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'fake') {
    const activeIdx = index % fakeDeck.length;
    const preview = fakeDeck[activeIdx];

    return (
      <div
        aria-hidden="true"
        className="home-showcase-inner w-full max-w-[290px] sm:max-w-[320px] xl:max-w-[340px] mx-auto lg:mx-0 shrink-0 select-none my-auto pointer-events-none"
      >
        <div
          key={preview.id}
          className="relative rounded-2xl border border-game-accent/35 bg-black/48 backdrop-blur-md p-2.5 sm:p-3.5 shadow-[0_14px_32px_-10px_var(--et-shade-80),0_0_24px_-8px_var(--game-glow)] overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-game-accent/60 to-transparent" />

          {/* Rule header + 9 SAFE / 3 FAKE counter (zero hints on individual cards) */}
          <div className="et-row-cascade flex items-center justify-between gap-2 mb-1.5 sm:mb-2.5">
            <span className="text-[11px] sm:text-xs font-bold text-foreground truncate">
              {isRTL ? preview.ruleAr : preview.ruleEn}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-danger/15 border border-danger/40 px-2 py-0.5 text-[9px] font-black font-stats uppercase text-danger">
              <AppIcon icon={Detective} size={11} weight="bold" />
              {isRTL ? '3 فيك' : '3 FAKE'}
            </span>
          </div>

          {/* 3x2 shared deduction board preview — 2nd row gracefully hides on short containers */}
          <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
            {preview.cards.map((card, idx) => {
              const isSafe = card.state === 'safe';
              const isFake = card.state === 'fake';
              return (
                <div
                  key={`${preview.id}-${card.id}`}
                  style={{ animationDelay: `${70 + idx * 60}ms` }}
                  className={cn(
                    'et-row-cascade relative overflow-hidden flex items-center gap-1.5 rounded-xl border px-1.5 py-1 sm:px-2 sm:py-1.5 min-w-0',
                    idx >= 3 && 'home-fake-row-2',
                    isSafe && 'bg-success/12 border-success/40',
                    isFake && 'et-fake-redcard',
                    !isSafe && !isFake && 'bg-white/[0.03] border-white/10',
                  )}
                >
                  <div className="shrink-0 scale-75 -m-1.5">
                    <RankEntityAvatar
                      media={card.media}
                      name={isRTL ? card.nameAr : card.nameEn}
                      size="sm"
                    />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-foreground truncate flex-1">
                    {isRTL ? card.nameAr : card.nameEn}
                  </span>
                  {isSafe && (
                    <AppIcon
                      icon={CheckCircle}
                      size={12}
                      weight="fill"
                      className="shrink-0 text-success"
                    />
                  )}
                  {isFake && (
                    <AppIcon
                      icon={Prohibit}
                      size={12}
                      weight="bold"
                      className="et-bank-bolt-pop shrink-0 text-danger"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // mode === 'bank'
  const activeIdx = index % bankDeck.length;
  const preview = bankDeck[activeIdx];
  const options = isRTL ? preview.optionsAr : preview.optionsEn;

  return (
    <div
      aria-hidden="true"
      className="home-showcase-inner w-full max-w-[290px] sm:max-w-[320px] xl:max-w-[340px] mx-auto lg:mx-0 shrink-0 select-none my-auto pointer-events-none"
    >
      <div
        key={preview.id}
        className="relative rounded-2xl border border-game-accent/35 bg-black/48 backdrop-blur-md p-2.5 sm:p-3.5 shadow-[0_14px_32px_-10px_var(--et-shade-80),0_0_24px_-8px_var(--game-glow)] overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-game-accent/60 to-transparent" />

        {/* Header: category + pulsing streak multiplier ladder */}
        <div className="et-row-cascade flex items-center justify-between gap-1.5 mb-1.5 sm:mb-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-game-accent/15 border border-game-accent/35 px-2 py-0.5 text-[9px] font-black font-stats uppercase text-game-accent truncate">
            <AppIcon icon={Vault} size={10} weight="duotone" />
            {isRTL ? preview.catAr : preview.catEn}
          </span>
          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            {BANK_MULTIPLIERS.map((m, idx) => (
              <span
                key={m}
                className={cn(
                  'rounded-md px-1.5 py-0.5 text-[9px] font-black font-stats border transition-all',
                  idx === preview.activeStep
                    ? 'bg-game-accent text-game-on-accent border-game-accent shadow-[0_0_12px_var(--game-glow)] animate-pulse'
                    : idx < preview.activeStep
                      ? 'bg-game-accent/15 text-game-accent border-game-accent/30'
                      : 'bg-white/[0.04] text-white/40 border-white/10',
                )}
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Mini trivia prompt */}
        <p
          style={{ animationDelay: '70ms' }}
          className="et-row-cascade text-[11px] sm:text-xs font-bold text-foreground leading-snug mb-1.5 sm:mb-2.5 line-clamp-2"
        >
          {isRTL ? preview.qAr : preview.qEn}
        </p>

        {/* 2x2 cascading options with timed lock-in glow on the winning answer */}
        <div className="home-bank-options grid grid-cols-2 gap-1 sm:gap-1.5">
          {options.map((opt, idx) => {
            const isHighlighted = idx === preview.correctIndex;
            return (
              <div
                key={opt}
                style={{ animationDelay: `${110 + idx * 55}ms` }}
                className={cn(
                  'et-row-cascade relative overflow-hidden flex items-center justify-between gap-1 rounded-lg border px-2 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold truncate',
                  isHighlighted
                    ? 'et-bank-lockin text-foreground'
                    : 'bg-white/[0.03] border-white/10 text-white/70',
                )}
              >
                <span className="truncate">{opt}</span>
                {isHighlighted && (
                  <AppIcon
                    icon={Lightning}
                    size={11}
                    weight="fill"
                    className="et-bank-bolt-pop shrink-0 text-game-accent"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
