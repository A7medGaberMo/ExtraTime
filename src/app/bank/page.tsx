'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { useToast } from '@/components/shared/toast';
import { Users, Key, TrendUp, Vault, Timer } from '@phosphor-icons/react';
import {
  GameHubShell,
  HubEyebrow,
  HubTitle,
  HubVisual,
  QueuePill,
  PrimaryActionButton,
  SecondaryActionButton,
  RulesStrip,
  BankVaultVisual,
  HubSoloButton,
  BankSetupSheet,
  type BankSetupMode,
} from '@/components/hub';
import { useI18n } from '@/lib/i18n';
import { randomEgyptianManagerName as randomName } from '@/lib/random-names';
import { useGuestNickname } from '@/hooks/use-guest-nickname';
import { useGuestSession } from '@/hooks/use-guest-session';

export default function BankHubPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const isArabic = lang === 'ar';

  const { ensureGuestId } = useGuestSession();
  const [nickname, setNickname] = useGuestNickname();

  const createSolo = useMutation(api.bank.mutations.createSoloGame);
  const findPublicMatch = useMutation(api.bank.mutations.findOrCreatePublicMatch);
  const joinDuel = useMutation(api.bank.mutations.joinDuelPrivateRoom);

  const queueStats = useQuery(api.bank.queries.getPublicQueueSummary);

  const [loadingAction, setLoadingAction] = useState<'public' | 'solo' | 'sheet' | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<BankSetupMode>('rules');

  const waitingCount = queueStats?.waitingCount ?? 0;
  const queueReady = queueStats !== undefined;

  // Helper to ensure guest id silently or with custom nickname
  const getEnsuredIdentity = async (customName?: string) => {
    const activeName = (customName || nickname || '').trim() || randomName();
    const ensuredId = await ensureGuestId(activeName);
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('extratime_sessionToken') || undefined
        : undefined;
    return { guestId: ensuredId, token };
  };

  // Row 1 Action 1: Public Match
  const handleStartPublicMatch = async () => {
    if (loadingAction) return;
    setLoadingAction('public');
    try {
      const { guestId: ensuredId, token } = await getEnsuredIdentity();
      const res = await findPublicMatch({ guestId: ensuredId, sessionToken: token });
      router.push(`/bank/${res.gameId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Matchmaking failed';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
      setLoadingAction(null);
    }
  };

  // Row 1 Action 2: Solo Challenge
  const handleStartSolo = async () => {
    if (loadingAction) return;
    setLoadingAction('solo');
    try {
      const { guestId: ensuredId, token } = await getEnsuredIdentity();
      const res = await createSolo({ guestId: ensuredId, sessionToken: token });
      router.push(`/bank/${res.gameId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to start solo game';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
      setLoadingAction(null);
    }
  };

  // Open Sheet Helper
  const handleOpenSheet = (mode: BankSetupMode) => {
    setSheetMode(mode);
    setSheetOpen(true);
  };

  // Handle Sheet Confirm Actions (e.g. Join with PIN or Rules Got It)
  const handleSheetConfirm = async ({
    nickname: sheetNickname,
    joinCode,
  }: {
    nickname: string;
    joinCode?: string;
  }) => {
    if (loadingAction) return;
    setLoadingAction('sheet');

    try {
      if (sheetNickname) {
        setNickname(sheetNickname);
      }
      const { guestId: ensuredId, token } = await getEnsuredIdentity(sheetNickname);

      if (sheetMode === 'join') {
        if (!joinCode || joinCode.length !== 6) {
          throw new Error('Please enter a valid 6-character room code.');
        }
        const res = await joinDuel({
          guestId: ensuredId,
          sessionToken: token,
          code: joinCode,
        });
        setSheetOpen(false);
        router.push(`/bank/${res.gameId}`);
      } else if (sheetMode === 'solo') {
        const res = await createSolo({ guestId: ensuredId, sessionToken: token });
        setSheetOpen(false);
        router.push(`/bank/${res.gameId}`);
      } else if (sheetMode === 'quick') {
        const res = await findPublicMatch({ guestId: ensuredId, sessionToken: token });
        setSheetOpen(false);
        router.push(`/bank/${res.gameId}`);
      } else {
        setSheetOpen(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      toast({ title: isArabic ? 'خطأ' : 'Error', message: msg, type: 'error' });
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <GameHubShell
      gameId="bank"
      ariaTitle={`ExtraTime Bank - ${t('bankHub.badge')}`}
    >
      {/* ── Top Hero Cluster: Eyebrow + Confident Title + Subtitle ── */}
      <HubEyebrow text={t('bankHub.badge')} />
      <HubTitle
        title={t('bankHub.title')}
        subtitle={t('bankHub.description')}
      />

      {/* ── Centerpiece: Living Bank Vault Scope Centerpiece ── */}
      <HubVisual>
        <BankVaultVisual />
      </HubVisual>

      {/* ── Live Queue Pill: Exactly 8px gap below visual frame ── */}
      <QueuePill
        loading={!queueReady}
        waitingCount={waitingCount}
        loadingText={t('bankHub.liveLoading')}
        emptyText={t('bankHub.liveEmpty')}
        liveLabel={t('bankHub.liveLabel')}
        liveSuffix={t('bankHub.liveSuffix')}
      />

      {/* ── Row 1: Public Match (flex-1) + Solo Tile (fixed 76px) (Fixed 68px) ── */}
      <div
        data-hub-row-1
        className="flex w-full shrink-0 items-center gap-2.5 sm:gap-3"
        style={{
          height: 'var(--hub-row1-height)',
          marginBottom: 'var(--hub-gap-row1-row2)',
        }}
      >
        <PrimaryActionButton
          id="bank-public-match-btn"
          title={t('bankHub.publicMatch')}
          subtitle={t('bankHub.publicMatchSub')}
          loadingTitle={t('bankHub.findingMatch')}
          onClick={handleStartPublicMatch}
          loading={loadingAction === 'public'}
          disabled={loadingAction !== null}
          containerClassName="flex-1 min-w-0 h-full"
        />

        <HubSoloButton
          id="bank-solo-btn"
          title={t('bankHub.solo')}
          onClick={handleStartSolo}
          loading={loadingAction === 'solo'}
          disabled={loadingAction !== null}
        />
      </div>

      {/* ── Row 2: Secondary Cards (Fixed 72px) ── */}
      <div
        data-hub-row-2
        className="grid w-full shrink-0 grid-cols-2 gap-2.5 sm:gap-3"
        style={{
          height: 'var(--hub-row2-height)',
          marginBottom: 'var(--hub-gap-row2-rules)',
        }}
      >
        <SecondaryActionButton
          id="bank-private-room-link"
          label={t('bankHub.privateRoom')}
          icon={Users}
          href="/create-room?mode=bank"
          disabled={loadingAction !== null}
        />

        <SecondaryActionButton
          id="bank-join-code-btn"
          label={t('bankHub.joinWithCode')}
          icon={Key}
          onClick={() => handleOpenSheet('join')}
          disabled={loadingAction !== null}
        />
      </div>

      {/* ── Rules Strip: Pinned to bottom with safe-area padding ── */}
      <RulesStrip
        items={[
          {
            icon: TrendUp,
            title: t('bankHub.features.doubleOrNothing'),
            subtitle: t('bankHub.features.doubleOrNothingSub'),
          },
          {
            icon: Vault,
            title: t('bankHub.features.bankIt'),
            subtitle: t('bankHub.features.bankItSub'),
          },
          {
            icon: Timer,
            title: t('bankHub.features.risingPressure'),
            subtitle: t('bankHub.features.risingPressureSub'),
          },
        ]}
      />

      {/* ── Bank Setup & Rules Bottom Sheet ── */}
      <BankSetupSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        mode={sheetMode}
        onConfirm={handleSheetConfirm}
        loading={loadingAction === 'sheet'}
      />
    </GameHubShell>
  );
}
