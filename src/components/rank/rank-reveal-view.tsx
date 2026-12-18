'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight, Trophy, Check, Star } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';
import { RankEntityAvatar, RankMedia } from './rank-entity-avatar';
import { parseEntityName } from '@/lib/rank-formatters';
import { useI18n } from '@/lib/i18n';
import { sfx } from '@/lib/sfx';
import { Confetti } from '@/components/shared/confetti';

export interface RevealAnswerItem {
  answerKey: string;
  name: string;
  subText?: string;
  media: RankMedia;
  stat?: string;
  value?: number;
  valueLabel?: string;
  correctRank: number;
}

export interface CardDeltaResult {
  answerKey: string;
  submittedRank: number;
  actualRank: number;
  delta: number;
  points: number;
}

interface RankRevealViewProps {
  questionTitle: string;
  questionSubtitle?: string;
  answers: RevealAnswerItem[];
  userDeltas: CardDeltaResult[];
  userRoundScore: number;
  opponentRoundScore?: number;
  opponentName?: string;
  isDuel?: boolean;
  isLastRound: boolean;
  onAdvance: () => void;
  isAdvancing: boolean;
}

function getPointsBadge(points: number, delta: number) {
  if (points === 2 || delta === 0) {
    return (
      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-success/15 border border-success/40 text-success text-xs font-semibold font-stats shadow-sm shrink-0">
        <AppIcon icon={Check} size={12} weight="bold" />
        <span>+2 pts</span>
      </div>
    );
  }
  if (points === 1 || delta === 1) {
    return (
      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-game-accent/15 border border-game-accent/30 text-game-accent text-xs font-semibold font-stats shrink-0">
        <span>+1 pt</span>
      </div>
    );
  }
  if (points === 0 || delta === 2) {
    return (
      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-muted text-xs font-medium font-stats shrink-0">
        <span>0 pts</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-danger/15 border border-danger/35 text-danger text-xs font-semibold font-stats shadow-sm shrink-0">
      <span>{points < 0 ? points : -Math.abs(points)} pts</span>
    </div>
  );
}

export function RankRevealView({
  questionTitle,
  questionSubtitle,
  answers,
  userDeltas,
  userRoundScore,
  opponentRoundScore,
  opponentName,
  isDuel,
  isLastRound,
  onAdvance,
  isAdvancing,
}: RankRevealViewProps) {
  const { lang, t } = useI18n();
  const deltaMap = new Map(userDeltas.map((d) => [d.answerKey, d]));
  const sortedAnswers = [...answers].sort((a, b) => a.correctRank - b.correctRank);
  const playedSoundRef = useRef(false);

  useEffect(() => {
    if (playedSoundRef.current) return;
    playedSoundRef.current = true;
    if (userRoundScore >= 8) {
      sfx.roundBonus();
      sfx.haptic('success');
    } else {
      sfx.cardDeal();
      sfx.haptic('light');
    }
  }, [userRoundScore]);

  const handleAdvanceClick = () => {
    sfx.tap();
    sfx.haptic('light');
    onAdvance();
  };

  return (
    <div className="w-full max-w-md mx-auto select-none flex flex-col gap-2.5 sm:gap-3.5 py-1 animate-fade-in relative">
      {/* 10/10 Perfect Round Celebration Confetti */}
      {userRoundScore === 10 && <Confetti active={true} duration={3200} />}

      {/* ── HEADER SCORE SUMMARY STRIP & FULL QUESTION TITLE ───────────── */}
      <div className="text-center shrink-0 space-y-1.5 px-2">
        <div className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-surface/90 border border-white/12 shadow-[0_4px_16px_var(--et-shade-40),inset_0_1px_0_0_var(--et-hi-08)] backdrop-blur-xl">
          <div className="flex items-center gap-1.5 font-stats">
            <span className="text-xs text-muted font-semibold uppercase tracking-wider">
              {t('rank.yourScore')}:
            </span>
            <span className="text-sm font-bold text-game-accent flex items-center gap-1">
              {userRoundScore > 0 ? `+${userRoundScore}` : userRoundScore} pts
              {userRoundScore === 10 && (
                <AppIcon icon={Star} size={15} weight="fill" className="text-tier-gold animate-pulse" />
              )}
            </span>
          </div>

          {isDuel && opponentRoundScore !== undefined && (
            <div className="flex items-center gap-1.5 font-stats">
              <span className="text-xs text-muted font-semibold uppercase tracking-wider truncate max-w-[90px]">
                {opponentName ? `${opponentName}:` : t('rank.rivalScore')}:
              </span>
              <span className="text-sm font-bold text-foreground">
                {opponentRoundScore > 0 ? `+${opponentRoundScore}` : opponentRoundScore} pts
              </span>
            </div>
          )}
        </div>

        {/* Full Question Title */}
        <h2 className="text-base sm:text-lg font-bold leading-snug tracking-tight text-white font-display">
          {questionTitle}
        </h2>
        {questionSubtitle && (
          <p className="text-xs text-muted font-medium">{questionSubtitle}</p>
        )}
      </div>


      {/* ── CORRECT ORDER LIST (Apple Frosted Glass Rows) ─── */}
      <div className="flex flex-col gap-2 w-full">
        {sortedAnswers.map((item) => {
          const deltaInfo = deltaMap.get(item.answerKey);
          const submittedRank = deltaInfo?.submittedRank ?? item.correctRank;
          const points = deltaInfo?.points ?? 0;
          const delta = deltaInfo?.delta ?? 0;
          const isExact = delta === 0 || points === 2;
          const isPositiveOne = delta === 1 || points === 1;
          const isNegative = points < 0 || delta >= 3;
          const isTop = item.correctRank === 1;
          const { mainName, tag } = parseEntityName(item.name);

          let rowBorderClass = 'border-white/[0.12] bg-surface/85 shadow-[0_4px_16px_var(--et-shade-35),inset_0_1px_0_0_var(--et-hi-06)]';
          if (isExact) {
            rowBorderClass = 'border-success/50 bg-surface/95 shadow-[0_4px_16px_var(--et-success-glow),inset_0_1px_0_0_var(--et-hi-10)]';
          } else if (isPositiveOne) {
            rowBorderClass = 'border-game-accent/40 bg-surface/90 shadow-[0_4px_16px_var(--game-glow),inset_0_1px_0_0_var(--et-hi-08)]';
          } else if (isNegative) {
            rowBorderClass = 'border-danger/35 bg-surface/90 shadow-[0_4px_16px_var(--et-danger-glow),inset_0_1px_0_0_var(--et-hi-06)]';
          } else if (isTop) {
            rowBorderClass = 'border-white/15 bg-surface/90 shadow-[0_4px_16px_var(--et-shade-40),inset_0_1px_0_0_var(--et-hi-08)]';
          }

          return (
            <div
              key={item.answerKey}
              className={`flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl border w-full transition-all backdrop-blur-xl ${rowBorderClass}`}
            >
              {/* Left Side: Correct Rank + Avatar + Text Details */}
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 pe-1.5">
                {/* Rank Number Badge */}
                <div
                  className={`
                    flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold font-display-number shadow-sm
                    ${
                      isTop
                        ? 'bg-gradient-to-br from-game-accent to-game-accent-light text-game-on-accent shadow-[0_2px_8px_var(--game-glow)]'
                        : 'bg-surface-2/90 text-foreground border border-white/5'
                    }
                  `}
                >
                  {item.correctRank}
                </div>

                {/* Avatar with rich media */}
                <div className="shrink-0 mx-1 sm:mx-1.5">
                  <RankEntityAvatar media={item.media} name={mainName || item.name} size="md" />
                </div>

                {/* Name, Season Tag, Metric Value, and Guess Comparison */}
                <div className="flex flex-col min-w-0 flex-1 justify-center">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                      {mainName}
                    </span>
                    {tag && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-white/10 border border-white/10 text-game-accent font-stats text-[10px] sm:text-[11px] font-semibold leading-none">
                        {tag}
                      </span>
                    )}
                    <span className="font-semibold text-game-accent text-xs font-stats shrink-0">
                      ({item.stat || item.valueLabel})
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted font-normal leading-tight pt-0.5 min-w-0">
                    {item.subText && (
                      <span className="min-w-0 truncate">{item.subText}</span>
                    )}
                    {item.subText && <span className="shrink-0 opacity-60">•</span>}
                    <span className="shrink-0 text-foreground/85 font-medium">
                      {lang === 'ar' ? `ترتيبك: #${submittedRank}` : `You: #${submittedRank}`}
                    </span>
                    {isExact && (
                      <span className="shrink-0 text-success font-semibold">
                        {lang === 'ar' ? ' (مطابق ✓)' : ' (Exact ✓)'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Points Badge */}
              <div className="shrink-0">{getPointsBadge(points, delta)}</div>
            </div>
          );
        })}
      </div>

      {/* ── ADVANCE ACTION BUTTON ─────────── */}
      <div className="shrink-0 pt-0.5 pb-1">
        <button
          type="button"
          onClick={handleAdvanceClick}
          disabled={isAdvancing}
          className="btn-haptic flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-2xl text-xs sm:text-sm font-bold text-game-on-accent bg-gradient-to-r from-game-accent to-game-accent-light shadow-[0_8px_20px_var(--game-glow),inset_0_1px_0_0_var(--et-hi-35)] transition-all active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100 cursor-pointer disabled:pointer-events-none font-display uppercase"
        >
          {isLastRound ? (
            <>
              <AppIcon icon={Trophy} size={18} weight="bold" />
              <span>{t('rank.viewFinalResults')}</span>
            </>
          ) : (
            <>
              <span>{t('rank.nextRound')}</span>
              <AppIcon icon={ArrowRight} size={18} weight="bold" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

