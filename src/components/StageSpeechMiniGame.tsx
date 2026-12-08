import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeStageSpeechOutcome,
  generateSpeechRounds,
  isAngleInTargetArc,
  normalizeAngleDeg,
  SPEECH_TOTAL_ROUNDS,
  SpeechRoundSpec,
} from '../game/miniGamesLogic';
import { drawMarmaraLogoCanvas } from '../pixel/MarmaraLogo';
import { CharacterAppearance, FurnitureItem, StageSpeechOutcome } from '../types/game';
import { soundFX } from '../utils/sound';

interface StageSpeechMiniGameProps {
  contextTitle: string;
  subtitle: string;
  presidentName: string;
  appearance: CharacterAppearance;
  furniture: FurnitureItem[];
  roomLevel?: number;
  onComplete: (outcome: StageSpeechOutcome) => void;
}

type RoundMark = 'pending' | 'hit' | 'miss';

interface StageParticle {
  active: boolean;
  kind: 'heart' | 'star' | 'clap' | 'sweat';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const CANVAS_W = 260;
const CANVAS_H = 132;
const PARTICLE_POOL_SIZE = 44;

const AUDIENCE_PALETTE = [
  { skin: '#F2C6A0', hair: '#2B1B17', shirt: '#245791' },
  { skin: '#E5B084', hair: '#6E3B23', shirt: '#C84B31' },
  { skin: '#F8D7BA', hair: '#D99B26', shirt: '#46964B' },
  { skin: '#C68A5B', hair: '#1A110F', shirt: '#7C3AED' },
  { skin: '#F2C6A0', hair: '#8A3B24', shirt: '#D97706' },
  { skin: '#E0AC7E', hair: '#231713', shirt: '#0F766E' },
  { skin: '#F8D7BA', hair: '#4B2E1E', shirt: '#BE185D' },
  { skin: '#D49A6A', hair: '#1E1B18', shirt: '#1D4E89' },
  { skin: '#F2C6A0', hair: '#5C3A21', shirt: '#B45309' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcSlice(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  arcDeg: number
): string {
  const endDeg = startDeg + arcDeg;
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = arcDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function drawPixelHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  ctx.fillStyle = color;
  ctx.fillRect(x - 3, y - 2, 2, 2);
  ctx.fillRect(x + 1, y - 2, 2, 2);
  ctx.fillRect(x - 3, y, 6, 2);
  ctx.fillRect(x - 2, y + 2, 4, 1);
  ctx.fillRect(x - 1, y + 3, 2, 1);
  ctx.fillStyle = '#FFE0E6';
  ctx.fillRect(x - 2, y - 1, 1, 1);
}

function drawSpeakerOnPodium(
  ctx: CanvasRenderingContext2D,
  cx: number,
  py: number,
  appearance: CharacterAppearance,
  t: number,
  mood: 'speaking' | 'cheer' | 'awkward'
) {
  const bob = mood === 'cheer' ? Math.round(Math.sin(t * 14) * 2) : Math.round(Math.sin(t * 5) * 1);
  const x = Math.round(cx);
  const y = Math.round(py) + bob;

  // Torso / outfit above podium
  ctx.fillStyle = '#140D0B';
  ctx.fillRect(x - 9, y - 18, 18, 16);
  ctx.fillStyle = appearance.outfitColor;
  ctx.fillRect(x - 8, y - 17, 16, 14);
  if (appearance.outfitStyle === 'labcoat') {
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(x - 8, y - 17, 6, 14);
    ctx.fillRect(x + 2, y - 17, 6, 14);
  } else if (appearance.outfitStyle === 'shirt' || appearance.outfitStyle === 'jacket') {
    ctx.fillStyle = '#FFF8E7';
    ctx.fillRect(x - 2, y - 17, 4, 10);
  }

  // Animated arms gesturing
  const leftArmY =
    mood === 'cheer' ? y - 24 : mood === 'awkward' ? y - 13 : y - 16 + Math.round(Math.sin(t * 7) * 2);
  const rightArmY =
    mood === 'cheer' ? y - 24 : mood === 'awkward' ? y - 13 : y - 16 - Math.round(Math.sin(t * 7) * 2);
  ctx.fillStyle = appearance.outfitColor;
  ctx.fillRect(x - 13, leftArmY, 5, 7);
  ctx.fillRect(x + 8, rightArmY, 5, 7);
  ctx.fillStyle = appearance.skinColor;
  ctx.fillRect(x - 13, leftArmY - 2, 4, 3);
  ctx.fillRect(x + 9, rightArmY - 2, 4, 3);

  // Head
  ctx.fillStyle = '#140D0B';
  ctx.fillRect(x - 8, y - 34, 16, 16);
  ctx.fillStyle = appearance.skinColor;
  ctx.fillRect(x - 7, y - 33, 14, 14);

  // Hair styles
  ctx.fillStyle = appearance.hairColor;
  ctx.fillRect(x - 8, y - 36, 16, 6);
  if (appearance.hairStyle === 'long') {
    ctx.fillRect(x - 9, y - 32, 3, 14);
    ctx.fillRect(x + 6, y - 32, 3, 14);
  } else if (appearance.hairStyle === 'curly') {
    ctx.fillRect(x - 9, y - 35, 18, 7);
    ctx.fillRect(x - 7, y - 38, 14, 3);
  } else if (appearance.hairStyle === 'bun') {
    ctx.fillRect(x - 4, y - 40, 8, 5);
  } else if (appearance.hairStyle === 'messy') {
    ctx.fillRect(x - 9, y - 37, 4, 4);
    ctx.fillRect(x + 4, y - 38, 5, 4);
  } else if (appearance.hairStyle === 'beanie') {
    ctx.fillStyle = '#C84B31';
    ctx.fillRect(x - 8, y - 37, 16, 6);
    ctx.fillStyle = '#F2B705';
    ctx.fillRect(x - 8, y - 32, 16, 2);
  }

  // Eyes & mouth
  ctx.fillStyle = '#140D0B';
  ctx.fillRect(x - 4, y - 27, 2, 2);
  ctx.fillRect(x + 2, y - 27, 2, 2);

  if (mood === 'cheer') {
    ctx.fillStyle = '#A83228';
    ctx.fillRect(x - 3, y - 23, 6, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 2, y - 23, 4, 1);
  } else if (mood === 'awkward') {
    ctx.fillStyle = '#2B1C17';
    ctx.fillRect(x - 3, y - 22, 6, 1);
    // Pixel sweat drop
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(x + 8, y - 31, 2, 4);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(x + 8, y - 31, 1, 1);
  } else {
    const mouthOpen = Math.sin(t * 14) > 0;
    ctx.fillStyle = '#7A2E25';
    ctx.fillRect(x - 2, y - 23, 4, mouthOpen ? 2 : 1);
  }

  // Accessories
  if (appearance.accessory === 'round_glasses' || appearance.accessory === 'square_glasses') {
    ctx.fillStyle = '#1A110F';
    ctx.fillRect(x - 6, y - 28, 5, 4);
    ctx.fillRect(x + 1, y - 28, 5, 4);
    ctx.fillStyle = '#BCE3F7';
    ctx.fillRect(x - 5, y - 27, 3, 2);
    ctx.fillRect(x + 2, y - 27, 3, 2);
    ctx.fillStyle = '#1A110F';
    ctx.fillRect(x - 1, y - 27, 2, 1);
  } else if (appearance.accessory === 'sunglasses') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 6, y - 28, 5, 4);
    ctx.fillRect(x + 1, y - 28, 5, 4);
    ctx.fillRect(x - 1, y - 27, 2, 1);
  } else if (appearance.accessory === 'headphones') {
    ctx.fillStyle = '#F2B705';
    ctx.fillRect(x - 9, y - 31, 2, 6);
    ctx.fillRect(x + 7, y - 31, 2, 6);
  }
}

export const StageSpeechMiniGame: React.FC<StageSpeechMiniGameProps> = ({
  contextTitle,
  subtitle,
  presidentName,
  appearance,
  furniture,
  roomLevel,
  onComplete,
}) => {
  const rounds = useMemo<SpeechRoundSpec[]>(() => generateSpeechRounds(), []);
  const [marks, setMarks] = useState<RoundMark[]>(() =>
    Array.from({ length: SPEECH_TOTAL_ROUNDS }, () => 'pending')
  );
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [reaction, setReaction] = useState<{ kind: 'hit' | 'miss'; text: string } | null>(null);
  const [outcome, setOutcome] = useState<StageSpeechOutcome | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const needleGroupRef = useRef<SVGGElement | null>(null);

  const angleRef = useRef<number>(0);
  const roundIdxRef = useRef<number>(0);
  const pausedForReactionRef = useRef<boolean>(false);
  const moodRef = useRef<'speaking' | 'cheer' | 'awkward'>('speaking');
  const crowdCheerTimerRef = useRef<number>(0);
  const marksRef = useRef<RoundMark[]>(marks);
  const finishedRef = useRef<boolean>(false);
  const nextRoundTimerRef = useRef<number | null>(null);

  // Pre-allocated zero-GC particle pool
  const particlesRef = useRef<StageParticle[]>(
    Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      kind: 'heart',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
    }))
  );

  useEffect(() => {
    roundIdxRef.current = roundIdx;
  }, [roundIdx]);

  useEffect(() => {
    marksRef.current = marks;
  }, [marks]);

  useEffect(() => {
    return () => {
      if (nextRoundTimerRef.current) window.clearTimeout(nextRoundTimerRef.current);
    };
  }, []);

  const spawnReactionParticles = useCallback((isHit: boolean) => {
    const pool = particlesRef.current;
    let spawned = 0;
    const count = isHit ? 18 : 6;
    for (let i = 0; i < pool.length && spawned < count; i += 1) {
      const p = pool[i];
      if (!p.active) {
        p.active = true;
        if (isHit) {
          p.kind = spawned % 3 === 0 ? 'heart' : spawned % 3 === 1 ? 'star' : 'clap';
          p.x = 30 + Math.random() * (CANVAS_W - 60);
          p.y = 86 + Math.random() * 34;
          p.vx = (Math.random() - 0.5) * 18;
          p.vy = -(28 + Math.random() * 26);
          p.life = 0;
          p.maxLife = 0.85 + Math.random() * 0.45;
        } else {
          p.kind = 'sweat';
          p.x = 112 + Math.random() * 36;
          p.y = 42 + Math.random() * 20;
          p.vx = (Math.random() - 0.5) * 12;
          p.vy = -(14 + Math.random() * 10);
          p.life = 0;
          p.maxLife = 0.75 + Math.random() * 0.25;
        }
        spawned += 1;
      }
    }
  }, []);

  const handleTapDial = useCallback(() => {
    if (finishedRef.current || pausedForReactionRef.current) return;
    const idx = roundIdxRef.current;
    const spec = rounds[idx];
    if (!spec) return;

    const hit = isAngleInTargetArc(angleRef.current, spec.targetStartDeg, spec.targetArcDeg);
    pausedForReactionRef.current = true;

    const nextMarks = [...marksRef.current];
    nextMarks[idx] = hit ? 'hit' : 'miss';
    marksRef.current = nextMarks;
    setMarks(nextMarks);

    if (hit) {
      soundFX.playApplause();
      moodRef.current = 'cheer';
      crowdCheerTimerRef.current = 0.9;
      spawnReactionParticles(true);
      setReaction({
        kind: 'hit',
        text: 'Alkışlar & Kalpler! Salon seni çok sevdi!',
      });
    } else {
      soundFX.playAwkwardSilence();
      moodRef.current = 'awkward';
      crowdCheerTimerRef.current = 0;
      spawnReactionParticles(false);
      setReaction({
        kind: 'miss',
        text: 'Kem küm... Salonda kısa bir sessizlik oldu!',
      });
    }

    const nextIdx = idx + 1;
    nextRoundTimerRef.current = window.setTimeout(() => {
      if (nextIdx >= rounds.length) {
        finishedRef.current = true;
        const totalHits = nextMarks.filter((m) => m === 'hit').length;
        const result = computeStageSpeechOutcome(totalHits, rounds.length, furniture, roomLevel);
        moodRef.current = result.hits >= 3 ? 'cheer' : 'awkward';
        if (result.hits >= 3) {
          soundFX.playMeetingWin();
          spawnReactionParticles(true);
        }
        setOutcome(result);
      } else {
        pausedForReactionRef.current = false;
        moodRef.current = 'speaking';
        roundIdxRef.current = nextIdx;
        angleRef.current = normalizeAngleDeg(rounds[nextIdx].targetStartDeg + 170);
        setRoundIdx(nextIdx);
        setReaction(null);
      }
    }, 580);
  }, [furniture, roomLevel, rounds, spawnReactionParticles]);

  // 60 FPS Canvas stage + SVG circular needle animation loop (zero 60Hz setState)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Advance needle smoothly clockwise when actively aiming
      if (!finishedRef.current && !pausedForReactionRef.current) {
        const spec = rounds[roundIdxRef.current];
        if (spec) {
          angleRef.current = normalizeAngleDeg(angleRef.current + spec.speedDegPerSec * dt);
        }
      }

      if (needleGroupRef.current) {
        needleGroupRef.current.setAttribute(
          'transform',
          `rotate(${angleRef.current.toFixed(1)} 72 72)`
        );
      }

      if (crowdCheerTimerRef.current > 0) {
        crowdCheerTimerRef.current = Math.max(0, crowdCheerTimerRef.current - dt);
      }

      // Draw pixel-art amphitheater stage onto canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;

        // Back auditorium wall
        ctx.fillStyle = '#1E1A2D';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Acoustic wood panels on back wall
        ctx.fillStyle = '#2B2338';
        for (let x = 26; x < CANVAS_W - 26; x += 14) {
          ctx.fillRect(x, 10, 10, 62);
        }

        // Marmara University Stage Banner
        ctx.fillStyle = '#0F3169';
        ctx.fillRect(72, 8, 116, 24);
        ctx.fillStyle = '#F2B705';
        ctx.fillRect(72, 8, 116, 2);
        ctx.fillRect(72, 30, 116, 2);
        drawMarmaraLogoCanvas(ctx, 130, 20, 18);

        // Side burgundy curtains
        ctx.fillStyle = '#6E1D24';
        ctx.fillRect(0, 0, 26, 86);
        ctx.fillRect(CANVAS_W - 26, 0, 26, 86);
        ctx.fillStyle = '#8F2931';
        ctx.fillRect(6, 0, 6, 84);
        ctx.fillRect(16, 0, 5, 82);
        ctx.fillRect(CANVAS_W - 21, 0, 5, 82);
        ctx.fillRect(CANVAS_W - 12, 0, 6, 84);
        // Curtain top valance
        ctx.fillStyle = '#531218';
        ctx.fillRect(0, 0, CANVAS_W, 8);

        // Warm spotlight cone from ceiling onto podium
        ctx.fillStyle = 'rgba(255, 232, 150, 0.13)';
        ctx.beginPath();
        ctx.moveTo(116, 8);
        ctx.lineTo(144, 8);
        ctx.lineTo(182, 84);
        ctx.lineTo(78, 84);
        ctx.closePath();
        ctx.fill();

        // Wooden stage deck
        ctx.fillStyle = '#7A4B2E';
        ctx.fillRect(0, 72, CANVAS_W, 18);
        ctx.fillStyle = '#9C6640';
        ctx.fillRect(0, 72, CANVAS_W, 4);
        ctx.fillStyle = '#4A2B18';
        ctx.fillRect(0, 88, CANVAS_W, 4);

        // Customized President standing behind podium
        drawSpeakerOnPodium(ctx, 130, 76, appearance, elapsed, moodRef.current);

        // Wooden Podium with Marmara Crest & Microphone
        ctx.fillStyle = '#140D0B';
        ctx.fillRect(114, 62, 32, 24);
        ctx.fillStyle = '#8C532C';
        ctx.fillRect(116, 64, 28, 20);
        ctx.fillStyle = '#B57242';
        ctx.fillRect(113, 61, 34, 4);
        drawMarmaraLogoCanvas(ctx, 130, 74, 10);
        // Microphone gooseneck
        ctx.fillStyle = '#2B2B2B';
        ctx.fillRect(123, 55, 2, 7);
        ctx.fillRect(123, 55, 5, 2);
        ctx.fillStyle = '#D9E4F5';
        ctx.fillRect(128, 54, 3, 3);

        // Audience Pit (2 rows of seated Marmara students reacting live!)
        ctx.fillStyle = '#151019';
        ctx.fillRect(0, 92, CANVAS_W, 40);

        const cheering = crowdCheerTimerRef.current > 0 || moodRef.current === 'cheer';
        // Back row (8 members)
        for (let i = 0; i < 8; i += 1) {
          const pal = AUDIENCE_PALETTE[(i + 2) % AUDIENCE_PALETTE.length];
          const ax = 24 + i * 30;
          const jump = cheering ? Math.abs(Math.round(Math.sin(elapsed * 12 + i) * 3)) : 0;
          const ay = 104 - jump;
          ctx.fillStyle = pal.shirt;
          ctx.fillRect(ax - 7, ay + 2, 14, 10);
          ctx.fillStyle = pal.skin;
          ctx.fillRect(ax - 4, ay - 6, 8, 8);
          ctx.fillStyle = pal.hair;
          ctx.fillRect(ax - 5, ay - 8, 10, 4);
        }
        // Front row (9 members)
        for (let i = 0; i < 9; i += 1) {
          const pal = AUDIENCE_PALETTE[i % AUDIENCE_PALETTE.length];
          const ax = 12 + i * 29;
          const jump = cheering ? Math.abs(Math.round(Math.sin(elapsed * 14 + i * 0.9) * 4)) : 0;
          const ay = 119 - jump;
          ctx.fillStyle = '#140D0B';
          ctx.fillRect(ax - 9, ay + 1, 18, 13);
          ctx.fillStyle = pal.shirt;
          ctx.fillRect(ax - 8, ay + 2, 16, 12);
          ctx.fillStyle = pal.skin;
          ctx.fillRect(ax - 5, ay - 8, 10, 10);
          ctx.fillStyle = pal.hair;
          ctx.fillRect(ax - 6, ay - 10, 12, 4);
          // Raised clapping hands when cheering!
          if (cheering) {
            ctx.fillStyle = pal.skin;
            ctx.fillRect(ax - 10, ay - 4, 3, 4);
            ctx.fillRect(ax + 7, ay - 4, 3, 4);
          }
        }

        // Update & render pooled reaction particles (hearts, stars, claps, sweat)
        const pool = particlesRef.current;
        for (let i = 0; i < pool.length; i += 1) {
          const p = pool[i];
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const alpha = 1 - p.life / p.maxLife;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
          if (p.kind === 'heart') {
            drawPixelHeart(ctx, p.x, p.y, '#FF5C77');
          } else if (p.kind === 'star') {
            ctx.fillStyle = '#F2B705';
            ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y), 5, 1);
            ctx.fillRect(Math.round(p.x), Math.round(p.y) - 2, 1, 5);
            ctx.fillStyle = '#FFF8C4';
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
          } else if (p.kind === 'clap') {
            ctx.fillStyle = '#FFE082';
            ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 4, 3);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 1, 2);
            ctx.fillRect(Math.round(p.x) + 2, Math.round(p.y) - 3, 1, 2);
          } else {
            // Awkward "..." dots
            ctx.fillStyle = '#CBD5E1';
            ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y), 2, 2);
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
            ctx.fillRect(Math.round(p.x) + 4, Math.round(p.y), 2, 2);
          }
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [appearance, rounds]);

  // Keyboard Space / Enter support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        if (outcome) {
          onComplete(outcome);
        } else {
          handleTapDial();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTapDial, onComplete, outcome]);

  const activeRound = rounds[Math.min(roundIdx, rounds.length - 1)];
  const greenSlicePath = describeArcSlice(
    72,
    72,
    40,
    62,
    activeRound.targetStartDeg,
    activeRound.targetArcDeg
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-speech-title"
      data-testid="stage-speech-modal"
      data-phase={outcome ? 'complete' : 'speaking'}
      data-round={Math.min(roundIdx + 1, rounds.length)}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#120B09]/88 overflow-y-auto"
    >
      <div className="pixel-box bg-[#382620] text-[#FBF4E4] w-full max-w-lg max-h-[94dvh] overflow-y-auto p-3 sm:p-4 my-auto flex flex-col gap-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2 border-b-2 border-[#231713]">
          <div className="min-w-0">
            <span className="inline-block bg-[#F2B705] text-[#1A110F] border-2 border-[#140D0B] px-2 py-0.5 text-[11px] font-bold">
              SAHNE KONUŞMASI · KÜRSÜ
            </span>
            <h2
              id="stage-speech-title"
              className="text-base sm:text-lg font-bold text-[#FFF8E7] leading-tight mt-1 truncate"
            >
              {contextTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-[#D5BE9E] truncate">
              {subtitle} · Başkan {presidentName}
            </p>
          </div>
          {/* Round Pips */}
          <div className="flex items-center gap-1 shrink-0 pt-1" aria-label="Konuşma turları">
            {marks.map((m, idx) => (
              <span
                key={idx}
                data-testid={`speech-pip-${idx + 1}`}
                data-mark={m}
                className={`w-6 h-6 border-2 border-[#140D0B] font-pixel text-xs font-bold flex items-center justify-center ${
                  m === 'hit'
                    ? 'bg-[#46964B] text-[#FFFDF5]'
                    : m === 'miss'
                      ? 'bg-[#B83223] text-[#FFFDF5]'
                      : idx === roundIdx && !outcome
                        ? 'bg-[#F2B705] text-[#1A110F]'
                        : 'bg-[#261915] text-[#8C7A6B]'
                }`}
              >
                {m === 'hit' ? '♥' : m === 'miss' ? '×' : idx + 1}
              </span>
            ))}
          </div>
        </div>

        {/* Pixel-Art Amphitheater Stage Canvas */}
        <div className="w-full border-[3px] border-[#140D0B] bg-[#151019] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-auto block pixelated"
          />
        </div>

        {!outcome ? (
          <div className="flex flex-col gap-2.5">
            {/* Speech Teleprompter Line */}
            <div className="pixel-box-cream px-3 py-2 text-[#1F1714] text-center">
              <p className="text-xs sm:text-sm font-bold leading-snug">
                {reaction ? reaction.text : activeRound.promptLine}
              </p>
            </div>

            {/* Circular Timing Wheel + Action Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 bg-[#261915] border-2 border-[#140D0B] p-3">
              <button
                type="button"
                onClick={handleTapDial}
                aria-label="Zamanlama çarkını yeşil dilimde durdur"
                className="relative shrink-0 cursor-pointer focus:outline-none"
              >
                <svg
                  viewBox="0 0 144 144"
                  className="w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] block select-none"
                >
                  {/* Outer dark wooden frame */}
                  <circle cx="72" cy="72" r="68" fill="#140D0B" />
                  <circle cx="72" cy="72" r="63" fill="#2F211B" stroke="#5A4035" strokeWidth="2" />
                  {/* Track groove */}
                  <circle cx="72" cy="72" r="51" fill="none" stroke="#1A110F" strokeWidth="22" />

                  {/* Small bright green target slice */}
                  <path
                    d={greenSlicePath}
                    fill="#3EC456"
                    stroke="#D9FBE0"
                    strokeWidth="2"
                  />

                  {/* Subtle clock ticks */}
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                    const p1 = polarToCartesian(72, 72, 62, deg);
                    const p2 = polarToCartesian(72, 72, 66, deg);
                    return (
                      <line
                        key={deg}
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="#9E8272"
                        strokeWidth="2"
                      />
                    );
                  })}

                  {/* Inner hub */}
                  <circle cx="72" cy="72" r="37" fill="#231713" stroke="#140D0B" strokeWidth="3" />
                  <text
                    x="72"
                    y="69"
                    textAnchor="middle"
                    fill="#F2B705"
                    fontSize="13"
                    fontWeight="bold"
                  >
                    TUR {roundIdx + 1}/{rounds.length}
                  </text>
                  <text
                    x="72"
                    y="84"
                    textAnchor="middle"
                    fill="#DFC8A6"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    YEŞİLDE BAS
                  </text>

                  {/* Rotating 60fps needle riding along the timing ring (never overlaps center hub text) */}
                  <g ref={needleGroupRef} transform="rotate(0 72 72)">
                    <rect
                      x="69.5"
                      y="10"
                      width="5"
                      height="26"
                      fill="#FFFDF5"
                      stroke="#140D0B"
                      strokeWidth="1.5"
                    />
                    <polygon
                      points="72,3 66,14 78,14"
                      fill="#F2B705"
                      stroke="#140D0B"
                      strokeWidth="1.5"
                    />
                    <circle cx="72" cy="36" r="4" fill="#F2B705" stroke="#140D0B" strokeWidth="1.5" />
                  </g>
                </svg>
              </button>

              <div className="flex-1 w-full flex flex-col gap-2 text-center sm:text-left">
                <p className="text-xs text-[#DFC8A6] leading-snug">
                  İbre <strong className="text-[#6FD17D]">yeşil dilimin</strong> içindeyken
                  butona dokun veya <strong>Boşluk</strong> tuşuna bas!
                </p>
                <button
                  type="button"
                  data-testid="speech-hit-btn"
                  onClick={handleTapDial}
                  className="pixel-btn w-full min-h-[50px] bg-[#46964B] hover:bg-[#53AA58] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer select-none"
                >
                  Konuşmayı Vurgula! (Boşluk)
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="bg-[#261915] border-2 border-[#140D0B] p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  data-testid="speech-outcome-tier"
                  className={`px-2.5 py-0.5 border-2 border-[#140D0B] text-xs font-bold ${
                    outcome.tier === 'ovation'
                      ? 'bg-[#F2B705] text-[#1A110F]'
                      : outcome.tier === 'applause'
                        ? 'bg-[#46964B] text-[#FFFDF5]'
                        : outcome.tier === 'mixed'
                          ? 'bg-[#245791] text-[#FFFDF5]'
                          : 'bg-[#B83223] text-[#FFFDF5]'
                  }`}
                >
                  {outcome.tierTitle}
                </span>
                <span className="font-pixel text-xs font-bold text-[#F2B705] tabular-nums">
                  {outcome.hits}/{outcome.totalRounds} İsabet (%{outcome.accuracyPercent})
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#EFE1C6] leading-snug">
                {outcome.audienceVerdict}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#1C120F] border-2 border-[#140D0B] p-1.5 text-center">
                  <span className="block text-[10px] text-[#C8B294]">Sahne Skoru</span>
                  <span className="font-pixel text-sm font-bold text-[#F2B705] tabular-nums">
                    +{outcome.deltas.score ?? 0}
                    {outcome.bonusScore > 0 ? ` (+${outcome.bonusScore} oda)` : ''}
                  </span>
                </div>
                <div className="bg-[#1C120F] border-2 border-[#140D0B] p-1.5 text-center">
                  <span className="block text-[10px] text-[#C8B294]">Üye İtibarı</span>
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
              data-testid="speech-finish-btn"
              onClick={() => onComplete(outcome)}
              className="pixel-btn w-full min-h-[48px] bg-[#245791] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer"
            >
              Sahneden İn & Devam Et
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
