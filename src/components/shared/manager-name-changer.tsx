'use client';

import React, { useId } from 'react';
import { Shuffle, UserCircle } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { randomEgyptianManagerName as randomName } from '@/lib/random-names';
import { useI18n } from '@/lib/i18n';
import { sfx } from '@/lib/sfx';
import { cn } from '@/lib/utils';

export const MAX_MANAGER_NAME_LENGTH = 18;

export interface ManagerNameChangerProps {
  value: string;
  onChange: (nextName: string) => void;
  variant?: 'card' | 'compact';
  label?: string;
  placeholder?: string;
  randomizeLabel?: string;
  className?: string;
}

export function ManagerNameChanger({
  value,
  onChange,
  variant = 'card',
  label,
  placeholder,
  randomizeLabel,
  className,
}: ManagerNameChangerProps) {
  const { lang } = useI18n();
  const isArabic = lang === 'ar';
  const inputId = useId();

  const trimmed = value.trim();
  const initialLetter = (trimmed || 'M').charAt(0).toUpperCase();
  const resolvedLabel = label ?? (isArabic ? 'اسم المدرب' : 'Manager Name');
  const resolvedPlaceholder = placeholder ?? (isArabic ? 'اكتب اسمك هنا…' : 'Enter handle…');
  const resolvedRandomize = randomizeLabel ?? (isArabic ? 'عشوائي' : 'Random');

  const handleRandomize = () => {
    sfx.tap();
    onChange(randomName().slice(0, MAX_MANAGER_NAME_LENGTH));
  };

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'relative z-20 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/10 bg-surface/80 px-3 py-1 text-xs text-muted shadow-sm backdrop-blur-md transition-colors hover:border-game-accent/35',
          className,
        )}
      >
        <AppIcon icon={UserCircle} size={15} weight="duotone" className="text-game-accent shrink-0" />
        <span className="shrink-0">{isArabic ? 'المدرب:' : 'Manager:'}</span>
        <bdi dir="ltr" className="max-w-[140px] truncate font-bold text-foreground font-stats">
          {trimmed || 'Guest'}
        </bdi>
        <button
          type="button"
          onClick={handleRandomize}
          title={isArabic ? 'تغيير الاسم عشوائياً' : 'Randomize name'}
          aria-label={isArabic ? 'تغيير الاسم عشوائياً' : 'Randomize name'}
          className="btn-haptic inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-game-accent/15 hover:text-game-accent transition-colors cursor-pointer"
        >
          <AppIcon icon={Shuffle} size={14} weight="bold" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2.5 rounded-2xl border border-white/12 bg-well/85 p-2.5 sm:p-3 shadow-inner transition-all focus-within:border-game-accent/60 focus-within:ring-2 focus-within:ring-game-accent/20',
        className,
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-game-accent/40 bg-game-accent/15 text-game-accent font-display text-lg font-black shadow-[0_0_14px_-2px_var(--game-glow)]">
          {trimmed ? (
            <bdi dir="ltr">{initialLetter}</bdi>
          ) : (
            <AppIcon icon={UserCircle} size={20} weight="duotone" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block text-[10px] font-bold tracking-wider uppercase text-muted font-stats"
          >
            {resolvedLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, MAX_MANAGER_NAME_LENGTH))}
            placeholder={resolvedPlaceholder}
            maxLength={MAX_MANAGER_NAME_LENGTH}
            dir="auto"
            className="w-full bg-transparent p-0 text-sm font-bold text-foreground placeholder:text-muted/60 focus:outline-none"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleRandomize}
        className="btn-haptic flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 text-xs font-bold text-foreground hover:border-game-accent/50 hover:bg-game-accent/10 hover:text-game-accent transition-all cursor-pointer shadow-sm"
        title={isArabic ? 'اسم عشوائي' : 'Randomize name'}
        aria-label={isArabic ? 'اسم عشوائي' : 'Randomize name'}
      >
        <AppIcon icon={Shuffle} size={14} weight="bold" className="text-game-accent" />
        <span className="text-[11.5px]">{resolvedRandomize}</span>
      </button>
    </div>
  );
}
