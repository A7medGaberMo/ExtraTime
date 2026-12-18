'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AppIcon } from '@/components/ui/app-icon';
import { ArrowRight, CircleNotch } from '@phosphor-icons/react';

export interface PrimaryActionButtonProps {
  id?: string;
  title: string;
  subtitle: string;
  loadingTitle?: string;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function PrimaryActionButton({
  id = 'hub-public-match-btn',
  title,
  subtitle,
  loadingTitle,
  onClick,
  loading = false,
  disabled = false,
  className,
  containerClassName,
}: PrimaryActionButtonProps) {
  return (
    <div className={cn('h-full w-full', containerClassName)}>
      <button
        type="button"
        id={id}
        onClick={onClick}
        disabled={disabled || loading}
        aria-busy={loading}
        className={cn(
          'hub-cta-btn group relative flex h-full w-full items-center justify-between overflow-hidden rounded-2xl border px-4 sm:px-6 text-start focus-visible:outline-2 focus-visible:outline-offset-2 transition-opacity',
          loading
            ? 'disabled:cursor-wait disabled:opacity-85'
            : 'disabled:cursor-not-allowed disabled:opacity-45 disabled:saturate-50',
          className,
        )}
        style={{
          borderColor: 'color-mix(in srgb, var(--hub-accent-light) 60%, transparent)',
          outlineColor: 'var(--hub-accent)',
        }}
      >
        {/* Shine Sweep Overlay */}
        <span
          className="hub-cta-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent motion-reduce:hidden"
          aria-hidden="true"
        />

        {/* Indeterminate progress bar while matchmaking */}
        {loading && <span className="hub-cta-progress" aria-hidden="true" />}

        <div className="relative z-10 flex w-full items-center justify-between text-game-on-accent">
          {loading ? (
            <div className="flex w-full items-center justify-center gap-2" role="status">
              <AppIcon
                icon={CircleNotch}
                size={20}
                weight="bold"
                className="animate-spin text-game-on-accent"
              />
              <span className="hub-cta-text leading-tight">
                {loadingTitle || title}
              </span>
            </div>
          ) : (
            <>
              <span className="flex min-w-0 flex-col items-start gap-0.5 pe-2">
                <span className="hub-cta-text leading-tight">
                  {title}
                </span>
                <span className="hub-cta-sub leading-tight font-semibold text-game-on-accent/75">
                  {subtitle}
                </span>
              </span>
              <span className="hub-cta-arrow flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#05070B]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <AppIcon
                  icon={ArrowRight}
                  size={18}
                  weight="bold"
                  style={{ color: 'var(--hub-accent-light)' }}
                />
              </span>
            </>
          )}
        </div>
      </button>
    </div>
  );
}
