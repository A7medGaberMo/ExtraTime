'use client';

import React, { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import { Plus, SignIn, ArrowRight, Database, Ranking, Vault } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { ActiveMatchBanner } from '@/components/shared/active-match-banner';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { GAMES, HOME_GAMES, type GameId } from '@/config/games';
import { cn } from '@/lib/utils';

export type GameModeId = GameId;

interface HomeLobbyProps {
  queueCounts: {
    snipe: number;
    rank: number;
    bank: number;
  };
  onPlayMode: (mode: GameModeId, variant?: 'solo' | 'public') => void;
  loading?: boolean;
}

const STATS_SLIDES = [
  { id: 'players', stat: '+5000', titleAr: 'لاعب رسمي', titleEn: 'Official Players', icon: Database },
  { id: 'bank', stat: '+930', titleAr: 'سؤال بنكي', titleEn: 'Bank Questions', icon: Vault },
  { id: 'rank', stat: '+250', titleAr: 'تحدي ترتيب', titleEn: 'Rank Challenges', icon: Ranking },
];

/** Pulsing live-status dot synced with the active game's dynamic accent. */
function LivePulseDot() {
  return (
    <span aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2 flex gap-1 pointer-events-none">
      <span className="flex h-2 w-2 rounded-full bg-game-accent animate-pulse shadow-[0_0_10px_var(--game-glow)]" />
    </span>
  );
}

export function HomeLobby({ queueCounts, onPlayMode, loading }: HomeLobbyProps) {
  const { lang, t } = useI18n();
  const isRTL = lang === 'ar';
  const [activeMode, setActiveMode] = useState<GameModeId>('snipe');
  const [statIndex, setStatIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStatIndex((prev) => (prev + 1) % STATS_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      data-game={activeMode}
      className="relative flex flex-col h-full min-h-0 w-full bg-canvas overflow-y-auto overflow-x-clip overscroll-y-contain scrollbar-none selection:bg-game-accent/20 selection:text-foreground"
    >
      {/* 1. Stadium Lights FX (Top corners glow) */}
      <div aria-hidden="true" className="absolute top-0 left-0 w-[50vw] h-[50vw] bg-white/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen transform -translate-x-1/2 -translate-y-1/2" />
      <div aria-hidden="true" className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-white/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen transform translate-x-1/2 -translate-y-1/2" />

      {/* 2. Abstract Pitch Lines Overlay */}
      <div aria-hidden="true" className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(var(--et-white) 1px, transparent 1px), linear-gradient(90deg, var(--et-white) 1px, transparent 1px)', backgroundSize: '120px 120px', transform: 'perspective(1000px) rotateX(70deg) scale(2)', transformOrigin: 'top center' }} />

      {/* 3. Ambient Mode Glow — follows the selected game via the data-game scope */}
      <div aria-hidden="true" className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div key={activeMode} className="w-[140vw] h-[140vw] md:w-[75vw] md:h-[75vw] rounded-full blur-[140px] opacity-35 bg-gradient-to-tr from-game-grad-from to-game-grad-to transition-all duration-700" />
      </div>

      {/* Screen-reader accessible heading */}
      <h1 className="sr-only">ExtraTime - {t('home.heroBadge')}</h1>

      {/* Main Accordion Container (The Cards) — shrink-0 prevents cards from ever colliding with ActiveMatchBanner on short viewports; my-auto safely centers when space allows */}
      <div className="flex-1 shrink-0 lg:shrink lg:min-h-[400px] w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-[calc(max(0.5rem,env(safe-area-inset-top,0.5rem))+3.875rem)] sm:pt-[calc(max(0.5rem,env(safe-area-inset-top,0.5rem))+4.5rem)] pb-2 sm:pb-4 flex flex-col relative z-10">
        <div className="my-auto w-full lg:flex-1 lg:max-h-[540px] lg:min-h-[340px] flex flex-col lg:flex-row gap-2 sm:gap-3 lg:gap-4">
          {HOME_GAMES.map((modeDef) => {
            const isActive = activeMode === modeDef.id;
            const qc = queueCounts[modeDef.id] || 0;
            const ModeIcon = modeDef.icon;

            return (
              <div
                key={modeDef.id}
                data-game={modeDef.id}
                role={isActive ? undefined : 'button'}
                tabIndex={isActive ? undefined : 0}
                aria-expanded={isActive}
                onClick={() => !isActive && setActiveMode(modeDef.id)}
                onKeyDown={(e) => {
                  if (!isActive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setActiveMode(modeDef.id);
                  }
                }}
                className={cn(
                  "group relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] border transition-[flex,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none flex flex-col lg:flex-row focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent",
                  isActive
                    ? "flex-none lg:flex-[5] bg-surface shadow-[0_20px_50px_-12px_var(--et-shade-80),0_0_32px_-8px_var(--game-glow)] border-game-accent/55 cursor-default"
                    : "flex-none h-12 sm:h-14 lg:flex-1 lg:h-auto bg-white/[0.025] border-white/10 hover:bg-white/[0.055] hover:border-game-accent/40 cursor-pointer"
                )}
              >
                {/* Background Glow — game gradient from this card's own data-game scope */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 bg-gradient-to-br from-game-grad-from to-game-grad-to opacity-0 transition-opacity duration-500 motion-reduce:transition-none pointer-events-none",
                    isActive ? "opacity-20" : "group-hover:opacity-15"
                  )}
                />

                {/* Subtle top inner specular highlight on active card */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-game-accent/50 to-transparent transition-opacity duration-500",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                />

                {/* Inactive State Content (Fades out quickly on activation to avoid overlapping active content) */}
                <div
                  aria-hidden={isActive}
                  className={cn(
                    "absolute inset-0 flex flex-row lg:flex-col items-center justify-center gap-2.5 lg:gap-4 px-3 sm:px-4 transition-[opacity,transform] ease-out motion-reduce:transition-none",
                    isActive
                      ? "opacity-0 scale-95 duration-150 pointer-events-none"
                      : "opacity-100 scale-100 duration-300 delay-150"
                  )}
                >
                  <AppIcon icon={ModeIcon} size={20} className="shrink-0 text-muted group-hover:text-game-accent transition-colors sm:w-[22px] sm:h-[22px] lg:w-7 lg:h-7" />
                  <span className="text-xs sm:text-sm font-black tracking-[0.18em] rtl:tracking-normal uppercase text-muted group-hover:text-foreground lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap transition-colors">
                    {t(modeDef.titleKey)}
                  </span>
                </div>

                {/* Active State Content */}
                <div
                  aria-hidden={!isActive}
                  className={cn(
                    "relative flex flex-col justify-between gap-3.5 sm:gap-5 lg:gap-6 h-full w-full p-4 xs:p-5 sm:p-7 lg:p-10 xl:p-11 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isActive
                      ? "opacity-100 translate-y-0 lg:translate-x-0 duration-300 delay-100"
                      : "opacity-0 translate-y-2 lg:translate-y-0 lg:translate-x-2 duration-150 pointer-events-none absolute inset-0"
                  )}
                >
                  {/* Giant faded watermark icon (anchored cleanly away from interactive targets) */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute -end-6 -bottom-4 lg:-end-6 lg:bottom-auto lg:-top-6 opacity-[0.07] lg:opacity-[0.09] pointer-events-none transform -rotate-12 transition-transform duration-1000 text-game-accent",
                      isActive ? "scale-100" : "scale-75"
                    )}
                  >
                    <AppIcon icon={ModeIcon} size={200} weight="fill" className="sm:w-[260px] sm:h-[260px] lg:w-[340px] lg:h-[340px]" />
                  </div>

                  {/* Top Section */}
                  <div className="flex flex-col relative z-10 min-h-0">
                    <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4 lg:mb-5">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full sm:rounded-2xl bg-game-accent/12 backdrop-blur-md border border-game-accent/35 shadow-lg text-game-accent shrink-0">
                          <AppIcon icon={ModeIcon} size={18} weight="duotone" className="sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 bg-black/50 backdrop-blur-md border border-white/10 rounded-full px-2.5 py-1 sm:px-3.5 sm:py-1.5 min-w-0">
                          <span className="flex h-1.5 w-1.5 shrink-0 rounded-full bg-game-accent animate-pulse" />
                          <span className="text-[10px] sm:text-xs font-bold tracking-[0.08em] sm:tracking-[0.14em] rtl:tracking-normal uppercase text-foreground font-stats whitespace-nowrap truncate">
                            {qc} {isRTL ? 'في الانتظار' : 'Waiting'}
                          </span>
                        </div>
                      </div>

                      {/* Hub Link Arrow Button */}
                      <Link
                        href={modeDef.href}
                        onClick={(e) => e.stopPropagation()}
                        tabIndex={isActive ? 0 : -1}
                        aria-label={isRTL ? `الانتقال إلى صالة ${t(modeDef.titleKey)}` : `Go to ${t(modeDef.titleKey)} Hub`}
                        className="btn-haptic shrink-0 flex items-center gap-1.5 sm:gap-2 ps-2.5 pe-1.5 py-1 sm:ps-3.5 sm:pe-2 sm:py-1.5 min-h-8 rounded-full bg-white/6 hover:bg-white/15 border border-white/15 hover:border-game-accent/60 text-white/90 hover:text-foreground transition-all backdrop-blur-md group/hub text-[11px] sm:text-xs font-semibold shadow-sm"
                      >
                        <span className="inline font-stats uppercase tracking-wider rtl:tracking-normal text-[10px] sm:text-[11px] whitespace-nowrap">
                          {isRTL ? 'صالة اللعبة' : 'Hub'}
                        </span>
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 group-hover/hub:bg-game-accent group-hover/hub:text-canvas transition-colors">
                          <AppIcon icon={ArrowRight} size={13} weight="bold" className="transition-transform group-hover/hub:translate-x-0.5 rtl:group-hover/hub:-translate-x-0.5" />
                        </div>
                      </Link>
                    </div>

                    <h2 className="text-[clamp(2.125rem,7vw,2.75rem)] sm:text-[clamp(3rem,6vw,4.25rem)] lg:text-[clamp(3.75rem,5vw,5rem)] font-display font-black text-foreground tracking-tight leading-[1.02] mb-1.5 sm:mb-3 drop-shadow-md text-balance">
                      {t(modeDef.titleKey)}
                    </h2>
                    <p className="max-w-sm lg:max-w-md text-[13px] xs:text-sm sm:text-base font-medium text-white/75 leading-snug sm:leading-relaxed drop-shadow-sm line-clamp-2 sm:line-clamp-none text-pretty">
                      {t(modeDef.taglineKey)}
                    </p>
                  </div>

                  {/* Bottom Section: Actions (1v1 Duel & Solo Mode) — consistent 96px block on mobile so Snipe/Rank/Bank cards match heights */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center sm:justify-start min-h-[96px] sm:min-h-0 gap-2 sm:gap-3.5 lg:mt-auto z-10 w-full sm:w-auto self-start shrink-0">
                    {modeDef.id === 'snipe' ? (
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onPlayMode(modeDef.id, 'public')}
                        disabled={loading}
                        className="group flex items-center justify-center gap-2 sm:gap-3 rounded-full sm:rounded-2xl min-h-11 sm:min-h-13 px-5 py-2.5 sm:px-8 sm:py-3.5 lg:px-10 lg:py-4 font-black tracking-wide transition-all hover:scale-[1.015] active:scale-[0.98] shadow-[0_10px_28px_-6px_var(--game-glow),inset_0_1px_0_var(--et-hi-40)] border disabled:opacity-50 w-full sm:w-auto bg-gradient-to-b from-game-accent-light to-game-accent-deep text-game-on-accent border-game-accent/55 hover:brightness-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent"
                      >
                        <span className="text-xs sm:text-sm lg:text-base uppercase tracking-wider rtl:tracking-normal whitespace-nowrap">{isRTL ? 'مباراة عامة' : 'Public Match'}</span>
                        <AppIcon icon={ArrowRight} size={16} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 sm:w-[18px]" />
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          tabIndex={isActive ? 0 : -1}
                          onClick={() => onPlayMode(modeDef.id, 'public')}
                          disabled={loading}
                          className="group flex items-center justify-center gap-2 sm:gap-3 rounded-full sm:rounded-2xl min-h-11 sm:min-h-13 px-5 py-2.5 sm:px-8 sm:py-3.5 lg:px-10 lg:py-4 font-black tracking-wide transition-all hover:scale-[1.015] active:scale-[0.98] shadow-[0_10px_28px_-6px_var(--game-glow),inset_0_1px_0_var(--et-hi-40)] border disabled:opacity-50 w-full sm:w-auto bg-gradient-to-b from-game-accent-light to-game-accent-deep text-game-on-accent border-game-accent/55 hover:brightness-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent"
                        >
                          <span className="text-xs sm:text-sm lg:text-base uppercase tracking-wider rtl:tracking-normal whitespace-nowrap">{isRTL ? 'مباراة عامة 1ضد1' : '1v1 Public'}</span>
                          <AppIcon icon={ArrowRight} size={16} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 sm:w-[18px]" />
                        </button>
                        <button
                          type="button"
                          tabIndex={isActive ? 0 : -1}
                          onClick={() => onPlayMode(modeDef.id, 'solo')}
                          disabled={loading}
                          className="flex items-center justify-center gap-2 rounded-full sm:rounded-2xl min-h-11 sm:min-h-13 px-5 py-2.5 sm:px-8 sm:py-3.5 lg:px-10 lg:py-4 text-foreground font-bold tracking-wide transition-all bg-black/55 backdrop-blur-xl border border-white/18 hover:bg-white/10 hover:border-game-accent/45 active:scale-[0.98] shadow-lg w-full sm:w-auto uppercase text-xs sm:text-sm lg:text-base whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent"
                        >
                          {isRTL ? 'لعب فردي' : 'Solo Mode'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Dock: Active Match Banner (if live) + Action Grid */}
      <div className="flex-none px-3 sm:px-6 lg:px-8 pb-[max(0.625rem,env(safe-area-inset-bottom,0.625rem))] sm:pb-5 z-10 max-w-7xl mx-auto w-full flex flex-col gap-2 sm:gap-2.5">
        <ErrorBoundary fallback={null}>
          <ActiveMatchBanner />
        </ErrorBoundary>

        {/* Bottom Action Grid: 2+1 on mobile, sleek single-row 3-col dock on md+ */}
        <div className="grid grid-cols-2 md:grid-cols-3 md:auto-rows-fr gap-2 sm:gap-3 w-full">
          {/* Create Room */}
          <Link href={GAMES[activeMode].createHref} className="flex items-center justify-start gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3.5 rounded-[1.125rem] sm:rounded-2xl bg-white/[0.025] border border-white/10 hover:bg-white/[0.055] hover:border-game-accent/35 active:scale-[0.99] transition-all group backdrop-blur-md shadow-lg min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg sm:rounded-xl bg-game-accent/10 border border-game-accent/25 flex items-center justify-center group-hover:scale-105 group-hover:bg-game-accent/20 transition-all">
              <AppIcon icon={Plus} size={16} className="text-game-accent sm:w-[18px] sm:h-[18px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-bold text-foreground tracking-wide leading-tight truncate">{isRTL ? 'غرفة خاصة' : 'Create Private'}</span>
              <span className="text-[10px] sm:text-xs text-muted mt-0.5 truncate">{isRTL ? 'العب مع أصدقائك' : 'Play with friends'}</span>
            </div>
          </Link>

          {/* Join Room */}
          <Link href="/join-room" className="flex items-center justify-start gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3.5 rounded-[1.125rem] sm:rounded-2xl bg-white/[0.025] border border-white/10 hover:bg-white/[0.055] hover:border-game-accent/35 active:scale-[0.99] transition-all group backdrop-blur-md shadow-lg min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg sm:rounded-xl bg-game-accent/10 border border-game-accent/25 flex items-center justify-center group-hover:scale-105 group-hover:bg-game-accent/20 transition-all">
              <AppIcon icon={SignIn} size={16} className="text-game-accent sm:w-[18px] sm:h-[18px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-bold text-foreground tracking-wide leading-tight truncate">{isRTL ? 'انضمام' : 'Join Room'}</span>
              <span className="text-[10px] sm:text-xs text-muted mt-0.5 truncate">{isRTL ? 'أدخل كود الغرفة' : 'Enter PIN code'}</span>
            </div>
          </Link>

          {/* Live Stats Ticker (0 Convex DB Read, synced with active game accent) */}
          <div className="col-span-2 md:col-span-1 flex items-center justify-center md:justify-start min-h-[44px] sm:min-h-[54px] md:min-h-0 rounded-[1.125rem] sm:rounded-2xl bg-surface/90 border border-game-accent/25 relative overflow-hidden group shadow-inner transition-colors">
            {STATS_SLIDES.map((stat, idx) => (
              <div
                key={stat.id}
                aria-hidden={statIndex !== idx}
                className={cn(
                  "absolute inset-0 px-3 pe-8 sm:px-4 sm:pe-9 flex items-center justify-center md:justify-start gap-2.5 sm:gap-3 transition-all duration-300 ease-out",
                  statIndex === idx ? "opacity-100 translate-y-0 visible" : "opacity-0 translate-y-2 invisible pointer-events-none"
                )}
              >
                <div className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 shrink-0 rounded-lg sm:rounded-xl flex items-center justify-center bg-game-accent/10 border border-game-accent/25 text-game-accent transition-colors">
                  <AppIcon icon={stat.icon} size={15} weight="duotone" className="sm:w-[18px] sm:h-[18px]" />
                </div>
                <div className="flex flex-row md:flex-col items-baseline md:items-start gap-1.5 md:gap-0 min-w-0">
                  <span className="text-xs sm:text-sm font-black font-stats text-foreground leading-tight shrink-0">{stat.stat}</span>
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-game-accent transition-colors truncate">{isRTL ? stat.titleAr : stat.titleEn}</span>
                </div>
              </div>
            ))}
            <LivePulseDot />
          </div>
        </div>
      </div>
    </div>
  );
}
