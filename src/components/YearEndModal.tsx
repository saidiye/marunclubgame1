import React, { useState } from 'react';
import { buildShareScoreText, copyTextToClipboard } from '../game/leaderboardLogic';
import {
  PixelCoinIcon,
  PixelFinalCapIcon,
  PixelReputationIcon,
  PixelShareIcon,
  PixelTrophyIcon,
} from '../pixel/HudIcons';
import { ClubIdentity, YearSummary } from '../types/game';
import { soundFX } from '../utils/sound';

interface YearEndModalProps {
  identity: ClubIdentity;
  summary: YearSummary | null;
  playerRank?: number | null;
  onRestart: () => void;
}

const GRADE_COLORS: Record<YearSummary['grade'], string> = {
  S: 'bg-[#F2B705] text-[#1A110F]',
  A: 'bg-[#46964B] text-[#FFFDF5]',
  B: 'bg-[#245791] text-[#FFF8E7]',
  C: 'bg-[#C85A32] text-[#FFF8E7]',
};

export const YearEndModal: React.FC<YearEndModalProps> = ({
  identity,
  summary,
  playerRank = null,
  onRestart,
}) => {
  const [copied, setCopied] = useState(false);

  if (!summary) return null;

  const handleShare = async () => {
    soundFX.playBoost();
    const text = buildShareScoreText({
      displayName: identity.presidentName,
      week: summary.weeksCompleted,
      score: summary.finalScore,
      rank: playerRank,
      yearCompleted: true,
      archetype: summary.presidentArchetype,
    });
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="year-end-title"
      data-testid="year-end-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120B09]/85 overflow-y-auto"
    >
      <div className="pixel-box bg-[#382620] text-[#FBF4E4] w-full max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-5 my-auto">
        <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#231713]">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#F2B705]">
              <PixelFinalCapIcon className="w-4 h-4 shrink-0" />
              <span>30 Haftalık Akademik Yıl Tamamlandı</span>
            </div>
            <h2 id="year-end-title" className="text-xl sm:text-2xl font-bold text-[#FFF8E7] mt-0.5">
              Yıl Sonu Raporu
            </h2>
            <p className="text-xs text-[#D5BE9E] truncate">
              Başkan {identity.presidentName} · {identity.clubName}
            </p>
          </div>

          <div
            data-testid="year-end-grade"
            className={`w-14 h-14 shrink-0 border-[3px] border-[#140D0B] flex flex-col items-center justify-center shadow-[0_3px_0_#140D0B] ${GRADE_COLORS[summary.grade]}`}
          >
            <span className="font-pixel-display text-2xl font-bold leading-none">
              {summary.grade}
            </span>
            <span className="text-[10px] font-bold leading-none mt-0.5">NOT</span>
          </div>
        </div>

        {/* President Archetype ("Başkanlık Karnesi / Unvanı") */}
        <div
          data-testid="year-end-archetype"
          className="bg-[#245791] border-2 border-[#140D0B] px-3 py-2.5 mt-3"
        >
          <span className="block text-[10px] font-bold text-[#FFE680] uppercase tracking-wide">
            Başkanlık Karnesi Unvanı
          </span>
          <h3 className="text-base sm:text-lg font-bold text-[#FFFDF5] leading-snug">
            {summary.presidentArchetype}
          </h3>
          <p className="text-xs text-[#E0F2FE] leading-snug mt-0.5">
            {summary.presidentArchetypeDesc}
          </p>
        </div>

        <div className="pt-2.5 pb-1">
          <p className="text-xs sm:text-sm font-bold text-[#F2B705]">{summary.gradeTitle}</p>
          <p className="text-xs text-[#E8D7BC] leading-snug mt-0.5">{summary.gradeComment}</p>
        </div>

        {/* 3 Core End-of-Year Metrics */}
        <div className="grid grid-cols-3 gap-2 my-2.5">
          <div className="bg-[#261915] border-2 border-[#140D0B] p-2 flex flex-col items-center text-center">
            <PixelTrophyIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] text-[#C8B294]">Final Skoru</span>
            <span className="font-pixel text-base sm:text-lg font-bold text-[#F2B705] tabular-nums">
              {summary.finalScore}
            </span>
          </div>

          <div className="bg-[#261915] border-2 border-[#140D0B] p-2 flex flex-col items-center text-center">
            <PixelCoinIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] text-[#C8B294]">Kasa</span>
            <span className="font-pixel text-base sm:text-lg font-bold text-[#6FD17D] tabular-nums">
              {summary.finalBudget.toLocaleString('tr-TR')}₺
            </span>
          </div>

          <div className="bg-[#261915] border-2 border-[#140D0B] p-2 flex flex-col items-center text-center">
            <PixelReputationIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] text-[#C8B294]">İtibar</span>
            <span className="font-pixel text-base sm:text-lg font-bold text-[#FF8A7A] tabular-nums">
              %{summary.finalReputation}
            </span>
          </div>
        </div>

        {/* 4 Stage-4 Club Activity Counters */}
        <div
          data-testid="year-end-activity-stats"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 my-2.5"
        >
          <div className="bg-[#2B1D18] border-2 border-[#140D0B] p-2 text-center">
            <span className="block text-[10px] text-[#C8B294]">Görev</span>
            <span className="font-pixel text-sm font-bold text-[#FFF8E7] tabular-nums">
              {summary.tasksCompleted}
            </span>
          </div>
          <div className="bg-[#2B1D18] border-2 border-[#140D0B] p-2 text-center">
            <span className="block text-[10px] text-[#C8B294]">Etkinlik</span>
            <span className="font-pixel text-sm font-bold text-[#F2B705] tabular-nums">
              {summary.eventsHosted}
            </span>
          </div>
          <div className="bg-[#2B1D18] border-2 border-[#140D0B] p-2 text-center">
            <span className="block text-[10px] text-[#C8B294]">Ortaklık</span>
            <span className="font-pixel text-sm font-bold text-[#7DD3FC] tabular-nums">
              {summary.proposalsAccepted}
            </span>
          </div>
          <div className="bg-[#2B1D18] border-2 border-[#140D0B] p-2 text-center">
            <span className="block text-[10px] text-[#C8B294]">Toplantı</span>
            <span className="font-pixel text-sm font-bold text-[#6FD17D] tabular-nums">
              {summary.meetingsHeld}
            </span>
          </div>
        </div>

        {summary.bestWeek && (
          <div className="bg-[#2B1D18] border-2 border-[#140D0B] px-3 py-2 text-xs text-[#E8D7BC] mb-3.5">
            <span className="font-bold text-[#F2B705]">Yılın Parlayan Anı: </span>
            Hafta {summary.bestWeek.week} — {summary.bestWeek.title}
            {summary.bestWeek.deltas.score ? ` (+${summary.bestWeek.deltas.score} Skor)` : ''}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          <button
            type="button"
            data-testid="year-end-share-btn"
            onClick={() => void handleShare()}
            className={`pixel-btn min-h-[46px] px-4 py-2 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              copied ? 'bg-[#245791] text-[#FFFDF5]' : 'bg-[#F2B705] text-[#1A110F]'
            }`}
          >
            <PixelShareIcon className="w-4 h-4 shrink-0" />
            <span>{copied ? 'Panoya Kopyalandı!' : 'Skorunu Paylaş'}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            data-start="true"
            data-testid="restart-year-btn"
            className="pixel-btn flex-1 min-h-[46px] px-4 py-2 bg-[#46964B] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap"
          >
            Yeni Akademik Yıl Başlat
          </button>
        </div>
      </div>
    </div>
  );
};
