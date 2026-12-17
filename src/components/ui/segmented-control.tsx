'use client';

import React, { useRef } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

/**
 * Unified accessible tablist segmented control matching the hub's glass language.
 * Supports keyboard Left/Right arrow navigation (RTL-aware) and active accent state.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'View selector',
  size = 'md',
  fullWidth = false,
  className,
}: SegmentedControlProps<T>) {
  const { isRTL } = useI18n();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const nextKey = isRTL ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRTL ? 'ArrowRight' : 'ArrowLeft';

    let nextIndex: number | null = null;
    if (e.key === nextKey) {
      nextIndex = (idx + 1) % options.length;
    } else if (e.key === prevKey) {
      nextIndex = (idx - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = options[nextIndex];
      if (target) {
        onChange(target.value);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 rounded-2xl border border-white/10 bg-[#0B0F19]/85 p-1 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'btn-haptic relative flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-game-accent',
              fullWidth && 'flex-1',
              size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs',
              active
                ? 'bg-game-accent text-[#07090F] shadow-[0_2px_12px_var(--hub-accent-glow)] font-extrabold'
                : 'text-[#9AA0AE] hover:text-white hover:bg-white/[0.04]',
            )}
          >
            {opt.icon && <span className="shrink-0">{opt.icon}</span>}
            <span className="truncate">{opt.label}</span>
            {opt.badge && <span className="shrink-0">{opt.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
