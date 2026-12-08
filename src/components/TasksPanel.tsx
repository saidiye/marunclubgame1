import React, { useState } from 'react';
import { CLUB_EVENTS, PARTNER_PROPOSAL_BY_ID } from '../data/eventsData';
import { SECRETARIAT_TASK_BY_ID } from '../data/tasksData';
import { isExamWeek } from '../game/calendar';
import { computeRoomMultipliers } from '../game/economy';
import { getPendingBadges, getRoomQualityBonus } from '../game/stage4Logic';
import {
  PixelCoinIcon,
  PixelEnergyIcon,
  PixelExamIcon,
  PixelReputationIcon,
  PixelTrophyIcon,
} from '../pixel/HudIcons';
import { FloatingTextItem, GameState } from '../types/game';
import { soundFX } from '../utils/sound';

type TasksSubTab = 'secretariat' | 'events' | 'proposals';

interface TasksPanelProps {
  game: GameState;
  floatingTexts: FloatingTextItem[];
  statusBanner: string | null;
  onDismissBanner: () => void;
  onCompleteTask: (taskId: string) => void;
  onHostEvent: (eventId: string) => void;
  onRespondProposal: (proposalId: string, action: 'accept' | 'reject') => void;
}

export const TasksPanel: React.FC<TasksPanelProps> = ({
  game,
  floatingTexts,
  statusBanner,
  onDismissBanner,
  onCompleteTask,
  onHostEvent,
  onRespondProposal,
}) => {
  const [subTab, setSubTab] = useState<TasksSubTab>('secretariat');

  const badges = getPendingBadges(game);
  const examWeek = isExamWeek(game.week);
  const roomQuality = getRoomQualityBonus(game.furniture);
  const roomMultipliers = computeRoomMultipliers(game.furniture);

  const subTabs: Array<{
    id: TasksSubTab;
    label: string;
    mobileLabel: string;
    count?: number;
  }> = [
    { id: 'secretariat', label: 'Sekreterlik', mobileLabel: 'Sekreterlik', count: badges.pendingSecretariat },
    { id: 'events', label: 'Etkinlik & Seminer', mobileLabel: 'Etkinlik', },
    { id: 'proposals', label: 'Kulüp Teklifleri', mobileLabel: 'Teklifler', count: badges.pendingProposals },
  ];

  return (
    <section
      aria-label="Görevler ve Etkinlikler"
      data-testid="tasks-panel"
      className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#231917]"
    >
      {/* Floating (+/-) Pixel Delta Overlay */}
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

      {/* Header & 3 Pixel Sub-Tabs */}
      <div className="shrink-0 bg-[#2C1E19] border-b-2 border-[#140D0B] px-2.5 sm:px-4 py-2">
        <div className="max-w-5xl mx-auto flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#FFF8E7]">
                Kulüp Görevleri & Organizasyon Masası
              </h2>
              <p className="text-[11px] sm:text-xs text-[#C8B294]">
                Hafta {game.week} gündemi · Acil evrakları bitir, etkinlik düzenle, ortaklık kur
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold">
              {roomMultipliers.scoreMultiplierPct > 0 && (
                <div className="bg-[#231917] border-2 border-[#140D0B] px-2.5 py-1 text-[#F2B705] tabular-nums">
                  Oda: +%{roomMultipliers.scoreMultiplierPct} Skor · +%{roomMultipliers.reputationMultiplierPct} İtibar
                </div>
              )}
              <div className="flex items-center gap-1.5 bg-[#231917] border-2 border-[#140D0B] px-2.5 py-1">
                <PixelEnergyIcon className="w-4 h-4 shrink-0" />
                <span className="text-[#7DD3FC] tabular-nums">
                  {game.resources.energy}/{game.resources.maxEnergy}
                </span>
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Görev alt sekmeleri"
            className="grid grid-cols-3 gap-1.5"
          >
            {subTabs.map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`tasks-subtab-${tab.id}`}
                  onClick={() => {
                    soundFX.playClick();
                    setSubTab(tab.id);
                  }}
                  className={`pixel-btn relative min-h-[40px] px-1.5 sm:px-2 py-1.5 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#245791] text-[#FFFDF5]'
                      : 'bg-[#422D26] text-[#DFC8A6] hover:bg-[#4F362E]'
                  }`}
                >
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      data-testid={`subtab-badge-${tab.id}`}
                      className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-[#C84B31] border border-[#140D0B] text-[10px] font-bold text-[#FFFDF5] leading-none shrink-0"
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Status Feedback Banner */}
      {statusBanner && (
        <div
          role="status"
          data-testid="tasks-status-banner"
          className="shrink-0 bg-[#254A2A] border-b-2 border-[#140D0B] px-3 py-1.5"
        >
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#E6FFE9] leading-snug">
              {statusBanner}
            </span>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Bildirimi kapat"
              className="text-xs font-bold text-[#B8E6BE] hover:text-white px-1.5 cursor-pointer shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-4 py-3">
        <div className="max-w-5xl mx-auto pb-2">
          {/* A) SEKRETERLİK BİRİMİ */}
          {subTab === 'secretariat' && (
            <div className="flex flex-col gap-2.5" data-testid="secretariat-list">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {game.weeklyBoard.tasks.map((inst) => {
                  const def = SECRETARIAT_TASK_BY_ID[inst.taskId];
                  if (!def) return null;

                  const lowEnergy = game.resources.energy < def.energyCost;
                  const lowBudget = game.resources.budget < def.budgetCost;
                  const disabled = inst.completed || lowEnergy || lowBudget;

                  return (
                    <article
                      key={def.id}
                      data-testid={`task-card-${def.id}`}
                      className={`pixel-box p-3 flex flex-col justify-between gap-2.5 ${
                        inst.completed
                          ? 'bg-[#253326] opacity-85'
                          : def.urgent
                            ? 'bg-[#3A2420] border-[#C84B31]'
                            : 'bg-[#362520]'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#FFF8E7] leading-snug">
                            {def.title}
                          </h3>
                          {inst.completed ? (
                            <span className="shrink-0 bg-[#2E6B33] border-2 border-[#140D0B] px-2 py-0.5 text-[10px] font-bold text-[#E6FFE9]">
                              Tamamlandı
                            </span>
                          ) : def.urgent ? (
                            <span className="shrink-0 bg-[#9E2E22] border-2 border-[#140D0B] px-2 py-0.5 text-[10px] font-bold text-[#FFE8E4] whitespace-nowrap">
                              Bu hafta bitmeli
                            </span>
                          ) : (
                            <span className="shrink-0 bg-[#261915] border border-[#140D0B] px-2 py-0.5 text-[10px] font-bold text-[#C8B294]">
                              Sekreterlik
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#DFC8A6] leading-snug">{def.description}</p>

                        {def.urgent && !inst.completed && (
                          <p className="text-[11px] font-bold text-[#FF9B8C]">
                            Uyarı: Hafta atlanırsa -{def.missedRepPenalty}% İtibar kesilir.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#231713] flex-wrap">
                        <div className="flex flex-col gap-1 text-[11px] font-bold tabular-nums">
                          <div className="flex items-center gap-2 text-[#7DD3FC]">
                            <span>-{def.energyCost} Enerji</span>
                            {def.budgetCost > 0 && (
                              <span className="text-[#FF8A7A]">-{def.budgetCost}₺</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[#F2B705]">+{def.rewards.score} Skor</span>
                            {def.rewards.reputation && (
                              <span className="text-[#FF8A7A]">
                                +{def.rewards.reputation}% İtibar
                              </span>
                            )}
                            {def.rewards.budget && (
                              <span className="text-[#6FD17D]">+{def.rewards.budget}₺</span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={disabled}
                          data-testid={`complete-task-btn-${def.id}`}
                          onClick={() => onCompleteTask(def.id)}
                          className={`pixel-btn min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                            inst.completed
                              ? 'bg-[#2E5E32] text-[#D7F7DA]'
                              : lowEnergy || lowBudget
                                ? 'bg-[#4A332B] text-[#B89F84]'
                                : 'bg-[#46964B] text-[#FFFDF5]'
                          }`}
                        >
                          {inst.completed
                            ? 'Yapıldı'
                            : lowEnergy
                              ? 'Enerji Yetersiz'
                              : lowBudget
                                ? 'Bütçe Yetersiz'
                                : 'Görevi Yap'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* B) ETKİNLİK & SEMİNER PLANLA */}
          {subTab === 'events' && (
            <div className="flex flex-col gap-2.5" data-testid="events-list">
              {/* Quality & Exam Risk Context Bar */}
              <div className="pixel-box bg-[#2C1E19] p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-wrap text-xs">
                  <span className="font-bold text-[#F2B705]">
                    Oda Bonusu: +{roomQuality.likeabilityBonus}% Beğeni
                  </span>
                  <span className="font-bold text-[#7DD3FC]">
                    Aktif Çarpan: +%{roomMultipliers.scoreMultiplierPct} Skor · +%{roomMultipliers.reputationMultiplierPct} İtibar
                  </span>
                  <span className="text-[#C8B294]">
                    (İtibar: %{game.resources.reputation})
                  </span>
                </div>
                {examWeek && (
                  <div
                    data-testid="exam-week-risk-warning"
                    className="flex items-center gap-1.5 bg-[#7A2A1D] border-2 border-[#140D0B] px-2.5 py-1 text-[11px] font-bold text-[#FFE8E4]"
                  >
                    <PixelExamIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Sınav Haftası: Büyük etkinliklerde katılım daha riskli!</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {CLUB_EVENTS.map((ev) => {
                  const alreadyHosted = game.weeklyBoard.hostedEventIdsThisWeek.includes(ev.id);
                  const lowEnergy = game.resources.energy < ev.energyCost;
                  const lowBudget = game.resources.budget < ev.budgetCost;
                  const disabled = alreadyHosted || lowEnergy || lowBudget;

                  return (
                    <article
                      key={ev.id}
                      data-testid={`event-card-${ev.id}`}
                      className={`pixel-box p-3 flex flex-col justify-between gap-2.5 ${
                        alreadyHosted ? 'bg-[#253326] opacity-85' : 'bg-[#362520]'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#FFF8E7] leading-snug">
                            {ev.title}
                          </h3>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="bg-[#245791] border border-[#140D0B] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF5]">
                              {ev.category}
                            </span>
                            {ev.isMajor && examWeek && (
                              <span className="bg-[#9E2E22] border border-[#140D0B] px-1.5 py-0.5 text-[10px] font-bold text-[#FFE8E4]">
                                Sınav Riski
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#DFC8A6] leading-snug">{ev.description}</p>

                        <div className="flex items-center gap-3 flex-wrap text-[11px] font-bold text-[#C8B294] pt-0.5">
                          <span className="flex items-center gap-1 text-[#F2B705]">
                            <PixelTrophyIcon className="w-3.5 h-3.5" />
                            ~{ev.baseScore} Skor
                          </span>
                          <span className="flex items-center gap-1 text-[#FF8A7A]">
                            <PixelReputationIcon className="w-3.5 h-3.5" />
                            ~+{ev.baseReputation}% İtibar
                          </span>
                          <span className="flex items-center gap-1 text-[#6FD17D]">
                            <PixelCoinIcon className="w-3.5 h-3.5" />
                            Sponsor: {ev.sponsorPotential}₺’ye kadar
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#231713]">
                        <div className="text-[11px] sm:text-xs font-bold tabular-nums flex items-center gap-2.5 flex-wrap">
                          <span className="text-[#7DD3FC]">-{ev.energyCost} Enerji</span>
                          <span className={lowBudget ? 'text-[#FF6B5A]' : 'text-[#FF8A7A]'}>
                            Ön Bütçe: -{ev.budgetCost}₺
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={disabled}
                          data-testid={`host-event-btn-${ev.id}`}
                          onClick={() => onHostEvent(ev.id)}
                          className={`pixel-btn min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                            alreadyHosted
                              ? 'bg-[#2E5E32] text-[#D7F7DA]'
                              : lowEnergy || lowBudget
                                ? 'bg-[#4A332B] text-[#B89F84]'
                                : 'bg-[#D99404] text-[#1A110F]'
                          }`}
                        >
                          {alreadyHosted
                            ? 'Bu Hafta Yapıldı'
                            : lowEnergy
                              ? 'Enerji Yetersiz'
                              : lowBudget
                                ? 'Bütçe Yetersiz'
                                : 'Düzenle'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* C) DİĞER KULÜPLERDEN TEKLİFLER */}
          {subTab === 'proposals' && (
            <div className="flex flex-col gap-2.5" data-testid="proposals-list">
              {game.weeklyBoard.proposals.map((inst) => {
                const def = PARTNER_PROPOSAL_BY_ID[inst.proposalId];
                if (!def) return null;

                const isPending = inst.status === 'pending';
                const lowEnergy = game.resources.energy < def.energyCost;
                const lowBudget = game.resources.budget < def.budgetCost;

                return (
                  <article
                    key={def.id}
                    data-testid={`proposal-card-${def.id}`}
                    className={`pixel-box p-3.5 flex flex-col gap-2.5 ${
                      inst.status === 'accepted'
                        ? 'bg-[#253326]'
                        : inst.status === 'rejected'
                          ? 'bg-[#2A1F1D] opacity-75'
                          : 'bg-[#362520]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <p className="text-[11px] font-bold text-[#7DD3FC]">{def.partnerClub}</p>
                        <h3 className="text-sm sm:text-base font-bold text-[#FFF8E7] leading-snug mt-0.5">
                          {def.title}
                        </h3>
                      </div>
                      {inst.status === 'accepted' && (
                        <span className="bg-[#2E6B33] border-2 border-[#140D0B] px-2 py-0.5 text-[11px] font-bold text-[#E6FFE9]">
                          Kabul Edildi
                        </span>
                      )}
                      {inst.status === 'rejected' && (
                        <span className="bg-[#4A332B] border-2 border-[#140D0B] px-2 py-0.5 text-[11px] font-bold text-[#C8B294]">
                          Reddedildi
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-[#DFC8A6] leading-snug">
                      {def.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#231713] flex-wrap">
                      <div className="flex flex-col gap-1 text-[11px] sm:text-xs font-bold tabular-nums">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[#7DD3FC]">Maliyet: -{def.energyCost} Enerji</span>
                          <span className="text-[#FF8A7A]">-{def.budgetCost}₺</span>
                        </div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-[#F2B705]">+{def.rewardScore} Skor</span>
                          <span className="text-[#FF8A7A]">+{def.rewardReputation}% İtibar</span>
                          {def.rewardBudget && (
                            <span className="text-[#6FD17D]">+{def.rewardBudget}₺ Katkı</span>
                          )}
                        </div>
                      </div>

                      {isPending && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            data-testid={`reject-proposal-btn-${def.id}`}
                            onClick={() => onRespondProposal(def.id, 'reject')}
                            className="pixel-btn min-h-[38px] px-3 py-1.5 bg-[#5C2B25] text-[#FFE8E4] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                          >
                            Reddet
                          </button>
                          <button
                            type="button"
                            disabled={lowEnergy || lowBudget}
                            data-testid={`accept-proposal-btn-${def.id}`}
                            onClick={() => onRespondProposal(def.id, 'accept')}
                            className={`pixel-btn min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed ${
                              lowEnergy || lowBudget
                                ? 'bg-[#4A332B] text-[#B89F84]'
                                : 'bg-[#46964B] text-[#FFFDF5]'
                            }`}
                          >
                            {lowEnergy
                              ? 'Enerji Yetersiz'
                              : lowBudget
                                ? 'Bütçe Yetersiz'
                                : 'Kabul Et'}
                          </button>
                        </div>
                      )}
                    </div>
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
