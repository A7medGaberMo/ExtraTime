'use client';

import { useRef, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface BidSliderProps {
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  showBubble?: boolean;
  className?: string;
}

/**
 * Touch-friendly, RTL-aware horizontal slider for sealed bid amounts.
 */
export function BidSlider({
  value,
  min,
  max,
  onChange,
  showBubble = true,
  className,
}: BidSliderProps) {
  const { isRTL } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const range = max - min;
  const pct = range > 0 ? Math.max(0, Math.min(100, ((value - min) / range) * 100)) : 0;

  const resolveValue = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track || range <= 0) return;
      const rect = track.getBoundingClientRect();
      const rawRatio = (clientX - rect.left) / rect.width;
      const ratio = Math.max(0, Math.min(1, isRTL ? 1 - rawRatio : rawRatio));
      const raw = min + Math.round(ratio * range);
      onChange(Math.max(min, Math.min(max, raw)));
    },
    [min, max, range, onChange, isRTL],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      setIsDragging(true);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      resolveValue(e.clientX);
    },
    [resolveValue],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      resolveValue(e.clientX);
    },
    [isDragging, resolveValue],
  );

  const onPointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const thumbAnchorStyle = isRTL
    ? { right: `${pct}%`, transform: 'translateX(50%)' }
    : { left: `${pct}%`, transform: 'translateX(-50%)' };

  return (
    <div
      className={cn(
        'relative touch-none select-none',
        showBubble ? 'pt-7 pb-5' : 'pt-1 pb-5',
        className,
      )}
    >
      {/* Optional floating value bubble */}
      {showBubble && (
        <div
          className="pointer-events-none absolute top-0 transition-all duration-100"
          style={thumbAnchorStyle}
        >
          <span
            className={cn(
              'font-stats inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold tabular-nums transition-all backdrop-blur-xl',
              isDragging
                ? 'bg-game-accent text-[#07090F] shadow-[0_0_20px_var(--hub-accent-glow)] scale-110'
                : 'border border-white/15 bg-[#0F1522]/95 text-game-accent shadow-[0_6px_16px_rgba(0,0,0,0.5)]',
            )}
          >
            ${value}M
          </span>
        </div>
      )}

      {/* Track */}
      <div
        ref={trackRef}
        role="slider"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label="Bid Amount Slider"
        tabIndex={0}
        onKeyDown={(e) => {
          const inc = isRTL ? 'ArrowLeft' : 'ArrowRight';
          const dec = isRTL ? 'ArrowRight' : 'ArrowLeft';
          if (e.key === inc || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(max, value + 1));
          } else if (e.key === dec || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(min, value - 1));
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="focus-visible:ring-game-accent relative flex h-9 cursor-grab items-center rounded-2xl focus-visible:ring-2 focus-visible:outline-none active:cursor-grabbing"
      >
        {/* Sunken Glass Rail */}
        <div className="absolute inset-x-0 h-2 rounded-full bg-[#07090F]/90 border border-white/10 shadow-inner" />

        {/* Filled Rail (RTL-aware via inset-inline-start) */}
        <div
          className={cn(
            'absolute start-0 h-2 rounded-full shadow-[0_0_12px_var(--hub-accent-glow)] transition-all',
            isRTL
              ? 'bg-gradient-to-l from-game-accent/80 to-game-accent'
              : 'bg-gradient-to-r from-game-accent/80 to-game-accent',
          )}
          style={{ width: `${pct}%` }}
        />

        {/* Specular Thumb */}
        <div
          className={cn(
            'absolute h-6 w-6 rounded-full border-2 border-game-accent bg-[#0F1522] transition-transform duration-150 flex items-center justify-center',
            isDragging
              ? 'scale-115 shadow-[0_0_24px_var(--hub-accent-glow),inset_0_1px_0_rgba(255,255,255,0.35)]'
              : 'shadow-[0_4px_14px_rgba(0,0,0,0.7),0_0_12px_var(--hub-accent-glow),inset_0_1px_0_rgba(255,255,255,0.2)]',
          )}
          style={thumbAnchorStyle}
        >
          <div className="bg-game-accent h-2 w-2 rounded-full" />
        </div>

        {/* Min / Max Bounds */}
        <div className="text-[#9AA0AE] font-stats absolute -bottom-4 start-0 text-[10px] font-bold tabular-nums">
          <bdi dir="ltr">${min}M</bdi>
        </div>
        <div className="text-[#9AA0AE] font-stats absolute -bottom-4 end-0 text-[10px] font-bold tabular-nums">
          <bdi dir="ltr">${max}M</bdi>
        </div>
      </div>
    </div>
  );
}
