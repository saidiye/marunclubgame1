import React from 'react';
import { TOTAL_ACADEMIC_WEEKS } from '../data/clubConfig';
import {
  PixelLeaderboardTabIcon,
  PixelMeetingTabIcon,
  PixelNextWeekIcon,
  PixelRoomTabIcon,
  PixelShopTabIcon,
  PixelTasksTabIcon,
} from '../pixel/HudIcons';
import { NavTabId } from '../types/game';

interface BottomNavProps {
  activeTab: NavTabId;
  week: number;
  inventoryCount: number;
  tasksBadge: number;
  meetingBadge: number;
  isTransitioning: boolean;
  onSelectTab: (tab: NavTabId) => void;
  onAdvanceWeek: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTabId;
  label: string;
  locked: boolean;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'room', label: 'Oda', locked: false, Icon: PixelRoomTabIcon },
  { id: 'tasks', label: 'Görevler', locked: false, Icon: PixelTasksTabIcon },
  { id: 'meeting', label: 'Toplantı', locked: false, Icon: PixelMeetingTabIcon },
  { id: 'shop', label: 'Mağaza', locked: false, Icon: PixelShopTabIcon },
  { id: 'leaderboard', label: 'Sıralama', locked: false, Icon: PixelLeaderboardTabIcon },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  week,
  inventoryCount,
  tasksBadge,
  meetingBadge,
  isTransitioning,
  onSelectTab,
  onAdvanceWeek,
}) => {
  const isLastWeek = week >= TOTAL_ACADEMIC_WEEKS;

  return (
    <footer className="w-full shrink-0 bg-[#32211C] border-t-[3px] border-[#140D0B] px-2 sm:px-4 pt-2 pb-2.5 z-30">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {/* 5 Pixel-Art Navigation Tabs */}
        <nav
          aria-label="Kulüp menüsü"
          className="grid grid-cols-5 gap-1 sm:gap-1.5 flex-1"
        >
          {NAV_ITEMS.map(({ id, label, locked, Icon }) => {
            const isActive = activeTab === id;
            const displayLabel =
              id === 'shop' && inventoryCount > 0 ? `${label} (${inventoryCount})` : label;
            const badgeCount =
              id === 'tasks' ? tasksBadge : id === 'meeting' ? meetingBadge : 0;

            return (
              <button
                key={id}
                type="button"
                data-testid={`nav-tab-${id}`}
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`pixel-btn relative min-h-[46px] px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#245791] text-[#FFF8E7]'
                    : locked
                      ? 'bg-[#3E2A23] text-[#C8B294] hover:bg-[#4C342C]'
                      : 'bg-[#4A332B] text-[#FBF4E4]'
                }`}
              >
                {badgeCount > 0 && (
                  <span
                    data-testid={`nav-badge-${id}`}
                    aria-label={`${badgeCount} bekleyen aksiyon`}
                    className="absolute -top-1.5 -right-1 min-w-[18px] h-[18px] px-1 bg-[#D63624] border-2 border-[#140D0B] text-[10px] font-bold text-[#FFFDF5] flex items-center justify-center leading-none z-10"
                  >
                    {badgeCount}
                  </span>
                )}
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold leading-none truncate max-w-full">
                  {displayLabel}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Primary Action: Haftayı Bitir / Sonraki Hafta */}
        <button
          type="button"
          onClick={onAdvanceWeek}
          disabled={isTransitioning}
          data-testid="next-week-btn"
          className={`pixel-btn min-h-[46px] sm:min-w-[190px] px-4 py-2 flex items-center justify-center gap-2 font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 ${
            isLastWeek
              ? 'bg-[#D99404] text-[#1A110F]'
              : 'bg-[#46964B] text-[#FFFDF5]'
          }`}
        >
          <span>{isLastWeek ? 'Yılı Tamamla' : 'Sonraki Hafta'}</span>
          <PixelNextWeekIcon className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </footer>
  );
};
