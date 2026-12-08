import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_CLUB_IDENTITY } from '../data/clubConfig';
import { PixelSoundIcon } from '../pixel/HudIcons';
import { MarmaraPixelLogo } from '../pixel/MarmaraLogo';
import { AuthOutcome, storageService } from '../services/storageService';
import { soundFX } from '../utils/sound';

interface LoginScreenProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAuthResolved: (outcome: Extract<AuthOutcome, { status: 'existing' | 'new' }>) => void;
}

/**
 * Lightweight animated retro pixel-art backdrop for the Login Screen
 * (warm physics blackboard constellations, drifting chalk atoms & golden stars).
 */
const LoginBackdropCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const W = 240;
    const H = 150;

    const particles = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 37) % W,
      y: (i * 23) % H,
      speed: 2 + (i % 3) * 1.4,
      size: i % 4 === 0 ? 2 : 1,
      gold: i % 3 === 0,
    }));

    const draw = (ts: number) => {
      const t = ts / 1000;
      ctx.imageSmoothingEnabled = false;

      // Deep retro study mahogany + physics night sky
      ctx.fillStyle = '#231917';
      ctx.fillRect(0, 0, W, H);

      // Subtle dither grid
      ctx.fillStyle = '#2A1E1B';
      for (let gx = 0; gx < W; gx += 16) {
        for (let gy = 0; gy < H; gy += 16) {
          if (((gx + gy) / 16) % 2 === 0) {
            ctx.fillRect(gx, gy, 8, 8);
          }
        }
      }

      // Drifting pixel sparkles / orbital particles
      for (const p of particles) {
        const y = (p.y - t * p.speed + H * 10) % H;
        const twinkle = Math.sin(t * 2.5 + p.x) > 0.2 ? 0.65 : 0.22;
        ctx.fillStyle = p.gold
          ? `rgba(242, 183, 5, ${twinkle})`
          : `rgba(125, 211, 252, ${twinkle * 0.7})`;
        ctx.fillRect(Math.round(p.x), Math.round(y), p.size, p.size);
      }

      // Subtle pixel pendulum swinging gently on left
      const pivotX = 30;
      const pivotY = 12;
      const angle = Math.sin(t * 1.6) * 0.35;
      const bobX = pivotX + Math.sin(angle) * 32;
      const bobY = pivotY + Math.cos(angle) * 32;
      ctx.strokeStyle = 'rgba(235, 217, 183, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();
      ctx.fillStyle = 'rgba(242, 183, 5, 0.28)';
      ctx.fillRect(Math.round(bobX - 2), Math.round(bobY - 2), 5, 5);

      // Subtle orbiting pixel atom on right
      const ax = 208;
      const ay = 34;
      ctx.fillStyle = 'rgba(242, 183, 5, 0.32)';
      ctx.fillRect(ax - 2, ay - 2, 4, 4);
      for (let e = 0; e < 3; e++) {
        const a = t * 1.4 + (e * Math.PI * 2) / 3;
        const ex = ax + Math.cos(a) * 14;
        const ey = ay + Math.sin(a) * 8;
        ctx.fillStyle = 'rgba(125, 211, 252, 0.38)';
        ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={150}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full object-cover pixelated pointer-events-none"
    />
  );
};

