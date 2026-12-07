import React from 'react';
import { PixelCalendarIcon, PixelExamIcon, PixelFinalCapIcon } from '../pixel/HudIcons';
import { WeekInfo } from '../types/game';

interface WeekTransitionOverlayProps {
  visible: boolean;
  weekInfo: WeekInfo;
}

export const WeekTransitionOverlay: React.FC<WeekTransitionOverlayProps> = ({
  visible,
  weekInfo,
}) => {
  if (!visible) return null;

  const isMidterm = weekInfo.specialType === 'midterm';
  const isFinal = weekInfo.specialType === 'final';

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#140D0B]/45"
    >
      <div
        key={weekInfo.week}
        className={`pixel-box px-6 py-4 flex flex-col items-center gap-1.5 text-center animate-week-flash ${
          isFinal
            ? 'bg-[#8F2D21] text-[#FFF8E7]'
            : isMidterm
              ? 'bg-[#B36B19] text-[#FFF8E7]'
              : 'bg-[#245791] text-[#FFF8E7]'
        }`}
      >
        <div className="flex items-center gap-2">
          {isFinal ? (
            <PixelFinalCapIcon className="w-6 h-6" />
          ) : isMidterm ? (
            <PixelExamIcon className="w-6 h-6" />
          ) : (
            <PixelCalendarIcon className="w-6 h-6" />
          )}
          <span className="font-pixel-display text-xl sm:text-2xl font-bold pixel-text-shadow tabular-nums">
            HAFTA {weekInfo.week}
          </span>
        </div>
        <p className="text-sm font-bold text-[#FFE8A3]">
          {weekInfo.specialLabel ? `${weekInfo.term} · ${weekInfo.specialLabel}` : weekInfo.term}
        </p>
        <p className="text-xs text-[#E8F1FA]">Enerji yenilendi!</p>
      </div>
    </div>
  );
};
