import React, { useEffect, useRef, useState } from 'react';
import {
  ACCESSORY_OPTIONS,
  createRandomAppearance,
  DEFAULT_CHARACTER_APPEARANCE,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  OUTFIT_STYLES,
  SKIN_TONES,
} from '../data/characterOptions';
import { DEFAULT_CLUB_IDENTITY } from '../data/clubConfig';
import { drawPixelCharacter, FacingDir } from '../pixel/characterRenderer';
import { PixelDiceIcon, PixelRotateIcon } from '../pixel/HudIcons';
import { CharacterAppearance } from '../types/game';
import { soundFX } from '../utils/sound';

interface CharacterCustomizerProps {
  displayName: string;
  onBack: () => void;
  onComplete: (appearance: CharacterAppearance) => void;
}

type CustomizerTab = 'body' | 'outfit' | 'accessory';

const DIRECTIONS: FacingDir[] = ['sw', 'se', 'ne', 'nw'];

export const CharacterCustomizer: React.FC<CharacterCustomizerProps> = ({
  displayName,
  onBack,
  onComplete,
}) => {
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    ...DEFAULT_CHARACTER_APPEARANCE,
  });
  const [activeTab, setActiveTab] = useState<CustomizerTab>('body');
  const [previewWalking, setPreviewWalking] = useState<boolean>(false);
  const [dirIndex, setDirIndex] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewStateRef = useRef({
    appearance,
    walking: previewWalking,
    facing: DIRECTIONS[0] as FacingDir,
    excitedTimer: 0,
  });

  previewStateRef.current.appearance = appearance;
  previewStateRef.current.walking = previewWalking;
  previewStateRef.current.facing = DIRECTIONS[dirIndex];

  // 60fps crisp pixel-art live character preview loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let timeSec = 0;
    let walkPhase = 0;
    let blinkTimer = 0;
    let nextBlinkIn = 2.4;

    const W = 64;
    const H = 64;

    const render = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      timeSec += dt;

      if (blinkTimer > 0) {
        blinkTimer = Math.max(0, blinkTimer - dt);
      } else {
        nextBlinkIn -= dt;
        if (nextBlinkIn <= 0) {
          blinkTimer = 0.14;
          nextBlinkIn = 2.5 + Math.random() * 2.5;
        }
      }

      const st = previewStateRef.current;
      if (st.excitedTimer > 0) {
        st.excitedTimer = Math.max(0, st.excitedTimer - dt);
      }
      if (st.walking) {
        walkPhase = (walkPhase + dt * 2.4) % 1;
      }

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);

      // Cozy studio spotlight backdrop matching club room warmth
      ctx.fillStyle = '#2B1D18';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#3B2720';
      ctx.fillRect(4, 4, W - 8, H - 18);

      // Isometric wooden studio pedestal tile
      ctx.fillStyle = '#C98E55';
      ctx.beginPath();
      ctx.moveTo(W / 2, 42);
      ctx.lineTo(W / 2 + 20, 50);
      ctx.lineTo(W / 2, 58);
      ctx.lineTo(W / 2 - 20, 50);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6B4229';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw live character at center of pedestal
      drawPixelCharacter(ctx, {
        cx: W / 2,
        cy: 49,
        appearance: st.appearance,
        pose: st.excitedTimer > 0 ? 'excited' : st.walking ? 'walking' : 'idle',
        facing: st.facing,
        walkPhase,
        timeSec,
        isBlinking: blinkTimer > 0,
        excitedTimer: st.excitedTimer,
        showShadow: true,
        isHovered: false,
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateField = <K extends keyof CharacterAppearance>(
    key: K,
    value: CharacterAppearance[K]
  ) => {
    soundFX.playClick();
    setAppearance((prev) => ({ ...prev, [key]: value }));
  };

  const handleRandomize = () => {
    soundFX.playBoost();
    setAppearance(createRandomAppearance());
    previewStateRef.current.excitedTimer = 0.55;
  };

  const handleRotate = () => {
    soundFX.playClick();
    setDirIndex((prev) => (prev + 1) % DIRECTIONS.length);
  };

  const handleEnterRoom = () => {
    soundFX.playWeekAdvance();
    onComplete(appearance);
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#231917] text-[#FBF4E4]">
      {/* Compact Top Bar */}
      <header className="shrink-0 bg-[#32211C] border-b-[3px] border-[#140D0B] px-3 sm:px-5 py-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-[#F2B705] truncate">
              {DEFAULT_CLUB_IDENTITY.university} · {DEFAULT_CLUB_IDENTITY.clubName}
            </p>
            <h1 className="text-base sm:text-xl font-bold text-[#FFFDF5] truncate">
              Başkan {displayName} — Karakterini Tasarla
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBack();
            }}
            className="pixel-btn bg-[#4A332B] text-[#FBF4E4] px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer shrink-0"
          >
            Geri Dön
          </button>
        </div>
      </header>

      {/* Main Responsive Split: Preview + Customization Options */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[310px_1fr] gap-3 sm:gap-5 items-start">
          {/* Left Column: Live Animated Pixel-Art Character Preview */}
          <section
            aria-label="Karakter önizlemesi"
            className="pixel-box bg-[#362520] p-3 sm:p-4 flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#F2B705]">Canlı Önizleme</span>
              <span className="text-xs text-[#D5BE9E] truncate">Başkan {displayName}</span>
            </div>

            <div className="w-40 h-40 sm:w-52 sm:h-52 border-[3px] border-[#140D0B] bg-[#2B1D18] flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                width={64}
                height={64}
                data-testid="customizer-preview-canvas"
                className="w-full h-full pixelated block"
              />
            </div>

            {/* Preview Animation Controls & Randomize Button */}
            <div className="w-full grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setPreviewWalking((w) => !w);
                }}
                aria-pressed={previewWalking}
                className={`pixel-btn min-h-[40px] px-2 py-1 text-xs font-bold cursor-pointer whitespace-nowrap ${
                  previewWalking ? 'bg-[#245791] text-[#FFF8E7]' : 'bg-[#4A332B] text-[#FBF4E4]'
                }`}
              >
                {previewWalking ? 'Durdur' : 'Yürüt'}
              </button>

              <button
                type="button"
                onClick={handleRotate}
                aria-label="Karakteri çevir"
                className="pixel-btn min-h-[40px] px-2 py-1 bg-[#4A332B] text-[#FBF4E4] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <PixelRotateIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Çevir</span>
              </button>

              <button
                type="button"
                onClick={handleRandomize}
                data-testid="randomize-character-btn"
                className="pixel-btn min-h-[40px] px-2 py-1 bg-[#D99404] text-[#1A110F] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <PixelDiceIcon className="w-4 h-4 shrink-0" />
                <span>Rastgele</span>
              </button>
            </div>

            {/* Desktop Primary CTA inside Preview Panel */}
            <button
              type="button"
              onClick={handleEnterRoom}
              data-start="true"
              data-testid="enter-room-btn-desktop"
              className="hidden md:flex pixel-btn w-full min-h-[48px] bg-[#46964B] text-[#FFFDF5] font-bold text-base items-center justify-center cursor-pointer mt-1"
            >
              Kulüp Odasına Gir
            </button>
          </section>

          {/* Right Column: Categorized Customization Controls */}
          <section
            aria-label="Karakter özelleştirme seçenekleri"
            className="pixel-box bg-[#362520] p-3 sm:p-5 flex flex-col gap-4"
          >
            {/* Category Tabs */}
            <div className="grid grid-cols-3 gap-1.5" role="tablist">
              {(
                [
                  { id: 'body', label: 'Ten & Saç' },
                  { id: 'outfit', label: 'Kıyafet' },
                  { id: 'accessory', label: 'Aksesuar' },
                ] as Array<{ id: CustomizerTab; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => {
                    soundFX.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`pixel-btn min-h-[42px] px-2 py-1.5 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#245791] text-[#FFFDF5]'
                      : 'bg-[#4A332B] text-[#D5BE9E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'body' && (
              <div className="flex flex-col gap-4">
                {/* Ten Rengi */}
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#F2B705] mb-2">Ten Rengi</h2>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {SKIN_TONES.map((tone) => {
                      const active = appearance.skinColor === tone.hex;
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => updateField('skinColor', tone.hex)}
                          aria-label={`Ten rengi ${tone.label}`}
                          aria-pressed={active}
                          className={`pixel-btn min-h-[44px] p-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            active ? 'bg-[#245791] ring-2 ring-[#F2B705]' : 'bg-[#2A1D19]'
                          }`}
                        >
                          <span
                            className="w-6 h-4 border-2 border-[#140D0B] block"
                            style={{ backgroundColor: tone.hex }}
                          />
                          <span className="text-[11px] font-bold text-[#FBF4E4] leading-none">
                            {tone.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Saç Stili */}
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#F2B705] mb-2">Saç Stili</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {HAIR_STYLES.map((style) => {
                      const active = appearance.hairStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => updateField('hairStyle', style.id)}
                          aria-pressed={active}
                          className={`pixel-btn min-h-[42px] px-2 py-1.5 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#245791] text-[#FFFDF5] ring-2 ring-[#F2B705]'
                              : 'bg-[#4A332B] text-[#FBF4E4]'
                          }`}
                        >
                          {style.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Saç Rengi */}
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#F2B705] mb-2">Saç Rengi</h2>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {HAIR_COLORS.map((color) => {
                      const active = appearance.hairColor === color.hex;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => updateField('hairColor', color.hex)}
                          aria-label={`Saç rengi ${color.label}`}
                          aria-pressed={active}
                          className={`pixel-btn min-h-[44px] p-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            active ? 'bg-[#245791] ring-2 ring-[#F2B705]' : 'bg-[#2A1D19]'
                          }`}
                        >
                          <span
                            className="w-6 h-4 border-2 border-[#140D0B] block"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="text-[10px] sm:text-[11px] font-bold text-[#FBF4E4] leading-none">
                            {color.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'outfit' && (
              <div className="flex flex-col gap-4">
                {/* Kıyafet Stili */}
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#F2B705] mb-2">
                    Kıyafet Stili
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {OUTFIT_STYLES.map((style) => {
                      const active = appearance.outfitStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => updateField('outfitStyle', style.id)}
                          aria-pressed={active}
                          className={`pixel-btn min-h-[44px] px-2.5 py-2 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#245791] text-[#FFFDF5] ring-2 ring-[#F2B705]'
                              : 'bg-[#4A332B] text-[#FBF4E4]'
                          }`}
                        >
                          {style.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Kıyafet Rengi */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h2 className="text-xs sm:text-sm font-bold text-[#F2B705]">Kıyafet Rengi</h2>
                    {appearance.outfitStyle === 'labcoat' && (
                      <span className="text-[11px] text-[#C8B294]">
                        Önlük içi gömlek rengini değiştirir
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {OUTFIT_COLORS.map((color) => {
                      const active = appearance.outfitColor === color.hex;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => updateField('outfitColor', color.hex)}
                          aria-label={`Kıyafet rengi ${color.label}`}
                          aria-pressed={active}
                          className={`pixel-btn min-h-[44px] p-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            active ? 'bg-[#245791] ring-2 ring-[#F2B705]' : 'bg-[#2A1D19]'
                          }`}
                        >
                          <span
                            className="w-6 h-4 border-2 border-[#140D0B] block"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="text-[10px] sm:text-[11px] font-bold text-[#FBF4E4] leading-none">
                            {color.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'accessory' && (
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-[#F2B705] mb-2">
                  Gözlük & Aksesuar
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ACCESSORY_OPTIONS.map((acc) => {
                    const active = appearance.accessory === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => updateField('accessory', acc.id)}
                        aria-pressed={active}
                        className={`pixel-btn min-h-[46px] px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#245791] text-[#FFFDF5] ring-2 ring-[#F2B705]'
                            : 'bg-[#4A332B] text-[#FBF4E4]'
                        }`}
                      >
                        {acc.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Sticky Bottom Primary Action */}
      <footer className="md:hidden shrink-0 bg-[#32211C] border-t-[3px] border-[#140D0B] p-2.5">
        <button
          type="button"
          onClick={handleEnterRoom}
          data-testid="enter-room-btn-mobile"
          className="pixel-btn w-full min-h-[46px] bg-[#46964B] text-[#FFFDF5] font-bold text-base cursor-pointer"
        >
          Kulüp Odasına Gir
        </button>
      </footer>
    </div>
  );
};
