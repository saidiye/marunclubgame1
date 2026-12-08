import React, { useEffect } from 'react';
import { ActionResultPayload } from '../types/game';

interface ResultModalProps {
  result: ActionResultPayload | null;
  ctaLabel?: string;
  onClose: () => void;
}

const BADGE_STYLES: Record<ActionResultPayload['badgeTone'], string> = {
  gold: 'bg-[#F2B705] text-[#1A110F]',
  green: 'bg-[#46964B] text-[#FFFDF5]',
  amber: 'bg-[#D97706] text-[#FFFDF5]',
  red: 'bg-[#B83223] text-[#FFFDF5]',
  blue: 'bg-[#245791] text-[#FFFDF5]',
};

const METER_COLORS: Record<ActionResultPayload['badgeTone'], string> = {
  gold: 'bg-[#F2B705]',
  green: 'bg-[#46964B]',
  amber: 'bg-[#E58D2E]',
  red: 'bg-[#C84B31]',
  blue: 'bg-[#38BDF8]',
};

export const ResultModal: React.FC<ResultModalProps> = ({
  result,
  ctaLabel = 'Devam Et',
  onClose,
}) => {
  useEffect(() => {
    if (!result) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result, onClose]);

  if (!result) return null;

  const { deltas } = result;
  const hasAnyDelta =
    Boolean(deltas.score) || Boolean(deltas.budget) || Boolean(deltas.reputation);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      data-testid="result-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#120B09]/85 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="pixel-box bg-[#382620] text-[#FBF4E4] w-full max-w-md max-h-[90dvh] overflow-y-auto p-4 sm:p-5 my-auto flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Stamp + Title */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b-2 border-[#231713]">
          <div className="min-w-0">
            <span
              data-testid="result-modal-badge"
              className={`inline-block px-2.5 py-0.5 border-2 border-[#140D0B] text-xs font-bold mb-1.5 ${BADGE_STYLES[result.badgeTone]}`}
            >
              {result.badgeText}
            </span>
            <h2
              id="result-modal-title"
              className="text-lg sm:text-xl font-bold text-[#FFF8E7] leading-tight"
            >
              {result.title}
            </h2>
            <p className="text-xs text-[#C8B294] mt-0.5">{result.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sonuç penceresini kapat"
            className="pixel-btn w-9 h-9 bg-[#4A332B] text-[#FBF4E4] font-bold text-base flex items-center justify-center cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>

        {/* Event Likeability Score Meter */}
        {typeof result.likeScore === 'number' && (
          <div className="bg-[#261915] border-2 border-[#140D0B] p-2.5">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="text-[#DFC8A6]">Etkinlik Beğeni Puanı</span>
              <span
                data-testid="event-like-score"
                className="font-pixel text-sm text-[#F2B705] tabular-nums"
              >
                {result.likeScore}/100
              </span>
            </div>
            <div className="w-full h-3 bg-[#140D0B] p-0.5">
              <div
                style={{ width: `${result.likeScore}%` }}
                className={`h-full transition-all duration-300 ${METER_COLORS[result.badgeTone]}`}
              />
            </div>
          </div>
        )}

        {/* Meeting Risk Verdict */}
        {result.riskRollSummary && (
          <div className="bg-[#261915] border-2 border-[#140D0B] px-3 py-1.5 text-xs font-bold text-[#F2B705] text-center">
            {result.riskRollSummary}
          </div>
        )}

        {/* Narrative Story */}
        <p className="text-xs sm:text-sm text-[#EFE1C6] leading-relaxed">{result.story}</p>

        {/* Witty Marmara Student Comment Card (for Events) */}
        {result.studentQuote && (
          <div
            data-testid="event-student-quote"
            className="pixel-box-cream p-3 text-[#2B1C17] flex flex-col gap-1"
          >
            <p className="text-xs sm:text-sm font-bold leading-snug">
              “{result.studentQuote.text}”
            </p>
            <span className="text-[11px] font-bold text-[#1D4E89] self-end">
              — {result.studentQuote.author}
            </span>
          </div>
        )}

        {/* Resource Deltas Grid */}
        {hasAnyDelta && (
          <div
            data-testid="result-modal-deltas"
            className="grid grid-cols-3 gap-2 pt-1"
          >
            <div className="bg-[#261915] border-2 border-[#140D0B] p-2 text-center">
              <span className="block text-[10px] text-[#C8B294]">Skor</span>
              <span
                className={`font-pixel text-sm sm:text-base font-bold tabular-nums ${
                  (deltas.score ?? 0) > 0
                    ? 'text-[#F2B705]'
                    : (deltas.score ?? 0) < 0
                      ? 'text-[#FF8A7A]'
                      : 'text-[#8C7A6B]'
                }`}
              >
                {deltas.score ? `${deltas.score > 0 ? '+' : ''}${deltas.score}` : '0'}
              </span>
            </div>

            <div className="bg-[#261915] border-2 border-[#140D0B] p-2 text-center">
              <span className="block text-[10px] text-[#C8B294]">Kasa</span>
              <span
                className={`font-pixel text-sm sm:text-base font-bold tabular-nums ${
                  (deltas.budget ?? 0) > 0
                    ? 'text-[#6FD17D]'
                    : (deltas.budget ?? 0) < 0
                      ? 'text-[#FF8A7A]'
                      : 'text-[#8C7A6B]'
                }`}
              >
                {deltas.budget ? `${deltas.budget > 0 ? '+' : ''}${deltas.budget}₺` : '0₺'}
              </span>
            </div>

            <div className="bg-[#261915] border-2 border-[#140D0B] p-2 text-center">
              <span className="block text-[10px] text-[#C8B294]">İtibar</span>
              <span
                className={`font-pixel text-sm sm:text-base font-bold tabular-nums ${
                  (deltas.reputation ?? 0) > 0
                    ? 'text-[#7DD3FC]'
                    : (deltas.reputation ?? 0) < 0
                      ? 'text-[#FF8A7A]'
                      : 'text-[#8C7A6B]'
                }`}
              >
                {deltas.reputation
                  ? `${deltas.reputation > 0 ? '+' : ''}${deltas.reputation}%`
                  : '0%'}
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          data-testid="result-modal-close-btn"
          onClick={onClose}
          className="pixel-btn w-full min-h-[44px] bg-[#245791] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer mt-1"
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
};
