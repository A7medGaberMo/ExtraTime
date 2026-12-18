'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { useGuestSession } from '@/hooks/use-guest-session';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/shared/toast';
import { AppIcon } from '@/components/ui/app-icon';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import {
  Crosshair,
  Ranking,
  Play,
  Trash,
  Clock,
  CircleNotch,
  Vault,
} from '@phosphor-icons/react';

export function ActiveMatchBanner() {
  const router = useRouter();
  const { guestId, sessionToken } = useGuestSession(false);
  const { t, lang } = useI18n();
  const { toast } = useToast();

  const [isLeaving, setIsLeaving] = useState(false);
  const [confirmAbandonOpen, setConfirmAbandonOpen] = useState(false);

  const activeMatch = useQuery(
    api.rooms.queries.getUserActiveMatch,
    guestId && sessionToken ? { guestId: guestId as Id<'guestUsers'>, sessionToken } : 'skip',
  );

  const abandonActiveMatch = useMutation(api.rooms.mutations.abandonUserActiveMatch);

  if (!guestId || !activeMatch) {
    return null;
  }

  const isSnipe = activeMatch.type === 'snipe';
  const isRank = activeMatch.type === 'rank';
  const isBank = activeMatch.type === 'bank';
  const isWaiting = activeMatch.status === 'waiting';

  const title = isSnipe
    ? t('home.activeMatch.snipeTitle')
    : isRank
      ? t('home.activeMatch.rankTitle')
      : t('bank.title');

  let subtitle = '';
  if (isWaiting) {
    subtitle = t('home.activeMatch.waitingRival');
  } else if (isBank && (activeMatch as Record<string, unknown>).currentRound) {
    const round = (activeMatch as Record<string, unknown>).currentRound;
    subtitle = t('home.activeMatch.roundProgress')
      .replace('{current}', String(round))
      .replace('{total}', '2');
  } else if (isRank && activeMatch.currentRound && activeMatch.roundCount) {
    subtitle = t('home.activeMatch.roundProgress')
      .replace('{current}', String(activeMatch.currentRound))
      .replace('{total}', String(activeMatch.roundCount));
  } else if (isSnipe && activeMatch.currentRound && activeMatch.totalRounds) {
    subtitle = t('home.activeMatch.roundProgress')
      .replace('{current}', String(activeMatch.currentRound))
      .replace('{total}', String(activeMatch.totalRounds));
  } else {
    subtitle = t('home.activeMatch.inProgress');
  }

  function handleResume() {
    if (!activeMatch) return;
    if (isSnipe) {
      router.push(`/auction/${activeMatch.id}`);
    } else if (isRank) {
      router.push(`/rank/${activeMatch.id}`);
    } else if (isBank) {
      router.push(`/bank/${activeMatch.id}`);
    }
  }

  async function executeAbandon() {
    if (!activeMatch || isLeaving) return;

    setIsLeaving(true);
    try {
      await abandonActiveMatch({
        guestId: guestId as Id<'guestUsers'>,
        sessionToken: sessionToken ?? undefined,
        matchType: activeMatch.type,
        matchId: activeMatch.id,
      });

      setConfirmAbandonOpen(false);
      toast(t('home.activeMatch.abandonSuccess'), 'success');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast(error.message || 'Could not leave match', 'error');
    } finally {
      setIsLeaving(false);
    }
  }

  return (
    <aside
      data-game={activeMatch.type}
      aria-label={t('home.activeMatch.badge')}
      className="animate-fade-in w-full rounded-[1.125rem] sm:rounded-2xl border border-game-accent/35 bg-gradient-to-r rtl:bg-gradient-to-l from-game-accent/12 via-surface-2/92 to-surface/95 px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_8px_24px_-6px_var(--et-shade-60),0_0_20px_-4px_var(--game-glow)] backdrop-blur-md transition-all select-none"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {/* Left side: Icon & Game Details */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-game-accent/40 bg-game-accent/15 text-game-accent shadow-[0_0_16px_-2px_var(--game-glow)]">
            <span aria-hidden="true" className="absolute -top-1 -end-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-game-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-game-accent" />
            </span>
            <AppIcon icon={isSnipe ? Crosshair : isRank ? Ranking : Vault} size={18} weight="duotone" className="sm:w-5 sm:h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="truncate rounded-full bg-game-accent/15 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase text-game-accent tracking-wider rtl:tracking-normal">
                {t('home.activeMatch.badge')}
              </span>
              <span className="flex items-center gap-1 font-stats text-[10px] sm:text-[11px] font-bold text-muted shrink-0" dir="ltr">
                <AppIcon icon={Clock} size={11} weight="duotone" />
                {activeMatch.code}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5 sm:gap-2 min-w-0 mt-0.5">
              <h2 className="text-xs sm:text-sm font-bold text-foreground uppercase font-display tracking-wide truncate min-w-0 sm:shrink-0">
                {title}
              </h2>
              <span aria-hidden="true" className="hidden sm:inline text-white/25 text-[10px] shrink-0">·</span>
              <p className="hidden sm:block text-xs text-muted font-medium truncate min-w-0">{subtitle}</p>
            </div>
          </div>
        </div>

        {/* Right side: Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setConfirmAbandonOpen(true)}
            disabled={isLeaving}
            aria-label={t('home.activeMatch.leave')}
            title={t('home.activeMatch.leave')}
            className="btn-haptic flex items-center justify-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 hover:bg-danger/20 h-9 w-9 sm:w-auto sm:px-3 text-[11px] sm:text-xs font-bold text-danger transition-all cursor-pointer shadow-sm disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            {isLeaving ? (
              <CircleNotch className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <AppIcon icon={Trash} size={14} weight="bold" />
            )}
            <span className="hidden sm:inline">{t('home.activeMatch.leave')}</span>
          </button>

          <button
            type="button"
            onClick={handleResume}
            disabled={isLeaving}
            className="btn-haptic group relative flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-game-accent-light via-game-accent to-game-accent-deep h-9 px-2.5 sm:px-4 text-[11px] sm:text-xs font-black text-game-on-accent shadow-[0_4px_16px_var(--game-glow),inset_0_1px_0_var(--et-hi-65)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer overflow-hidden border border-game-accent/60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-accent"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out" />
            <AppIcon icon={Play} size={13} weight="fill" className="shrink-0 text-game-on-accent transition-transform group-hover:scale-110" />
            <span className="tracking-tight">{t('home.activeMatch.resume')}</span>
          </button>
        </div>
      </div>
      <ConfirmModal
        isOpen={confirmAbandonOpen}
        onClose={() => setConfirmAbandonOpen(false)}
        onConfirm={executeAbandon}
        title={t('home.activeMatch.leave')}
        description={t('home.activeMatch.abandonConfirm')}
        confirmLabel={t('home.activeMatch.leave')}
        cancelLabel={lang === 'ar' ? 'إلغاء' : 'Cancel'}
        variant="danger"
        loading={isLeaving}
      />
    </aside>
  );
}
