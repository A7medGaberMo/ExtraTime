'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Lightning } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';

interface AuctionTimerProps {
  timeLeft: number;
  maxTime?: number;
  isActive?: boolean;
  size?: number;
  showBoost?: boolean;
  roundKey?: number | string;
}

/**
 * Circular countdown ring for live Snipe rounds.
 * Scales typography proportionally to `size` and localizes labels.
 */
export function AuctionTimer({
  timeLeft,
  maxTime = 30,
  isActive = true,
  size = 42,
  showBoost = false,
  roundKey,
}: AuctionTimerProps) {
  const { t } = useI18n();
  const prevTimeRef = useRef(timeLeft);
  const prevRoundRef = useRef(roundKey);
  const [boostActive, setBoostActive] = useState(false);

  useEffect(() => {
    if (roundKey !== prevRoundRef.current) {
      prevRoundRef.current = roundKey;
      prevTimeRef.current = timeLeft;
      setBoostActive(false);
      return;
    }

    const prev = prevTimeRef.current;
    prevTimeRef.current = timeLeft;

    if (timeLeft > prev + 2 && prev > 0) {
      setBoostActive(true);
    }
  }, [timeLeft, roundKey]);

  useEffect(() => {
    if (!boostActive) return;
    const timer = setTimeout(() => setBoostActive(false), 2200);
    return () => clearTimeout(timer);
  }, [boostActive]);

  const strokeWidth = size >= 44 ? 3.5 : 3;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const effectiveMax = Math.max(maxTime, timeLeft);
  const progress = isActive ? Math.min(1, Math.max(0, timeLeft / effectiveMax)) : 1;
  const offset = circumference * (1 - progress);
  const isUrgent = timeLeft <= 8 && isActive;
  const isCritical = timeLeft <= 4 && isActive;

  return (
    <div
      className="group relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
      aria-label={`${timeLeft} ${t('auction.timerSec')}`}
    >
      {/* Ambient glow */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 rounded-full opacity-25 blur-md transition-opacity duration-300',
          isCritical
            ? 'bg-danger opacity-65'
            : isUrgent
              ? 'bg-warning opacity-45'
              : boostActive
                ? 'bg-game-accent-light opacity-75'
                : 'bg-game-accent',
        )}
        aria-hidden="true"
      />

      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-[#07090F]/90 stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="fill-transparent transition-all duration-500 ease-out"
          stroke={
            isCritical
              ? 'var(--et-danger)'
              : isUrgent
                ? 'var(--et-warning)'
                : boostActive
                  ? 'var(--accent-light)'
                  : 'var(--game-accent)'
          }
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'font-stats leading-none font-black tabular-nums transition-transform duration-300',
            size >= 44 ? 'text-sm' : 'text-xs',
            isCritical && 'scale-110 text-danger animate-pulse motion-reduce:animate-none',
            isUrgent && !isCritical && 'text-warning',
            boostActive && 'scale-110 text-game-accent-light',
            !isUrgent && !boostActive && 'text-game-accent',
            !isActive && 'text-[#9AA0AE]',
          )}
        >
          {timeLeft}
        </span>
      </div>

      {/* Perk +10s boost floating banner */}
      {(boostActive || showBoost) && (
        <div className="absolute -bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-game-accent-light/60 bg-game-accent px-2 py-0.5 text-[9px] font-black tracking-wider whitespace-nowrap text-[#07090F] uppercase shadow-lg">
          <AppIcon icon={Lightning} size={10} weight="fill" className="text-[#07090F]" />
          <span>{t('auction.timerBoost')}</span>
        </div>
      )}

      {isCritical && (
        <div
          className="pointer-events-none absolute inset-0 animate-ping rounded-full border border-danger/45 motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
