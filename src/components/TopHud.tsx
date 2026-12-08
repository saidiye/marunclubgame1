import React from 'react';
import {
  FALL_FINAL_WEEK,
  FALL_MIDTERM_WEEK,
  getAcademicProgressPercent,
  SPRING_FINAL_WEEK,
  SPRING_MIDTERM_WEEK,
} from '../game/calendar';
import {
  PixelCalendarIcon,
  PixelCameraIcon,
  PixelCoinIcon,
  PixelEnergyIcon,
  PixelExamIcon,
  PixelFinalCapIcon,
  PixelGridIcon,
  PixelLogoutIcon,
  PixelReputationIcon,
  PixelSoundIcon,
  PixelTrophyIcon,
} from '../pixel/HudIcons';
import { MarmaraPixelLogo } from '../pixel/MarmaraLogo';
import { CharacterAppearance, ClubIdentity, Resources, WeekInfo } from '../types/game';
import { CharacterPortraitCanvas } from './CharacterPortraitCanvas';

interface TopHudProps {
  identity: ClubIdentity;
  presidentName: string;
  appearance: CharacterAppearance;
  weekInfo: WeekInfo;
  resources: Resources;
  roomGridSize?: number;
  photoCount?: number;
  soundEnabled: boolean;
  showGrid: boolean;
  onOpenAlbum: () => void;
  onToggleSound: () => void;
  onToggleGrid: () => void;
  onLogout: () => void;
}

const MILESTONE_WEEKS = [
  { week: FALL_MIDTERM_WEEK, label: 'Güz Vize' },
  { week: FALL_FINAL_WEEK, label: 'Güz Final' },
  { week: SPRING_MIDTERM_WEEK, label: 'Bahar Vize' },
  { week: SPRING_FINAL_WEEK, label: 'Bahar Final' },
];

