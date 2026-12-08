import React, { useEffect, useRef, useState } from 'react';
import { MEETING_SCENARIO_BY_ID } from '../data/meetingsData';
import { computeRoomMultipliers } from '../game/economy';
import { PixelDiceIcon } from '../pixel/HudIcons';
import { FloatingTextItem, GameState, MeetingOptionDef, ResourceDelta } from '../types/game';
import { soundFX } from '../utils/sound';

interface MeetingsPanelProps {
  game: GameState;
  floatingTexts: FloatingTextItem[];
  onResolveMeeting: (optionId: string) => void;
}

function formatDeltaSummary(deltas: ResourceDelta): string {
  const parts: string[] = [];
  if (deltas.score) {
    parts.push(`${deltas.score > 0 ? '+' : ''}${deltas.score} Skor`);
  }
  if (deltas.budget) {
    parts.push(`${deltas.budget > 0 ? '+' : ''}${deltas.budget}₺`);
  }
  if (deltas.reputation) {
    parts.push(`${deltas.reputation > 0 ? '+' : ''}${deltas.reputation}% İtibar`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Değişim yok';
}

const PixelBoardroomBanner: React.FC = () => (
  <svg
    viewBox="0 0 120 38"
    className="w-full max-w-[300px] h-auto pixelated shrink-0"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Warm wood wall */}
    <rect x="0" y="0" width="120" height="24" fill="#462F26" />
    <rect x="0" y="22" width="120" height="2" fill="#2B1C17" />
    {/* Marmara Physics mini banner on back wall */}
    <rect x="52" y="3" width="16" height="14" fill="#1D4E89" />
    <rect x="53" y="4" width="14" height="12" fill="#2A6BB5" />
    <rect x="58" y="8" width="4" height="4" fill="#F2B705" />
    <rect x="59" y="9" width="2" height="2" fill="#1D4E89" />
    {/* Whiteboard on left */}
    <rect x="8" y="4" width="32" height="14" fill="#D5BE9E" />
    <rect x="10" y="6" width="28" height="10" fill="#FBF2DC" />
    <rect x="12" y="8" width="14" height="1" fill="#245791" />
    <rect x="12" y="11" width="18" height="1" fill="#C84B31" />
    <rect x="12" y="13" width="10" height="1" fill="#46964B" />
    {/* Wall clock on right */}
    <rect x="92" y="5" width="10" height="10" fill="#2B1C17" />
    <rect x="93" y="6" width="8" height="8" fill="#FBF2DC" />
    <rect x="96" y="7" width="1" height="4" fill="#1A110F" />
    <rect x="97" y="10" width="3" height="1" fill="#C84B31" />
    {/* Floor */}
    <rect x="0" y="24" width="120" height="14" fill="#2B1C17" />
    {/* Board members silhouettes behind table */}
    <rect x="20" y="16" width="8" height="7" fill="#D99B66" />
    <rect x="20" y="15" width="8" height="3" fill="#3D261C" />
    <rect x="18" y="23" width="12" height="4" fill="#245791" />

    <rect x="56" y="15" width="8" height="8" fill="#F1C27D" />
    <rect x="56" y="14" width="8" height="3" fill="#221712" />
    <rect x="54" y="23" width="12" height="4" fill="#C84B31" />

    <rect x="92" y="16" width="8" height="7" fill="#C68642" />
    <rect x="92" y="15" width="8" height="3" fill="#61331E" />
    <rect x="90" y="23" width="12" height="4" fill="#46964B" />

    {/* Long Oak Meeting Table */}
    <rect x="10" y="25" width="100" height="9" fill="#8B5A3C" />
    <rect x="10" y="25" width="100" height="2" fill="#A9744F" />
    <rect x="14" y="34" width="6" height="4" fill="#593724" />
    <rect x="100" y="34" width="6" height="4" fill="#593724" />

    {/* Tea glasses & agendas on table */}
    <rect x="24" y="27" width="8" height="4" fill="#FBF2DC" />
    <rect x="36" y="28" width="3" height="3" fill="#B5451B" />
    <rect x="56" y="27" width="10" height="4" fill="#F2B705" />
    <rect x="78" y="28" width="3" height="3" fill="#B5451B" />
    <rect x="86" y="27" width="8" height="4" fill="#FBF2DC" />
  </svg>
);

const RISK_META: Record<
  MeetingOptionDef['riskLevel'],
  { badge: string; cardAccent: string; btnClass: string; badgeClass: string }
> = {
  high: {
    badge: 'Yüksek Risk / Yüksek Ödül',
    cardAccent: 'border-[#C84B31]',
    btnClass: 'bg-[#C84B31] text-[#FFFDF5]',
    badgeClass: 'bg-[#8F281C] text-[#FFE8E4]',
  },
  medium: {
    badge: 'Orta Risk / Dengeli Karar',
    cardAccent: 'border-[#D99404]',
    btnClass: 'bg-[#D99404] text-[#1A110F]',
    badgeClass: 'bg-[#6E4A06] text-[#FFF2B2]',
  },
  safe: {
    badge: 'Güvenli Karar · %0 Risk',
    cardAccent: 'border-[#46964B]',
    btnClass: 'bg-[#46964B] text-[#FFFDF5]',
    badgeClass: 'bg-[#265C2B] text-[#E6FFE9]',
  },
};

export const MeetingsPanel: React.FC<MeetingsPanelProps> = ({
  game,
  floatingTexts,
  onResolveMeeting,
}) => {
  const [rollingOptionId, setRollingOptionId] = useState<string | null>(null);
  const [diceFace, setDiceFace] = useState<number>(6);
  const rollIntervalRef = useRef<number | null>(null);
  const rollTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      if (rollTimeoutRef.current) window.clearTimeout(rollTimeoutRef.current);
    };
  }, []);

  const scenario = MEETING_SCENARIO_BY_ID[game.weeklyBoard.meetingScenarioId];
  const isResolved = game.weeklyBoard.meetingResolved;
  const roomMultipliers = computeRoomMultipliers(game.furniture);
  const chosenOption =
    scenario?.options.find((o) => o.id === game.weeklyBoard.meetingChosenOptionId) ?? null;

  const handleChooseOption = (optionId: string) => {
    if (isResolved || rollingOptionId) return;
    setRollingOptionId(optionId);
    soundFX.playDiceTick();

    rollIntervalRef.current = window.setInterval(() => {
      setDiceFace((prev) => ((prev % 6) + 1));
      soundFX.playDiceTick();
    }, 115);

    rollTimeoutRef.current = window.setTimeout(() => {
      if (rollIntervalRef.current) {
        window.clearInterval(rollIntervalRef.current);
        rollIntervalRef.current = null;
      }
      setRollingOptionId(null);
      onResolveMeeting(optionId);
    }, 720);
  };

  if (!scenario) return null;

  return (
    <section
      aria-label="Yönetim Kurulu Toplantısı"
      data-testid="meetings-panel"
      className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#231917]"
    >
      {/* Floating Resource Delta Texts */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{
              left: `${ft.xPercent}%`,
              top: `${ft.yPercent}%`,
              color: ft.color,
            }}
            className="absolute animate-pixel-float font-pixel text-base sm:text-xl font-bold whitespace-nowrap pixel-text-shadow"
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* Suspense / Dice Roll Overlay while voting */}
      {rollingOptionId && (
        <div
          role="status"
          aria-live="assertive"
          data-testid="meeting-rolling-overlay"
          className="absolute inset-0 z-40 flex items-center justify-center bg-[#120B09]/80 p-4"
        >
          <div className="pixel-box bg-[#382620] px-6 py-5 text-center flex flex-col items-center gap-3 max-w-xs w-full">
            <div className="w-16 h-16 bg-[#245791] border-[3px] border-[#140D0B] flex items-center justify-center animate-bounce">
              <PixelDiceIcon className="w-10 h-10" />
            </div>
            <p className="text-base font-bold text-[#F2B705]">Yönetim Kurulu Oyluyor...</p>
            <p className="font-pixel text-xs text-[#DFC8A6] tabular-nums">
              Karar Zarı Dönüyor · [{diceFace}]
            </p>
          </div>
        </div>
      )}

      {/* Scrollable Boardroom Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-col gap-3 pb-2">
          {/* Pixel-Art Boardroom Header Banner */}
          <div className="pixel-box bg-[#362520] p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-1 text-center sm:text-left">
              <span className="text-xs font-bold text-[#F2B705]">
                Hafta {game.week} · Yönetim Kurulu Toplantısı
              </span>
              <h2 className="text-base sm:text-xl font-bold text-[#FFF8E7] leading-tight">
                {scenario.title}
              </h2>
              <p className="text-xs text-[#C8B294]">
                Gündemi Sunan: <strong className="text-[#FBF4E4]">{scenario.presenter}</strong>
              </p>
              {roomMultipliers.scoreMultiplierPct > 0 && (
                <p className="text-[11px] font-bold text-[#F2B705]">
                  Aktif Oda Çarpanı: Pozitif kararlara +%{roomMultipliers.scoreMultiplierPct} Skor · +%{roomMultipliers.reputationMultiplierPct} İtibar
                </p>
              )}
            </div>
            <PixelBoardroomBanner />
          </div>

          {/* Agenda Context Box */}
          <div className="pixel-box-cream p-3.5 sm:p-4 text-[#2B1C17]">
            <p className="text-xs font-bold text-[#1D4E89] mb-1">Toplantı Gündem Maddesi</p>
            <p className="text-xs sm:text-sm leading-relaxed font-medium">{scenario.context}</p>
          </div>

          {/* Resolved Summary or 3 Decision Options */}
          {isResolved ? (
            <div
              data-testid="meeting-resolved-card"
              className="pixel-box bg-[#2C211D] p-4 sm:p-5 flex flex-col gap-2 text-center items-center"
            >
              <span
                className={`px-3 py-1 border-2 border-[#140D0B] text-xs font-bold ${
                  game.weeklyBoard.meetingOutcomePositive
                    ? 'bg-[#2E6B33] text-[#E6FFE9]'
                    : 'bg-[#8F281C] text-[#FFE8E4]'
                }`}
              >
                {game.weeklyBoard.meetingOutcomePositive
                  ? 'Haftalık Karar Başarıyla Sonuçlandı'
                  : 'Haftalık Karar Zorlu Geçti'}
              </span>
              <h3 className="text-base font-bold text-[#FFF8E7]">
                Bu Haftanın Toplantısı Tamamlandı!
              </h3>
              {chosenOption && (
                <p className="text-xs sm:text-sm text-[#DFC8A6] max-w-lg">
                  Seçilen karar: <strong className="text-[#F2B705]">{chosenOption.label}</strong>
                </p>
              )}
              <p className="text-xs text-[#C8B294] mt-1">
                Yeni gündem maddesi için <strong>Sonraki Hafta</strong> butonuna basabilirsin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5" data-testid="meeting-options">
              {scenario.options.map((opt) => {
                const meta = RISK_META[opt.riskLevel];
                return (
                  <article
                    key={opt.id}
                    data-testid={`meeting-option-${opt.id}`}
                    className={`pixel-box bg-[#362520] p-3.5 flex flex-col justify-between gap-3 border-2 ${meta.cardAccent}`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 border border-[#140D0B] text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.badge}
                        </span>
                        {opt.riskPercent > 0 && (
                          <span className="font-pixel text-xs font-bold text-[#FF9B8C] tabular-nums">
                            Risk: %{opt.riskPercent}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[#FFF8E7] leading-snug">
                        {opt.label}
                      </h3>
                      <p className="text-xs text-[#DFC8A6] leading-snug">{opt.summary}</p>

                      {/* Potential Outcomes Preview */}
                      <div className="bg-[#261915] border-2 border-[#140D0B] p-2 flex flex-col gap-1 text-[11px] font-bold tabular-nums">
                        <div className="text-[#6FD17D]">
                          {opt.riskPercent === 0 ? 'Garanti: ' : 'Tutarsa: '}
                          {formatDeltaSummary(opt.successDeltas)}
                        </div>
                        {opt.riskPercent > 0 && (
                          <div className="text-[#FF8A7A]">
                            Ters teperse: {formatDeltaSummary(opt.failDeltas)}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(rollingOptionId)}
                      data-testid={`choose-meeting-${opt.id}`}
                      onClick={() => handleChooseOption(opt.id)}
                      className={`pixel-btn w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer ${meta.btnClass}`}
                    >
                      Bu Kararı Oyla
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
