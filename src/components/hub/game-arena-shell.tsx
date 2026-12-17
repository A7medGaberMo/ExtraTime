'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { type GameId } from '@/config/games';

export interface GameArenaShellProps {
  gameId?: GameId;
  children: React.ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl';
  glowTone?: 'accent' | 'danger' | 'neutral';
  className?: string;
}

const MAX_WIDTH_MAP = {
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
  '2xl': 'max-w-6xl',
};

/**
 * Full-viewport arena wrapper for post-hub gameplay and result screens.
 * Mirrors GameHubShell's dark canvas, tactical grid, vignette, core glow,
 * and device safe-area padding while allowing wider gameplay layouts.
 */
export function GameArenaShell({
  gameId = 'snipe',
  children,
  maxWidth = 'xl',
  glowTone = 'accent',
  className,
}: GameArenaShellProps) {
  const glowColor =
    glowTone === 'danger'
      ? 'rgba(244, 63, 94, 0.22)'
      : glowTone === 'neutral'
        ? 'rgba(255, 255, 255, 0.08)'
        : 'color-mix(in srgb, var(--hub-accent) 20%, transparent)';

  const glowFade =
    glowTone === 'danger'
      ? 'rgba(244, 63, 94, 0.06)'
      : glowTone === 'neutral'
        ? 'rgba(255, 255, 255, 0.02)'
        : 'color-mix(in srgb, var(--hub-accent) 6%, transparent)';

  return (
    <div
      data-game={gameId}
      className={cn(
        'hub-page relative flex h-[100dvh] max-h-[100dvh] w-full flex-col items-center overflow-hidden bg-[#07090F] select-none',
        className,
      )}
    >
      {/* Subtle Tactical Grid */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.35) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
        aria-hidden="true"
      />

      {/* Atmospheric Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(7,9,15,0.78)_100%)]"
        aria-hidden="true"
      />

      {/* Atmospheric Core Glow */}
      <div
        className="hub-core-glow pointer-events-none absolute top-1/2 left-1/2 z-0 h-[360px] w-[360px] -translate-x-1/2 -translate-y-[52%] rounded-full blur-3xl sm:h-[520px] sm:w-[520px]"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, ${glowFade} 45%, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Main Arena Content Container with Safe-Area Padding */}
      <div
        className={cn(
          'relative z-10 mx-auto flex h-full min-h-0 w-full flex-col justify-between px-2.5 sm:px-4 lg:px-6',
          MAX_WIDTH_MAP[maxWidth],
        )}
        style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 10px)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
