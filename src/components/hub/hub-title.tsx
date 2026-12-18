'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

export interface HubTitleProps {
  title: string;
  subtitle: string;
  className?: string;
}

export function HubTitle({ title, subtitle, className }: HubTitleProps) {
  const { lang } = useI18n();

  return (
    <>
      {/* ── Main Game Title (Fluid Single Line, No Vertical Overlap) ── */}
      <div
        data-hub-title
        className={cn('flex w-full shrink-0 items-center justify-center text-center px-1', className)}
        style={{
          minHeight: 'var(--hub-title-height)',
          marginBottom: 'var(--hub-gap-title-subtitle)',
        }}
      >
        <h1 className="hub-title hub-title-sheen leading-[1.08] drop-shadow-lg whitespace-nowrap">
          {title}
        </h1>
      </div>

      {/* ── Subtitle (Fixed Height, Exactly 2 Lines Reserved) ── */}
      <div
        data-hub-subtitle
        className="hub-subtitle-slot flex w-full max-w-[360px] sm:max-w-[420px] shrink-0 items-center justify-center text-center mx-auto"
        style={{
          height: 'var(--hub-subtitle-height)',
          marginBottom: 'var(--hub-gap-subtitle-visual)',
        }}
      >
        <p
          className="hub-body leading-[1.4] font-light text-balance whitespace-pre-line text-[#C5CAD6] line-clamp-2"
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
        >
          {subtitle}
        </p>
      </div>
    </>
  );
}
