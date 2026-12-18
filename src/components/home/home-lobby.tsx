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
    <span className="absolute end-3 top-1/2 -translate-y-1/2 flex gap-1 pointer-events-none">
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
      className="relative flex flex-col h-full min-h-0 w-full bg-canvas overflow-y-auto overflow-x-hidden selection:bg-game-accent/20 selection:text-foreground"
    >
      {/* 1. Stadium Lights FX (Top corners glow) */}
      <div className="absolute top-0 left-0 w-[50vw] h-[50vw] bg-white/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen transform -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-white/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen transform translate-x-1/2 -translate-y-1/2" />

      {/* 2. Abstract Pitch Lines Overlay */}
      <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(var(--et-white) 1px, transparent 1px), linear-gradient(90deg, var(--et-white) 1px, transparent 1px)', backgroundSize: '120px 120px', transform: 'perspective(1000px) rotateX(70deg) scale(2)', transformOrigin: 'top center' }} />

      {/* 3. Ambient Mode Glow — follows the selected game via the data-game scope */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div key={activeMode} className="w-[150vw] h-[150vw] md:w-[80vw] md:h-[80vw] rounded-full blur-[140px] opacity-40 bg-gradient-to-tr from-game-grad-from to-game-grad-to transition-all duration-1000" />
      </div>

      {/* Screen-reader accessible heading */}
      <h1 className="sr-only">ExtraTime - {t('home.heroBadge')}</h1>

      {/* Main Accordion Container (The Cards) */}
      <div className="flex-1 min-h-[300px] sm:min-h-[320px] w-full max-w-7xl mx-auto px-4 sm:px-8 pt-16 sm:pt-18 pb-2.5 sm:pb-3.5 flex flex-col lg:flex-row gap-2.5 sm:gap-4 relative z-10">
        {HOME_GAMES.map((modeDef) => {
          const isActive = activeMode === modeDef.id;
          const qc = queueCounts[modeDef.id] || 0;
          const ModeIcon = modeDef.icon;

          return (
            <div
              key={modeDef.id}
              data-game={modeDef.id}
              onClick={() => !isActive && setActiveMode(modeDef.id)}
              className={cn(
                "group relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border transition-all duration-700 ease-[cubic-bezier(0.2,1,0.2,1)] cursor-pointer flex flex-col lg:flex-row",
                isActive
                  ? cn("flex-1 lg:flex-[5] bg-surface shadow-2xl", "border-game-accent/50")
                  : "flex-none h-13 lg:h-auto lg:flex-1 bg-white/[0.02] border-white/10 hover:bg-white/[0.05] hover:border-game-accent/35"
              )}
            >
              {/* Background Glow — game gradient from this card's own data-game scope */}
              <div className={cn(
                "absolute inset-0 bg-gradient-to-br from-game-grad-from to-game-grad-to opacity-0 transition-opacity duration-700",
                isActive ? "opacity-20" : "group-hover:opacity-15"
              )} />

              {/* Inactive State Content (True vertical writing-mode on desktop so icon & label never collide) */}
              <div className={cn(
                "absolute inset-0 flex flex-row lg:flex-col items-center justify-center gap-3 lg:gap-4 p-3 sm:p-4 transition-all duration-500",
                isActive ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100 delay-100"
              )}>
                <AppIcon icon={ModeIcon} size={22} className="shrink-0 text-muted group-hover:text-game-accent transition-colors lg:w-7 lg:h-7" />
                <span className="text-xs sm:text-sm font-black tracking-[0.2em] uppercase text-muted group-hover:text-foreground lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap transition-colors">
                  {t(modeDef.titleKey)}
                </span>
              </div>

              {/* Active State Content */}
              <div className={cn(
                "relative flex flex-col justify-between gap-3 h-full w-full p-4 sm:p-6 lg:p-8 xl:p-10 transition-all duration-700",
                isActive ? "opacity-100 translate-y-0 lg:translate-x-0 delay-150" : "opacity-0 translate-y-8 lg:translate-y-0 lg:translate-x-8 pointer-events-none absolute"
              )}>
                {/* Top Section */}
                <div className="flex justify-between items-start relative z-10 min-h-0">
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3.5">
                      <div className="flex items-center justify-center w-8 h-8 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-game-accent/12 backdrop-blur-md border border-game-accent/30 shadow-lg text-game-accent shrink-0">
                        <AppIcon icon={ModeIcon} size={20} weight="duotone" className="sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2 bg-black/50 backdrop-blur-md border border-white/10 rounded-full px-2.5 py-1 sm:px-3.5 sm:py-1.5">
                        <span className="flex h-1.5 w-1.5 rounded-full bg-game-accent animate-pulse" />
                        <span className="text-[10px] sm:text-xs font-bold tracking-[0.1em] sm:tracking-[0.16em] uppercase text-foreground font-stats">
                          {qc} {isRTL ? 'في الانتظار' : 'Waiting'}
                        </span>
                      </div>
                    </div>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[5rem] font-display font-black text-foreground tracking-tight leading-none mb-1.5 sm:mb-2.5 drop-shadow-md">
                      {t(modeDef.titleKey)}
                    </h2>
                    <p className="max-w-[280px] sm:max-w-sm lg:max-w-md text-xs sm:text-sm lg:text-base font-medium text-muted leading-snug sm:leading-relaxed drop-shadow-sm line-clamp-2">
                      {t(modeDef.taglineKey)}
                    </p>
                  </div>

                  {/* Hub Link Arrow Button */}
                  <div className="flex items-center gap-2 z-20">
                    <Link
                      href={modeDef.href}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={isRTL ? `الانتقال إلى صالة ${t(modeDef.titleKey)}` : `Go to ${t(modeDef.titleKey)} Hub`}
                      className="btn-haptic flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 hover:border-game-accent/60 text-white/80 hover:text-foreground transition-all backdrop-blur-md group/hub text-[11px] sm:text-xs font-semibold shadow-sm"
                    >
                      <span className="inline font-stats uppercase tracking-wider text-[11px]">
                        {isRTL ? 'صالة اللعبة' : 'Hub'}
                      </span>
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 group-hover/hub:bg-game-accent group-hover/hub:text-canvas transition-colors">
                        <AppIcon icon={ArrowRight} size={13} weight="bold" className="transition-transform group-hover/hub:translate-x-0.5 rtl:group-hover/hub:-translate-x-0.5" />
                      </div>
                    </Link>
                  </div>

                  {/* Giant faded watermark icon */}
                  <div className={cn("hidden lg:block absolute -end-4 -top-8 opacity-10 pointer-events-none transform -rotate-12 transition-transform duration-[2s] text-game-accent", isActive ? "scale-100" : "scale-50")}>
                    <AppIcon icon={ModeIcon} size={380} weight="fill" />
                  </div>
                </div>

                {/* Bottom Section: Actions (1v1 Duel & Solo Mode) */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mt-auto z-10 w-full sm:w-auto self-start shrink-0">
                  {modeDef.id === 'snipe' ? (
                    <button
                      onClick={() => onPlayMode(modeDef.id, 'public')}
                      disabled={loading}
                      className="group flex items-center justify-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-8 sm:py-3.5 font-black tracking-wide transition-all hover:scale-[1.02] active:scale-95 shadow-xl border disabled:opacity-50 w-full sm:w-auto bg-gradient-to-b from-game-accent-light to-game-accent-deep text-game-on-accent border-game-accent/50 hover:brightness-110 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm lg:text-base uppercase tracking-wider">{isRTL ? 'مباراة عامة' : 'Public Match'}</span>
                      <AppIcon icon={ArrowRight} size={16} weight="bold" className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 sm:w-[18px]" />
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onPlayMode(modeDef.id, 'public')}
                        disabled={loading}
                        className="group flex items-center justify-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-8 sm:py-3.5 font-black tracking-wide transition-all hover:scale-[1.02] active:scale-95 shadow-xl border disabled:opacity-50 w-full sm:w-auto bg-gradient-to-b from-game-accent-light to-game-accent-deep text-game-on-accent border-game-accent/50 hover:brightness-110 cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm lg:text-base uppercase tracking-wider">{isRTL ? 'مباراة عامة 1ضد1' : '1v1 Public'}</span>
                        <AppIcon icon={ArrowRight} size={16} weight="bold" className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 sm:w-[18px]" />
                      </button>
                      <button
                        onClick={() => onPlayMode(modeDef.id, 'solo')}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-7 sm:py-3.5 text-foreground font-bold tracking-wide transition-all bg-black/40 backdrop-blur-xl border border-white/20 hover:bg-white/10 hover:border-game-accent/40 shadow-lg w-full sm:w-auto uppercase text-xs sm:text-sm lg:text-base cursor-pointer"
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

      <div className="flex-none px-4 sm:px-8 pb-3 sm:pb-4 z-10 max-w-7xl mx-auto w-full flex flex-col gap-2 sm:gap-2.5">
        <ErrorBoundary fallback={null}>
          <ActiveMatchBanner />
        </ErrorBoundary>

        {/* Bottom Action Grid: Create, Join, and Live Stats */}
        <div className="grid grid-cols-2 auto-rows-fr gap-2 sm:gap-2.5 w-full">
          {/* Create Room */}
          <Link href={GAMES[activeMode].createHref} className="flex items-center justify-start gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.05] hover:border-game-accent/30 transition-all group backdrop-blur-md shadow-lg min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-game-accent/10 border border-game-accent/20 flex items-center justify-center group-hover:scale-105 group-hover:bg-game-accent/20 transition-all">
              <AppIcon icon={Plus} size={16} className="text-game-accent sm:w-5 sm:h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-bold text-foreground tracking-wide leading-tight truncate">{isRTL ? 'غرفة خاصة' : 'Create Private'}</span>
              <span className="text-[10px] sm:text-xs text-muted mt-0.5 truncate">{isRTL ? 'العب مع أصدقائك' : 'Play with friends'}</span>
            </div>
          </Link>

          {/* Join Room */}
          <Link href="/join-room" className="flex items-center justify-start gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.05] hover:border-game-accent/30 transition-all group backdrop-blur-md shadow-lg min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-game-accent/10 border border-game-accent/20 flex items-center justify-center group-hover:scale-105 group-hover:bg-game-accent/20 transition-all">
              <AppIcon icon={SignIn} size={16} className="text-game-accent sm:w-5 sm:h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-bold text-foreground tracking-wide leading-tight truncate">{isRTL ? 'انضمام' : 'Join Room'}</span>
              <span className="text-[10px] sm:text-xs text-muted mt-0.5 truncate">{isRTL ? 'أدخل كود الغرفة' : 'Enter PIN code'}</span>
            </div>
          </Link>

          {/* Live Stats Ticker (0 Convex DB Read, synced with active game accent) */}
          <div className="col-span-2 flex items-center justify-center sm:justify-start gap-3 p-2.5 sm:p-3.5 min-h-[50px] sm:min-h-[60px] rounded-2xl bg-surface/90 border border-game-accent/20 relative overflow-hidden group shadow-inner transition-colors">
            {STATS_SLIDES.map((stat, idx) => (
              <div key={stat.id} className={cn("absolute inset-0 p-2.5 sm:p-3.5 flex items-center justify-center sm:justify-start gap-2.5 sm:gap-3 transition-all duration-300 ease-out", statIndex === idx ? "opacity-100 translate-y-0 visible" : "opacity-0 translate-y-2 invisible pointer-events-none")}>
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl flex items-center justify-center bg-game-accent/10 border border-game-accent/20 text-game-accent transition-colors">
                  <AppIcon icon={stat.icon} size={16} weight="duotone" className="sm:w-5 sm:h-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs sm:text-sm font-black font-stats text-foreground leading-tight">{stat.stat}</span>
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-game-accent transition-colors truncate">{isRTL ? stat.titleAr : stat.titleEn}</span>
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
