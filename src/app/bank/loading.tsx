'use client';

import React from 'react';
import { Vault, CircleNotch } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { useI18n } from '@/lib/i18n';

export default function BankRouteLoading() {
  const { lang } = useI18n();
  const isArabic = lang === 'ar';

  return (
    <div
      data-game="bank"
      className="min-h-[100dvh] relative flex flex-col items-center justify-center p-4 overflow-hidden animate-fade-in"
      style={{ background: 'var(--page-bg)' }}
    >
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-game-accent/[0.08] blur-[120px]" />

      <div className="relative z-10 w-full max-w-md apple-glass-elevated rounded-3xl p-6 sm:p-7 flex flex-col items-center justify-center gap-4 text-center border border-white/12 shadow-[var(--et-shadow-elev-3)] backdrop-blur-3xl overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-game-accent/50 to-transparent" />

        <div className="relative flex items-center justify-center">
          <span className="absolute h-16 w-16 rounded-2xl border border-game-accent/25 animate-ping opacity-25" />
          <div className="relative w-14 h-14 rounded-2xl bg-game-accent/12 border border-game-accent/30 flex items-center justify-center text-game-accent shadow-[0_0_20px_var(--game-glow)]">
            <AppIcon icon={Vault} size={28} weight="duotone" className="animate-pulse" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-stats font-black uppercase tracking-[0.2em] text-game-accent">
            {isArabic ? 'بنك' : 'BANK'}
          </span>
          <div className="flex items-center gap-2 text-xs text-muted">
            <AppIcon icon={CircleNotch} size={14} weight="bold" className="text-game-accent animate-spin" />
            <span className={isArabic ? 'font-cairo' : 'font-ui'}>
              {isArabic ? 'جاري التحميل...' : 'Loading vault...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
