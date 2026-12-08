import React from 'react';
import { ResourceDelta, WeeklyEvent } from '../types/game';

interface NewsTickerProps {
  week: number;
  event: WeeklyEvent;
  lastDeltas: ResourceDelta;
  weeklyUpkeep: number;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({
  week,
  event,
  lastDeltas,
  weeklyUpkeep,
}) => {
  const isWarning = event.tag === 'warning';
  const deltaParts: Array<{ text: string; tone: string }> = [];
  if (lastDeltas.score) {
    deltaParts.push({
      text: `${lastDeltas.score > 0 ? '+' : ''}${lastDeltas.score} Skor`,
      tone: lastDeltas.score > 0 ? 'text-[#F2B705]' : 'text-[#FF8A7A]',
    });
  }
  if (lastDeltas.budget) {
    deltaParts.push({
      text: `${lastDeltas.budget > 0 ? '+' : ''}${lastDeltas.budget}₺`,
      tone: lastDeltas.budget > 0 ? 'text-[#6FD17D]' : 'text-[#FF8A7A]',
    });
  }
  if (lastDeltas.reputation) {
    deltaParts.push({
      text: `${lastDeltas.reputation > 0 ? '+' : ''}${lastDeltas.reputation}% İtibar`,
      tone: lastDeltas.reputation > 0 ? 'text-[#7DD3FC]' : 'text-[#FF8A7A]',
    });
  }

  return (
    <section
      aria-label="Haftalık kulüp haberi"
      data-testid="weekly-news-banner"
      className="w-full shrink-0 px-2.5 sm:px-4 pb-1.5 z-20"
    >
      <div
        className={`max-w-5xl mx-auto border-2 px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 shadow-[0_3px_0_#140D0B] ${
          isWarning
            ? 'bg-[#5E1E18] border-[#FF8A7A]'
            : 'bg-[#362520] border-[#140D0B]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold flex-wrap">
            <span className={`shrink-0 ${isWarning ? 'text-[#FFE8A3]' : 'text-[#F2B705]'}`}>
              Hafta {week} {isWarning ? 'Uyarısı' : 'Haberi'}
            </span>
            <span aria-hidden="true" className="text-[#9E8068]">
              ·
            </span>
            <span className="text-[#FBF4E4] truncate">{event.title}</span>
          </div>
          <p
            className={`text-xs sm:text-[13px] leading-snug line-clamp-2 sm:line-clamp-1 ${
              isWarning ? 'text-[#FFE8E4] font-medium' : 'text-[#E6D4B8]'
            }`}
          >
            {event.newsText}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11px] sm:text-xs font-bold tabular-nums flex-wrap">
          {deltaParts.length > 0 ? (
            deltaParts.map((part, idx) => (
              <React.Fragment key={part.text}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#785C4B]">
                    /
                  </span>
                )}
                <span className={part.tone}>{part.text}</span>
              </React.Fragment>
            ))
          ) : (
            <span
              data-testid="weekly-upkeep-label"
              className="text-[#DFC8A6] bg-[#261915] border border-[#140D0B] px-2 py-0.5"
            >
              Sabit Gider: -{weeklyUpkeep}₺/hf
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