export const TopHud: React.FC<TopHudProps> = ({
  identity,
  presidentName,
  appearance,
  weekInfo,
  resources,
  roomGridSize = 6,
  photoCount = 0,
  soundEnabled,
  showGrid,
  onOpenAlbum,
  onToggleSound,
  onToggleGrid,
  onLogout,
}) => {
  const progressPct = getAcademicProgressPercent(weekInfo.week);
  const energyPct = Math.round((resources.energy / resources.maxEnergy) * 100);
  const isMidterm = weekInfo.specialType === 'midterm';
  const isFinal = weekInfo.specialType === 'final';

  return (
    <header className="w-full shrink-0 bg-[#32211C] border-b-[3px] border-[#140D0B] px-2.5 sm:px-4 pt-2 pb-1.5 z-30">
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5">
        {/* Top Row: Marmara Pixel Logo + Character Pixel Portrait + Başkan Name + Club Title + Calendar + Utilities */}
        <div className="flex items-center justify-between gap-1 sm:gap-2">
          <div className="min-w-0 flex items-center gap-1.5 sm:gap-2">
            <MarmaraPixelLogo
              className="w-7 h-7 sm:w-9 sm:h-9 shrink-0"
              title="Marmara Üniversitesi 1883"
            />
            <CharacterPortraitCanvas
              appearance={appearance}
              className="w-7 h-7 sm:w-10 sm:h-10"
            />
            <div className="min-w-0 leading-tight">
              <h1
                data-testid="hud-president-name"
                className="text-[12px] sm:text-base font-bold text-[#FBF4E4] truncate"
              >
                Başkan {presidentName}
              </h1>
              <p className="text-[10px] sm:text-xs text-[#D5BE9E] truncate">
                {identity.clubName} · {identity.university}
              </p>
            </div>
          </div>

          {/* Right side: Week Indicator + Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div
              data-testid="week-indicator"
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-1 border-2 border-[#140D0B] ${
                isFinal
                  ? 'bg-[#8F2D21] text-[#FFF8E7]'
                  : isMidterm
                    ? 'bg-[#B36B19] text-[#FFF8E7]'
                    : 'bg-[#452F27] text-[#FBF4E4]'
              }`}
            >
              {isFinal ? (
                <PixelFinalCapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : isMidterm ? (
                <PixelExamIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : (
                <PixelCalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              )}
              <div className="leading-none flex flex-col">
                <span className="font-pixel text-[11px] sm:text-sm font-bold tabular-nums whitespace-nowrap">
                  H.{weekInfo.week}/{weekInfo.totalWeeks}
                </span>
                <span className="text-[9px] sm:text-[10px] text-[#F4D9A6] whitespace-nowrap">
                  {weekInfo.specialLabel ? weekInfo.specialLabel : weekInfo.term}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAlbum}
              data-testid="open-album-btn"
              aria-label={`Hatıra Albümü (${photoCount} fotoğraf)`}
              title={`Hatıra Albümü (${photoCount})`}
              className="relative pixel-btn min-w-[32px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] px-1 sm:px-2 bg-[#4A332B] text-[#FBF4E4] flex items-center justify-center gap-1 cursor-pointer"
            >
              <PixelCameraIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="hidden md:inline text-xs font-bold">Albüm</span>
              {photoCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 bg-[#F2B705] text-[#1A110F] border border-[#140D0B] font-pixel text-[10px] font-bold leading-none flex items-center justify-center tabular-nums">
                  {photoCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleGrid}
              aria-label={
                showGrid
                  ? `${roomGridSize}x${roomGridSize} ızgarayı gizle`
                  : `${roomGridSize}x${roomGridSize} ızgarayı göster`
              }
              aria-pressed={showGrid}
              title={`${roomGridSize}x${roomGridSize} Oda Izgarası`}
              className={`pixel-btn min-w-[32px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center cursor-pointer ${
                showGrid ? 'bg-[#245791]' : 'bg-[#4A332B]'
              }`}
            >
              <PixelGridIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Ses Açık' : 'Ses Kapalı'}
              className={`pixel-btn min-w-[32px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center cursor-pointer ${
                soundEnabled ? 'bg-[#4A332B]' : 'bg-[#3A2420]'
              }`}
            >
              <PixelSoundIcon className="w-4 h-4 sm:w-5 sm:h-5" muted={!soundEnabled} />
            </button>

            <button
              type="button"
              onClick={onLogout}
              data-testid="logout-btn"
              aria-label="Çıkış Yap"
              title="Çıkış Yap"
              className="pixel-btn min-w-[32px] min-h-[34px] sm:min-h-[38px] px-1.5 sm:px-2.5 bg-[#6E2A22] text-[#FFF4ED] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PixelLogoutIcon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline text-xs font-bold">Çıkış Yap</span>
            </button>
          </div>
        </div>

        {/* Row 2: 4 Core Resource Indicators (2x2 on mobile portrait, 4x1 on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5">
          {/* Kulüp Skoru */}
          <div
            data-testid="stat-score"
            className="bg-[#261915] border-2 border-[#140D0B] px-2.5 py-1 flex items-center justify-between gap-2 min-w-0"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <PixelTrophyIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="text-xs text-[#C8B294] whitespace-nowrap">Skor</span>
            </div>
            <span className="font-pixel text-sm sm:text-base font-bold text-[#F2B705] tabular-nums whitespace-nowrap">
              {resources.score}
            </span>
          </div>

          {/* Kasa (TL) */}
          <div
            data-testid="stat-budget"
            className="bg-[#261915] border-2 border-[#140D0B] px-2.5 py-1 flex items-center justify-between gap-2 min-w-0"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <PixelCoinIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="text-xs text-[#C8B294] whitespace-nowrap">Kasa</span>
            </div>
            <span className="font-pixel text-sm sm:text-base font-bold text-[#6FD17D] tabular-nums whitespace-nowrap">
              {resources.budget.toLocaleString('tr-TR')}₺
            </span>
          </div>

          {/* İtibar (%) */}
          <div
            data-testid="stat-reputation"
            className="bg-[#261915] border-2 border-[#140D0B] px-2.5 py-1 flex items-center justify-between gap-2 min-w-0"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <PixelReputationIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="text-xs text-[#C8B294] whitespace-nowrap">İtibar</span>
            </div>
            <span className="font-pixel text-sm sm:text-base font-bold text-[#FF8A7A] tabular-nums whitespace-nowrap">
              %{resources.reputation}
            </span>
          </div>

          {/* Enerji */}
          <div
            data-testid="stat-energy"
            className="bg-[#261915] border-2 border-[#140D0B] px-2.5 py-1 flex items-center gap-2 min-w-0"
          >
            <PixelEnergyIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <div className="min-w-0 flex-1 leading-none">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="text-[#C8B294] whitespace-nowrap">Enerji</span>
                <span className="font-pixel font-bold text-[#7DD3FC] tabular-nums whitespace-nowrap">
                  {resources.energy}/{resources.maxEnergy}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#160F0D] border border-[#3E2A22] mt-1 overflow-hidden">
                <div
                  className="h-full bg-[#38BDF8] transition-all duration-200"
                  style={{ width: `${energyPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Slim 30-Week Academic Timeline Bar with Vize / Final Milestone Ticks */}
        <div className="relative w-full h-2 bg-[#1D1310] border border-[#140D0B] overflow-visible">
          <div
            className="h-full bg-[#E58D2E] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
          {MILESTONE_WEEKS.map((m) => {
            const leftPct = (m.week / weekInfo.totalWeeks) * 100;
            const passed = weekInfo.week >= m.week;
            const isFin = m.week === FALL_FINAL_WEEK || m.week === SPRING_FINAL_WEEK;
            return (
              <div
                key={m.week}
                title={`Hafta ${m.week}: ${m.label}`}
                style={{ left: `calc(${leftPct}% - 3px)` }}
                className={`absolute -top-[2px] w-1.5 h-3 border border-[#140D0B] ${
                  isFin
                    ? passed
                      ? 'bg-[#D64933]'
                      : 'bg-[#8F2D21]'
                    : passed
                      ? 'bg-[#F2B705]'
                      : 'bg-[#8C6820]'
                }`}
              />
            );
          })}
        </div>
      </div>
    </header>
  );
};
