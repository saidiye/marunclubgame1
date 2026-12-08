import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeActivityReportOutcome,
  evaluateReportLineHit,
  generateReportLines,
  REPORT_TOTAL_LINES,
  ReportLineSpec,
} from '../game/miniGamesLogic';
import { MarmaraPixelLogo } from '../pixel/MarmaraLogo';
import { ActivityReportOutcome, FurnitureItem } from '../types/game';
import { soundFX } from '../utils/sound';

interface ActivityReportMiniGameProps {
  meetingTitle: string;
  week: number;
  presidentName: string;
  furniture: FurnitureItem[];
  roomLevel?: number;
  onComplete: (outcome: ActivityReportOutcome) => void;
}

type LineStatus = 'pending' | 'clean' | 'scribbled';

const MAX_SWEEPS_PER_LINE = 4;

export const ActivityReportMiniGame: React.FC<ActivityReportMiniGameProps> = ({
  meetingTitle,
  week,
  presidentName,
  furniture,
  roomLevel,
  onComplete,
}) => {
  const lines = useMemo<ReportLineSpec[]>(() => generateReportLines(), []);
  const [lineStatuses, setLineStatuses] = useState<LineStatus[]>(() =>
    Array.from({ length: REPORT_TOTAL_LINES }, () => 'pending')
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [outcome, setOutcome] = useState<ActivityReportOutcome | null>(null);

  // Ref-driven 60fps cursor animation (zero 60Hz React state updates)
  const cursorPosRef = useRef<number>(0.08);
  const cursorDirRef = useRef<number>(1);
  const sweepsRef = useRef<number>(0);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);
  const statusesRef = useRef<LineStatus[]>(lineStatuses);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    statusesRef.current = lineStatuses;
  }, [lineStatuses]);

  const finishReport = useCallback(
    (finalStatuses: LineStatus[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const hits = finalStatuses.filter((s) => s === 'clean').length;
      const misses = finalStatuses.filter((s) => s === 'scribbled').length;
      const computed = computeActivityReportOutcome(hits, misses, furniture, roomLevel);
      soundFX.playStampThud();
      setOutcome(computed);
    },
    [furniture, roomLevel]
  );

  const commitLine = useCallback(
    (isHit: boolean, reasonLabel?: string) => {
      if (finishedRef.current) return;
      const idx = activeIndexRef.current;
      if (idx >= lines.length) return;

      if (isHit) {
        soundFX.playTypewriterTick();
        setFeedback({ text: 'Temiz paragraf yazıldı!', ok: true });
      } else {
        soundFX.playScribbleError();
        setFeedback({
          text: reasonLabel ?? 'Zamanlama kaçtı — mürekkep dağıldı!',
          ok: false,
        });
      }

      const nextStatuses = [...statusesRef.current];
      nextStatuses[idx] = isHit ? 'clean' : 'scribbled';
      statusesRef.current = nextStatuses;
      setLineStatuses(nextStatuses);

      const nextIdx = idx + 1;
      if (nextIdx >= lines.length) {
        setActiveIndex(lines.length);
        finishReport(nextStatuses);
      } else {
        cursorPosRef.current = nextIdx % 2 === 0 ? 0.06 : 0.94;
        cursorDirRef.current = nextIdx % 2 === 0 ? 1 : -1;
        sweepsRef.current = 0;
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    },
    [finishReport, lines.length]
  );

  const handleTriggerStamp = useCallback(() => {
    if (finishedRef.current) return;
    const idx = activeIndexRef.current;
    const line = lines[idx];
    if (!line) return;
    const hit = evaluateReportLineHit(
      cursorPosRef.current,
      line.targetCenter,
      line.targetHalfWidth
    );
    commitLine(hit);
  }, [commitLine, lines]);

  // 60 FPS timing bar loop with clamped dt
  useEffect(() => {
    if (outcome) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const idx = activeIndexRef.current;
      const line = lines[idx];
      if (!finishedRef.current && line) {
        let pos = cursorPosRef.current + cursorDirRef.current * line.speed * dt;
        if (pos >= 1) {
          pos = 1 - (pos - 1);
          cursorDirRef.current = -1;
          sweepsRef.current += 1;
        } else if (pos <= 0) {
          pos = -pos;
          cursorDirRef.current = 1;
          sweepsRef.current += 1;
        }
        cursorPosRef.current = Math.max(0, Math.min(1, pos));

        if (cursorElRef.current) {
          cursorElRef.current.style.left = `${(cursorPosRef.current * 100).toFixed(2)}%`;
        }

        if (sweepsRef.current >= MAX_SWEEPS_PER_LINE) {
          commitLine(false, 'Süre doldu — satır karalandı!');
        }
      }

      if (!finishedRef.current) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [commitLine, lines, outcome]);

  // Keyboard Space / Enter support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        if (outcome) {
          onComplete(outcome);
        } else {
          handleTriggerStamp();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTriggerStamp, onComplete, outcome]);

  const completedCount = lineStatuses.filter((s) => s !== 'pending').length;
  const scribbleCount = lineStatuses.filter((s) => s === 'scribbled').length;
  const liveErrorPct =
    completedCount > 0 ? Math.round((scribbleCount / lines.length) * 100) : 0;

  const stampToneClass =
    outcome?.tier === 'perfect'
      ? 'border-[#1E6B38] text-[#1E6B38] bg-[#E6F8EC]/90'
      : outcome?.tier === 'decent'
        ? 'border-[#B45309] text-[#B45309] bg-[#FEF3C7]/90'
        : 'border-[#B83223] text-[#B83223] bg-[#FEE2E2]/90';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-report-title"
      data-testid="activity-report-modal"
      data-phase={outcome ? 'complete' : 'writing'}
      data-line={Math.min(activeIndex + 1, lines.length)}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#120B09]/88 overflow-y-auto"
    >
      <div className="pixel-box bg-[#4A3022] w-full max-w-lg max-h-[94dvh] overflow-y-auto p-3 sm:p-4 my-auto flex flex-col gap-2.5">
        {/* Clipboard Metal Clip Header */}
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="min-w-0">
            <span className="inline-block bg-[#245791] text-[#FFFDF5] border-2 border-[#140D0B] px-2 py-0.5 text-[11px] font-bold">
              TOPLANTI SONRASI RESMİ EVRAK
            </span>
            <h2
              id="activity-report-title"
              className="text-base sm:text-lg font-bold text-[#FFF8E7] leading-tight mt-1"
            >
              Danışman Hocaya Faaliyet Raporu
            </h2>
          </div>
          <div className="shrink-0 flex items-center gap-1.5">
            <div className="bg-[#261915] border-2 border-[#140D0B] px-2 py-1 text-center">
              <span className="block text-[9px] text-[#C8B294] leading-none">SATIR</span>
              <span className="font-pixel text-xs font-bold text-[#F2B705] tabular-nums">
                {Math.min(completedCount, lines.length)}/{lines.length}
              </span>
            </div>
            <div className="bg-[#261915] border-2 border-[#140D0B] px-2 py-1 text-center">
              <span className="block text-[9px] text-[#C8B294] leading-none">HATA</span>
              <span
                data-testid="report-error-pct"
                className={`font-pixel text-xs font-bold tabular-nums ${
                  liveErrorPct === 0
                    ? 'text-[#6FD17D]'
                    : liveErrorPct <= 35
                      ? 'text-[#F2B705]'
                      : 'text-[#FF8A7A]'
                }`}
              >
                %{outcome ? outcome.errorPercent : liveErrorPct}
              </span>
            </div>
          </div>
        </div>

        {/* Official Marmara Paper Sheet */}
        <div
          className="relative pixel-box-cream text-[#1F1714] p-3 sm:p-4 flex flex-col gap-2"
          onClick={!outcome ? handleTriggerStamp : undefined}
        >
          {/* Official Paper Header */}
          <div className="flex items-center gap-2.5 pb-2 border-b-2 border-[#C7B391]">
            <MarmaraPixelLogo className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="text-[10px] sm:text-[11px] font-bold tracking-wide text-[#0F3169] uppercase">
                T.C. Marmara Üniversitesi · Fizik Eğitim Kulübü
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1A110F] truncate">
                Konu: {meetingTitle}
              </p>
              <p className="text-[10px] text-[#6B5647]">
                Hafta {week} · Hazırlayan: Başkan {presidentName}
              </p>
            </div>
          </div>

          {/* 6 Interactive Report Lines */}
          <div className="flex flex-col gap-1.5">
            {lines.map((line, idx) => {
              const status = lineStatuses[idx];
              const isActive = !outcome && idx === activeIndex;
              const targetLeftPct = (line.targetCenter - line.targetHalfWidth) * 100;
              const targetWidthPct = line.targetHalfWidth * 2 * 100;

              return (
                <div
                  key={line.id}
                  data-testid={`report-line-${idx + 1}`}
                  data-status={status}
                  className={`px-2.5 py-1.5 border-2 transition-colors ${
                    isActive
                      ? 'bg-[#FFFDF5] border-[#245791] shadow-[0_0_0_2px_rgba(36,87,145,0.22)]'
                      : status === 'clean'
                        ? 'bg-[#EEF7EE] border-[#86BA8A]'
                        : status === 'scribbled'
                          ? 'bg-[#FDECE9] border-[#D98276]'
                          : 'bg-[#F5EBD4] border-[#DAC7A4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[10px] font-bold text-[#5C4438]">
                      {line.sectionLabel}
                    </span>
                    {status === 'clean' && (
                      <span className="text-[10px] font-bold text-[#1E6B38]">
                        ✓ Temiz
                      </span>
                    )}
                    {status === 'scribbled' && (
                      <span className="text-[10px] font-bold text-[#B83223]">
                        ✗ Karalama
                      </span>
                    )}
                    {isActive && (
                      <span className="text-[10px] font-bold text-[#245791]">
                        Yeşil alanda bas!
                      </span>
                    )}
                  </div>

                  {status === 'clean' ? (
                    <p className="text-[11px] sm:text-xs font-medium text-[#162742] leading-snug">
                      {line.cleanText}
                    </p>
                  ) : status === 'scribbled' ? (
                    <div className="relative">
                      <p className="text-[11px] sm:text-xs text-[#9E2A20] line-through decoration-2 leading-snug">
                        {line.scribbleText}
                      </p>
                    </div>
                  ) : isActive ? (
                    <div className="pt-1 pb-0.5 select-none">
                      <div className="relative w-full h-6 bg-[#E7D8B8] border-2 border-[#2B1C17] overflow-hidden">
                        {/* Subtle pixel paper dots */}
                        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#C8B592]" />
                        {/* Green target timing zone */}
                        <div
                          style={{
                            left: `${targetLeftPct}%`,
                            width: `${targetWidthPct}%`,
                          }}
                          className="absolute inset-y-0 bg-[#46A856] border-x-2 border-[#164A22]"
                        >
                          <div className="absolute inset-y-1 left-1/2 w-[2px] -translate-x-1/2 bg-[#D9FBE0]" />
                        </div>
                        {/* Moving 60fps pixel fountain pen cursor */}
                        <div
                          ref={cursorElRef}
                          style={{ left: '8%' }}
                          className="absolute top-0 bottom-0 w-2.5 -translate-x-1/2 bg-[#140D0B] border-x border-[#F2B705] shadow-[0_0_0_1px_#FFFDF5]"
                        >
                          <div className="w-full h-2 bg-[#F2B705]" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-3 flex items-center">
                      <div className="w-full border-b-2 border-dotted border-[#CBB794]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Official Pixel Ink Stamp on Completion */}
          {outcome && (
            <div
              data-testid="report-official-stamp"
              className={`mt-1 self-end px-3 py-1 border-[3px] font-pixel text-xs sm:text-sm font-bold tracking-wider -rotate-2 ${stampToneClass}`}
            >
              ★ {outcome.stampText} ★
            </div>
          )}
        </div>

        {/* Live Feedback Strip or Final Advisor Evaluation */}
        {!outcome ? (
          <div className="flex flex-col gap-2">
            <div className="min-h-[22px] flex items-center justify-between gap-2 px-1 text-xs">
              <span
                className={`font-bold ${
                  feedback
                    ? feedback.ok
                      ? 'text-[#6FD17D]'
                      : 'text-[#FF8A7A]'
                    : 'text-[#DFC8A6]'
                }`}
              >
                {feedback
                  ? feedback.text
                  : 'İmleç yeşil alandayken dokun veya Boşluk tuşuna bas!'}
              </span>
            </div>

            <button
              type="button"
              data-testid="report-stamp-btn"
              onClick={handleTriggerStamp}
              className="pixel-btn w-full min-h-[50px] bg-[#46964B] hover:bg-[#52AB57] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer select-none"
            >
              Satırı Yaz / Mühürle (Boşluk)
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="bg-[#261915] border-2 border-[#140D0B] p-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  data-testid="report-quality-tier"
                  className={`px-2.5 py-0.5 border-2 border-[#140D0B] text-xs font-bold ${
                    outcome.tier === 'perfect'
                      ? 'bg-[#46964B] text-[#FFFDF5]'
                      : outcome.tier === 'decent'
                        ? 'bg-[#D97706] text-[#FFFDF5]'
                        : 'bg-[#B83223] text-[#FFFDF5]'
                  }`}
                >
                  {outcome.tierTitle}
                </span>
                <span className="font-pixel text-xs text-[#DFC8A6] tabular-nums">
                  {outcome.hits}/{outcome.totalLines} Temiz · %{outcome.errorPercent} Hata
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#EFE1C6] leading-snug">
                {outcome.advisorComment}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-[#1C120F] border-2 border-[#140D0B] p-1.5 text-center">
                  <span className="block text-[10px] text-[#C8B294]">Danışman Skoru</span>
                  <span className="font-pixel text-sm font-bold text-[#F2B705] tabular-nums">
                    {(outcome.deltas.score ?? 0) > 0 ? `+${outcome.deltas.score}` : outcome.deltas.score ?? 0}
                    {outcome.bonusScore > 0 ? ` (+${outcome.bonusScore} oda)` : ''}
                  </span>
                </div>
                <div className="bg-[#1C120F] border-2 border-[#140D0B] p-1.5 text-center">
                  <span className="block text-[10px] text-[#C8B294]">İtibar Etkisi</span>
                  <span
                    className={`font-pixel text-sm font-bold tabular-nums ${
                      (outcome.deltas.reputation ?? 0) >= 0 ? 'text-[#7DD3FC]' : 'text-[#FF8A7A]'
                    }`}
                  >
                    {(outcome.deltas.reputation ?? 0) > 0
                      ? `+${outcome.deltas.reputation}%`
                      : `${outcome.deltas.reputation ?? 0}%`}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="report-finish-btn"
              onClick={() => onComplete(outcome)}
              className="pixel-btn w-full min-h-[48px] bg-[#245791] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer"
            >
              Danışman Hocaya Gönder & Devam Et
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
