import React from 'react';
import { ResourceDelta, WeeklyEvent } from '../types/game';

interface NewsTickerProps {
  week: number;
  event: WeeklyEvent;
  lastDeltas: ResourceDelta;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({ week, event, lastDeltas }) => {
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
      <div className="max-w-5xl mx-auto bg-[#362520] border-2 border-[#140D0B] px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 shadow-[0_3px_0_#140D0B]">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#F2B705]">
            <span className="shrink-0">Hafta {week} Haberi</span>
            <span aria-hidden="true" className="text-[#9E8068]">
              ·
            </span>
            <span className="text-[#FBF4E4] truncate">{event.title}</span>
          </div>
          <p className="text-xs sm:text-[13px] text-[#E6D4B8] leading-snug line-clamp-2 sm:line-clamp-1">
            {event.newsText}
          </p>
        </div>

        {deltaParts.length > 0 && (
          <div className="flex items-center gap-2 shrink-0 text-[11px] sm:text-xs font-bold tabular-nums">
            {deltaParts.map((part, idx) => (
              <React.Fragment key={part.text}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#785C4B]">
                    /
                  </span>
                )}
                <span className={part.tone}>{part.text}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
