'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { X, Shuffle, Check, UserCircle } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import { useGuestNickname } from '@/hooks/use-guest-nickname';
import { useGuestSession } from '@/hooks/use-guest-session';
import { randomEgyptianManagerName as randomName } from '@/lib/random-names';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/shared/toast';
import { sfx } from '@/lib/sfx';

interface ManagerNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** @deprecated Dynamic CSS variables (--game-accent) are used automatically via [data-game]. */
  accentColor?: string;
}

const MAX_HANDLE_LENGTH = 18;

export function ManagerNameModal({ isOpen, onClose }: ManagerNameModalProps) {
  const [currentNickname, setNickname] = useGuestNickname();
  const { ensureGuestId } = useGuestSession(false);
  const { lang } = useI18n();
  const { toast } = useToast();
  const isArabic = lang === 'ar';
  const inputId = useId();
  const titleId = useId();

  const [inputValue, setInputValue] = useState(currentNickname);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevCurrentNickname, setPrevCurrentNickname] = useState(currentNickname);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (isOpen !== prevIsOpen || currentNickname !== prevCurrentNickname) {
    setPrevIsOpen(isOpen);
    setPrevCurrentNickname(currentNickname);
    if (isOpen) {
      setInputValue(currentNickname);
    }
  }

  // Autofocus input when opened
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const trimmedValue = inputValue.trim();
  const avatarInitial = (trimmedValue || currentNickname || 'M').charAt(0).toUpperCase();
  const isAtLimit = inputValue.length >= MAX_HANDLE_LENGTH;

  const handleRandomize = () => {
    sfx.tap();
    setInputValue(randomName());
    inputRef.current?.focus();
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!trimmedValue) {
      toast(isArabic ? 'يرجى كتابة اسم المدرب' : 'Please enter a manager name', 'warning');
      inputRef.current?.focus();
      return;
    }

    setIsSaving(true);
    sfx.tap();

    try {
      setNickname(trimmedValue);
      try {
        await ensureGuestId(trimmedValue);
      } catch {
        // Fallback to local persistence
      }

      toast(isArabic ? 'تم تحديث اسم المدرب' : 'Manager name updated', 'success');
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[120] pointer-events-auto flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-xl animate-fade-in select-none"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="relative w-full max-w-[380px] overflow-hidden rounded-3xl border border-game-accent/35 bg-surface/95 p-5 sm:p-6 shadow-[0_24px_60px_-10px_var(--et-shade-85),0_0_32px_-6px_var(--game-glow),inset_0_1px_0_0_var(--et-hi-12)] backdrop-blur-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle top ambient accent glow */}
        <div
          className="pointer-events-none absolute -top-16 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-game-accent/20 blur-3xl"
          aria-hidden="true"
        />

        {/* Top Header */}
        <div className="relative flex items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-game-accent/35 bg-game-accent/15 text-game-accent shadow-[0_0_14px_-2px_var(--game-glow)] font-display text-lg font-black">
              {trimmedValue ? (
                <bdi dir="ltr">{avatarInitial}</bdi>
              ) : (
                <AppIcon icon={UserCircle} size={22} weight="duotone" />
              )}
            </div>
            <div className="min-w-0">
              <h3
                id={titleId}
                className="text-base sm:text-lg font-extrabold text-foreground uppercase font-display tracking-wide leading-tight truncate"
              >
                {isArabic ? 'اسم المدرب' : 'Manager Handle'}
              </h3>
              <p className="text-[11px] text-muted leading-tight truncate">
                {isArabic ? 'يظهر لمنافسيك في جميع الألعاب' : 'Shown to rivals across all games'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn-haptic flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/5 text-muted hover:border-game-accent/40 hover:text-foreground transition-colors cursor-pointer disabled:opacity-40"
            aria-label={isArabic ? 'إغلاق' : 'Close'}
          >
            <AppIcon icon={X} size={15} weight="bold" />
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSave} className="relative space-y-4 pt-4">
          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block text-[11px] font-bold text-muted uppercase font-stats tracking-wider"
            >
              {isArabic ? 'الاسم الظاهر في المباريات' : 'Display Handle in Matches'}
            </label>

            <div className="relative flex items-center rounded-2xl border border-white/12 bg-well/90 transition-all focus-within:border-game-accent/65 focus-within:ring-2 focus-within:ring-game-accent/25">
              <input
                id={inputId}
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                maxLength={MAX_HANDLE_LENGTH}
                placeholder={isArabic ? 'اكتب اسمك هنا…' : 'Enter handle…'}
                dir="auto"
                className="w-full bg-transparent px-3.5 py-3 text-sm font-bold text-foreground placeholder:text-muted/60 focus:outline-none"
              />

              {/* Randomize button */}
              <button
                type="button"
                onClick={handleRandomize}
                title={isArabic ? 'اسم عشوائي' : 'Randomize name'}
                aria-label={isArabic ? 'اسم عشوائي' : 'Randomize name'}
                className="btn-haptic me-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-muted hover:border-game-accent/40 hover:bg-game-accent/10 hover:text-game-accent transition-colors cursor-pointer"
              >
                <AppIcon icon={Shuffle} size={16} weight="bold" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] px-1 font-stats">
              <span className="text-muted">
                {isArabic ? `الحد الأقصى ${MAX_HANDLE_LENGTH} حرفاً` : `Max ${MAX_HANDLE_LENGTH} characters`}
              </span>
              <span className={isAtLimit ? 'text-warning font-bold' : 'text-muted'}>
                {inputValue.length}/{MAX_HANDLE_LENGTH}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={onClose}
              disabled={isSaving}
            >
              {isArabic ? 'إلغاء' : 'Cancel'}
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              loading={isSaving}
              disabled={!trimmedValue}
              leftIcon={!isSaving ? <AppIcon icon={Check} size={16} weight="bold" className="text-game-on-accent" /> : undefined}
              className="font-black text-game-on-accent"
            >
              {isSaving ? (isArabic ? 'جاري الحفظ…' : 'Saving…') : isArabic ? 'حفظ' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