export const LoginScreen: React.FC<LoginScreenProps> = ({
  soundEnabled,
  onToggleSound,
  onAuthResolved,
}) => {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedProfiles] = useState(() => storageService.listSavedProfiles());

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(digitsOnly);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const outcome = await storageService.authenticateAsync(username, pin);

      if (outcome.status === 'invalid' || outcome.status === 'wrong_pin') {
        soundFX.playTabLocked();
        setErrorMsg(outcome.message);
        return;
      }

      soundFX.playWeekAdvance();
      setErrorMsg(null);
      onAuthResolved(outcome);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-y-auto bg-[#231917] text-[#FBF4E4] flex flex-col">
      <LoginBackdropCanvas />

      {/* Top right sound utility button */}
      <div className="relative z-10 flex justify-end p-3 sm:p-4 shrink-0">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
          aria-pressed={soundEnabled}
          className="pixel-btn min-w-[40px] min-h-[40px] bg-[#4A332B] flex items-center justify-center cursor-pointer"
        >
          <PixelSoundIcon className="w-5 h-5" muted={!soundEnabled} />
        </button>
      </div>

      {/* Centered Login & Club Crest Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 pb-6 sm:px-6">
        <div className="w-full max-w-[440px] flex flex-col items-center gap-4">
          {/* Pixel-Art Marmara Physics Club Title Emblem */}
          <div className="text-center flex flex-col items-center gap-2">
            <div className="pixel-box bg-[#1D4E89] px-3.5 py-2.5 flex items-center gap-3">
              <MarmaraPixelLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
              <div className="text-left leading-tight">
                <p className="text-[11px] sm:text-xs font-bold text-[#F2B705] tracking-wide">
                  {DEFAULT_CLUB_IDENTITY.university}
                </p>
                <h1 className="text-lg sm:text-2xl font-bold text-[#FFFDF5] pixel-text-shadow">
                  {DEFAULT_CLUB_IDENTITY.clubName}
                </h1>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#DFC8A6] max-w-sm">
              {DEFAULT_CLUB_IDENTITY.campus} · Kulüp Odası Yönetim Simülatörü
            </p>
          </div>

          {/* Retro Login Form Panel */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="pixel-box bg-[#362520] w-full p-4 sm:p-6 flex flex-col gap-4"
          >
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#FFF8E7]">
                Üye Girişi / Yeni Kayıt
              </h2>
              <p className="text-xs text-[#C8B294] mt-0.5">
                Kayıtlıysan kaldığın haftadan devam et, yeniysen kendi başkanını tasarla!
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-username"
                className="text-xs sm:text-sm font-bold text-[#FBF2DC]"
              >
                Kullanıcı Adı
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                maxLength={18}
                placeholder="Örn: Elif, Mert, KuantumCan"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-full min-h-[44px] bg-[#231917] border-[3px] border-[#140D0B] px-3 py-2 text-sm sm:text-base text-[#FFFDF5] placeholder:text-[#8E7563] focus:outline-none focus:border-[#F2B705]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-pin" className="text-xs sm:text-sm font-bold text-[#FBF2DC]">
                4 Haneli PIN
              </label>
              <input
                id="login-pin"
                name="pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="current-password"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={handlePinChange}
                className="w-full min-h-[44px] bg-[#231917] border-[3px] border-[#140D0B] px-3 py-2 text-base tracking-[0.45em] font-bold text-[#F2B705] placeholder:text-[#8E7563] placeholder:tracking-normal focus:outline-none focus:border-[#F2B705] tabular-nums"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                data-testid="login-error"
                className="bg-[#6B221B] border-2 border-[#140D0B] px-3 py-2 text-xs sm:text-sm text-[#FFE5E0] font-medium"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              data-start="true"
              data-testid="login-submit-btn"
              className="pixel-btn w-full min-h-[48px] bg-[#46964B] text-[#FFFDF5] font-bold text-base cursor-pointer mt-1 disabled:opacity-65"
            >
              {isSubmitting ? 'Giriş Yapılıyor...' : 'Giriş Yap / Devam Et'}
            </button>

            {savedProfiles.length > 0 && (
              <div className="pt-2 border-t-2 border-[#231713]">
                <p className="text-[11px] text-[#B89F84] mb-1.5">
                  Bu cihazdaki kayıtlı üyeler (seçmek için dokun):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {savedProfiles.slice(0, 4).map((prof) => (
                    <button
                      key={prof.displayName}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setUsername(prof.displayName);
                        setErrorMsg(null);
                      }}
                      className="pixel-btn bg-[#4A332B] text-[#FBF4E4] px-2.5 py-1 text-xs font-bold cursor-pointer"
                    >
                      {prof.displayName} · H.{prof.week}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};
