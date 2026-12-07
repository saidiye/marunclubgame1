import React, { useEffect, useRef } from 'react';
import { drawPixelCharacter } from '../pixel/characterRenderer';
import { CharacterAppearance } from '../types/game';

interface CharacterPortraitCanvasProps {
  appearance: CharacterAppearance;
  className?: string;
}

/**
 * Crisp 24x24 zoomed pixel-art head-and-shoulders portrait of the player's customized character
 * rendered directly from the shared characterRenderer so it matches the in-room avatar 1:1.
 */
export const CharacterPortraitCanvas: React.FC<CharacterPortraitCanvasProps> = ({
  appearance,
  className = 'w-9 h-9',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    // Warm Marmara blue portrait backdrop
    ctx.fillStyle = '#1D4E89';
    ctx.fillRect(0, 0, 24, 24);
    ctx.fillStyle = '#2660A4';
    ctx.fillRect(1, 1, 22, 14);

    // Draw character anchored so head & upper outfit fill the 24x24 portrait nicely
    drawPixelCharacter(ctx, {
      cx: 12,
      cy: 30,
      appearance,
      pose: 'idle',
      facing: 'sw',
      walkPhase: 0,
      timeSec: 0,
      isBlinking: false,
      excitedTimer: 0,
      showShadow: false,
      isHovered: false,
    });
  }, [appearance]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      aria-hidden="true"
      className={`pixelated block border-2 border-[#140D0B] shrink-0 ${className}`}
    />
  );
};
