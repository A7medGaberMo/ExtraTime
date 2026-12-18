'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AppIcon } from '@/components/ui/app-icon';
import { type Icon } from '@phosphor-icons/react';

export interface RulesStripItem {
  icon: Icon;
  title: string;
  subtitle: string;
}

export interface RulesStripProps {
  items: [RulesStripItem, RulesStripItem, RulesStripItem];
  className?: string;
  moreLabel?: string;
  onMore?: () => void;
}

/**
 * Formats text containing signed numbers like "+2", "-2", "+1" by wrapping
 * them in a <bdi dir="ltr"> element so they do not flip visually in RTL.
 */
function formatSignedNumbers(text: string): React.ReactNode {
  const parts = text.split(/([+-]\d+)/g);
  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    if (/^[+-]\d+$/.test(part)) {
      return (
        <bdi key={index} dir="ltr" className="inline-block font-sans font-semibold">
          {part}
        </bdi>
      );
    }
    return part;
  });
}

export function RulesStrip({ items, className, moreLabel, onMore }: RulesStripProps) {
  return (
    <div
      data-hub-rules-strip
      className={cn(
        'hub-feature-strip relative grid w-full grid-cols-3 shrink-0',
        className,
      )}
      style={{
        height: 'calc(var(--hub-rules-height) + var(--hub-safe-bottom))',
        paddingTop: '12px',
        paddingBottom: 'var(--hub-safe-bottom)',
      }}
    >
      {moreLabel && onMore ? (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-auto">
          <button
            type="button"
            onClick={onMore}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] tracking-wider uppercase font-semibold text-white/75 bg-[#0d0f14] border border-white/15 rounded-full hover:text-white hover:border-white/30 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <span>{moreLabel}</span>
          </button>
        </div>
      ) : null}
      {items.map((item, idx) => (
        <div
          key={idx}
          className="flex min-w-0 w-full overflow-hidden flex-col items-center justify-start gap-1.5 px-1.5 text-center"
        >
          <span className="hub-feature-icon">
            <AppIcon
              icon={item.icon}
              size={14}
              weight="regular"
              className="shrink-0"
              style={{ color: 'var(--hub-accent)' }}
            />
          </span>
          <span className="hub-feature-copy flex w-full min-w-0 flex-col items-center gap-0.5">
            <span className="hub-feature-title w-full leading-tight font-semibold text-[#F5F5F7] truncate">
              {item.title}
            </span>
            <span className="hub-feature-subline hub-rules-subline-slot w-full leading-tight text-[#9AA0AE] truncate">
              {formatSignedNumbers(item.subtitle)}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
