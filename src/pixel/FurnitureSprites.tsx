import React, { useEffect, useRef } from 'react';
import { getItemPlacementKind } from '../data/shopItems';
import { FurnitureId } from '../types/game';
import { drawMarmaraLogoCanvas } from './MarmaraLogo';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export interface DrawnSpriteBounds {
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
}

const RGB_CYCLE = ['#FF5E7E', '#F2B705', '#4ADE80', '#38BDF8', '#C084FC'];
const FESTIVE_LIGHTS = ['#FF4D4D', '#F2B705', '#4ADE80', '#38BDF8', '#FF9F43', '#F472B6'];

/**
 * Draws a gentle, cozy warm amber radial light halo used by lamps and holiday lights.
 */
export function drawWarmLightGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  timeSec: number,
  tint: 'warm' | 'festive' = 'warm'
): void {
  const pulse = 0.92 + Math.sin(timeSec * 2.4 + x * 0.1) * 0.08;
  const r = Math.max(8, radius * pulse);
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
  if (tint === 'festive') {
    grad.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
    grad.addColorStop(0.5, 'rgba(255, 178, 72, 0.14)');
    grad.addColorStop(1, 'rgba(255, 178, 72, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 218, 128, 0.38)');
    grad.addColorStop(0.5, 'rgba(255, 184, 77, 0.16)');
    grad.addColorStop(1, 'rgba(255, 184, 77, 0)');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws any WALL-MOUNTED decor item centered at (cx, cy) on either the left or right back wall,
 * with matching isometric wall perspective skew, hover highlight, and placement pop bounce.
 */
export function drawWallDecorItemSprite(
  ctx: CanvasRenderingContext2D,
  itemId: FurnitureId,
  cx: number,
  cy: number,
  wall: 'wall-left' | 'wall-right',
  timeSec: number,
  isHovered = false,
  popProgress = 1,
  scale = 1
): DrawnSpriteBounds {
  const skewY = wall === 'wall-left' ? -0.45 : 0.45;
  let liftY = 0;
  let popScale = 1;
  if (popProgress < 1) {
    const bounce = Math.sin(popProgress * Math.PI);
    liftY = -Math.round(bounce * 5);
    popScale = 1 + bounce * 0.12;
  }

  const s = scale * popScale;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy + liftY));
  ctx.transform(s, skewY * s, 0, s, 0, 0);

  if (isHovered) {
    px(ctx, -13, -13, 26, 26, 'rgba(242, 183, 5, 0.32)');
  }

  switch (itemId) {
    case 'physics_chalkboard': {
      // Wall-mounted wooden framed green physics chalkboard
      px(ctx, -12, -9, 24, 18, '#6B3E24');
      px(ctx, -11, -8, 22, 16, '#87502E');
      px(ctx, -10, -7, 20, 14, '#1B3D2F');
      // Crisp chalk equations: E=mc², F=ma, sine wave
      px(ctx, -8, -5, 6, 1, '#FFFDF5');
      px(ctx, -8, -3, 10, 1, '#F2B705');
      px(ctx, -8, 0, 14, 1, '#D8F3E6');
      px(ctx, -6, 3, 9, 1, '#7DD3FC');
      px(ctx, 4, -5, 4, 4, '#FFFDF5');
      px(ctx, 5, -4, 2, 2, '#1B3D2F');
      // Chalk ledge with chalk & eraser
      px(ctx, -10, 7, 20, 2, '#5A341E');
      px(ctx, -7, 6, 3, 1, '#FFFFFF');
      px(ctx, 4, 5, 4, 2, '#C85A32');
      break;
    }

    case 'einstein_portrait': {
      // Ornate gold framed pixel portrait of Albert Einstein
      px(ctx, -9, -11, 18, 22, '#B8821C');
      px(ctx, -8, -10, 16, 20, '#F2B705');
      px(ctx, -7, -9, 14, 18, '#2C3D55'); // deep blue studio backdrop
      // Suit & collar
      px(ctx, -5, 4, 10, 5, '#3E3630');
      px(ctx, -2, 4, 4, 3, '#EFEAE0');
      // Iconic wild white hair & face
      px(ctx, -6, -6, 12, 6, '#F5F5F5');
      px(ctx, -6, -4, 2, 5, '#E2E2E2');
      px(ctx, 4, -4, 2, 5, '#E2E2E2');
      px(ctx, -4, -4, 8, 8, '#F2C9A5');
      px(ctx, -3, -2, 2, 1, '#261C15'); // eyes
      px(ctx, 1, -2, 2, 1, '#261C15');
      px(ctx, -3, 1, 6, 2, '#E8E6E1'); // iconic bushy mustache
      break;
    }

    case 'newton_portrait': {
      // Classic mahogany & gold framed pixel portrait of Isaac Newton + apple & prism
      px(ctx, -9, -11, 18, 22, '#5A311A');
      px(ctx, -8, -10, 16, 20, '#D49A2A');
      px(ctx, -7, -9, 14, 18, '#2F2438'); // regal dark plum backdrop
      // Coat
      px(ctx, -5, 4, 10, 5, '#6B2424');
      px(ctx, -2, 4, 4, 3, '#FFF8E7');
      // Curled wig & face
      px(ctx, -6, -6, 12, 9, '#C7B69B');
      px(ctx, -5, -7, 10, 3, '#DFD1B8');
      px(ctx, -3, -4, 6, 7, '#F2C9A5');
      px(ctx, -2, -2, 1, 1, '#1A110F');
      px(ctx, 1, -2, 1, 1, '#1A110F');
      // Iconic red apple in corner + mini prism beam!
      px(ctx, 3, 5, 3, 3, '#D64933');
      px(ctx, 4, 4, 1, 1, '#4ADE80');
      px(ctx, -6, 6, 3, 1, '#FF5E7E');
      px(ctx, -6, 7, 3, 1, '#38BDF8');
      break;
    }

    case 'solar_system_poster': {
      // Deep space astronomy poster with glowing Sun & orbiting planets
      px(ctx, -11, -9, 22, 18, '#1A2438');
      px(ctx, -10, -8, 20, 16, '#0E172A');
      // Subtle starfield
      px(ctx, -8, -6, 1, 1, '#FFFDF5');
      px(ctx, 7, -5, 1, 1, '#7DD3FC');
      px(ctx, -6, 5, 1, 1, '#F2B705');
      px(ctx, 8, 4, 1, 1, '#FFFDF5');
      // Glowing pixel Sun on left
      const sunPulse = Math.floor(timeSec * 2.5) % 2 === 0;
      px(ctx, -9, -3, 5, 6, '#F59E0B');
      px(ctx, -8, -2, 3, 4, sunPulse ? '#FDE047' : '#FBBF24');
      // Planets: Mercury, Earth, Mars, Saturn with ring, Neptune
      px(ctx, -2, -1, 2, 2, '#94A3B8');
      px(ctx, 1, 1, 3, 3, '#38BDF8');
      px(ctx, 2, 2, 1, 1, '#4ADE80');
      px(ctx, 5, -3, 2, 2, '#EF4444');
      // Saturn + tilted ring
      px(ctx, 2, -6, 6, 1, '#FDE68A');
      px(ctx, 4, -7, 3, 3, '#EAB308');
      px(ctx, 8, 1, 2, 2, '#60A5FA');
      // Pin tacks
      px(ctx, -10, -8, 1, 1, '#F2B705');
      px(ctx, 9, -8, 1, 1, '#F2B705');
      break;
    }

    case 'wall_sconce_lamp': {
      // Brass wall bracket + glowing warm cream shade
      px(ctx, -2, 1, 4, 7, '#B5842A');
      px(ctx, -3, 6, 6, 3, '#8F641D');
      px(ctx, -1, -2, 2, 4, '#D4A138');
      // Warm glowing lampshade
      const flicker = Math.sin(timeSec * 3.2) > 0 ? '#FFF4C2' : '#FFE899';
      px(ctx, -6, -9, 12, 8, '#F2C14E');
      px(ctx, -5, -8, 10, 6, flicker);
      px(ctx, -4, -10, 8, 2, '#D49A2A');
      px(ctx, -3, -4, 6, 2, '#FFFFFF');
      break;
    }

    case 'marmara_wall_banner': {
      // Official Marmara 1883 navy club pennant banner with gold trim & tassels
      px(ctx, -10, -12, 20, 2, '#784A26'); // wooden rod
      px(ctx, -11, -12, 2, 2, '#F2B705'); // finial L
      px(ctx, 9, -12, 2, 2, '#F2B705'); // finial R
      // Navy pennant body
      px(ctx, -8, -10, 16, 18, '#0F3169');
      px(ctx, -7, 8, 14, 2, '#0F3169');
      px(ctx, -5, 10, 10, 2, '#0F3169');
      px(ctx, -2, 12, 4, 2, '#F2B705'); // gold bottom tassel
      // Gold trim edges
      px(ctx, -8, -10, 1, 18, '#F2B705');
      px(ctx, 7, -10, 1, 18, '#F2B705');
      // Crisp Marmara 1883 emblem centered on banner!
      drawMarmaraLogoCanvas(ctx, 0, -1, 12, 0);
      break;
    }

    case 'marmara_mug_shelf': {
      // Floating oak shelf holding Marmara navy mugs & silver thermos
      px(ctx, -11, 3, 22, 3, '#7C4928');
      px(ctx, -11, 2, 22, 1, '#A4693E');
      px(ctx, -9, 6, 2, 3, '#522F1B'); // bracket L
      px(ctx, 7, 6, 2, 3, '#522F1B'); // bracket R
      // 2 Marmara navy ceramic mugs with white "m" detail
      px(ctx, -9, -3, 5, 5, '#0F3169');
      px(ctx, -4, -2, 1, 3, '#0F3169'); // handle
      px(ctx, -8, -1, 3, 2, '#FFFFFF'); // tiny crest
      px(ctx, -2, -3, 5, 5, '#1D4E89');
      px(ctx, 3, -2, 1, 3, '#1D4E89');
      px(ctx, -1, -1, 3, 2, '#F2B705');
      // Tall stainless Marmara thermos on right
      px(ctx, 5, -8, 5, 10, '#CBD5E1');
      px(ctx, 6, -9, 3, 2, '#0F3169'); // navy cap
      px(ctx, 6, -4, 3, 3, '#0F3169'); // Marmara band
      px(ctx, 7, -3, 1, 1, '#FFFFFF');
      break;
    }

    case 'newyear_wreath': {
      // Lush pine New Year wreath with red ribbon bow, berries & gold bells
      px(ctx, -6, -8, 12, 16, '#1E5B32');
      px(ctx, -8, -6, 16, 12, '#27723F');
      px(ctx, -7, -7, 14, 14, '#2F8A4B');
      // Hollow center showing wall color tint
      px(ctx, -3, -4, 6, 8, '#3B2821');
      // Sparkling holly berries & gold ornaments
      const blink = Math.floor(timeSec * 3) % 2 === 0;
      px(ctx, -6, -3, 2, 2, '#E53E3E');
      px(ctx, 4, -2, 2, 2, blink ? '#F2B705' : '#FFF4A3');
      px(ctx, -5, 3, 2, 2, blink ? '#FFF4A3' : '#F2B705');
      px(ctx, 4, 3, 2, 2, '#E53E3E');
      // Big crimson bow at bottom
      px(ctx, -4, 5, 8, 3, '#D62828');
      px(ctx, -2, 4, 4, 4, '#FF4D4D');
      px(ctx, -3, 8, 2, 3, '#B91C1C');
      px(ctx, 1, 8, 2, 3, '#B91C1C');
      break;
    }

    case 'newyear_string_lights': {
      // Draped festive fairy light cord with 6 twinkling colored bulbs!
      px(ctx, -12, -5, 24, 1, '#263829');
      px(ctx, -9, -4, 18, 1, '#263829');
      px(ctx, -6, -3, 12, 1, '#263829');
      const phase = Math.floor(timeSec * 3.6);
      const bulbs: Array<[number, number]> = [
        [-10, -4],
        [-6, -2],
        [-2, -1],
        [2, -1],
        [6, -2],
        [10, -4],
      ];
      bulbs.forEach(([bx, by], i) => {
        const col = FESTIVE_LIGHTS[(i + phase) % FESTIVE_LIGHTS.length];
        const bright = (i + phase) % 2 === 0;
        px(ctx, bx - 1, by, 3, 3, bright ? col : '#8C6D3F');
        if (bright) {
          px(ctx, bx, by + 1, 1, 1, '#FFFFFF');
        }
      });
      break;
    }

    default: {
      // Fallback framed badge
      px(ctx, -8, -8, 16, 16, '#6E4125');
      px(ctx, -6, -6, 12, 12, '#FBF2DC');
      break;
    }
  }

  ctx.restore();

  const halfW = Math.round(13 * scale);
  const halfH = Math.round(13 * scale);
  return {
    x: cx - halfW,
    y: cy - halfH,
    w: halfW * 2,
    h: halfH * 2,
    anchorX: cx,
    anchorY: cy - halfH - 2,
  };
}

/**
 * Draws any FLOOR shop item (or thumbnail preview of any item) centered on (cx, cy)
 * with crisp pixel shading, micro-animations, hover tint, optional scale, and elastic pop bounce.
 */
export function drawFurnitureItemSprite(
  ctx: CanvasRenderingContext2D,
  itemId: FurnitureId,
  cx: number,
  cy: number,
  timeSec: number,
  isHovered = false,
  popProgress = 1, // 0..1 elastic placement bounce
  scale = 1
): DrawnSpriteBounds {
  const rgbIdx = Math.floor(timeSec * 3.5) % RGB_CYCLE.length;
  const rgbColor = RGB_CYCLE[rgbIdx];
  const rgbColorAlt = RGB_CYCLE[(rgbIdx + 2) % RGB_CYCLE.length];

  // Elastic pop bounce offset & slight squash when newly placed
  let scaleY = scale;
  let scaleX = scale;
  let liftY = 0;
  if (popProgress < 1) {
    const bounce = Math.sin(popProgress * Math.PI);
    liftY = -Math.round(bounce * 8 * scale);
    scaleY = scale * (1 + bounce * 0.16);
    scaleX = scale * (1 - bounce * 0.08);
  }

  const isRug = itemId === 'marmara_club_rug';

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy + liftY));
  if (scaleX !== 1 || scaleY !== 1) {
    ctx.scale(scaleX, scaleY);
  }

  // Hover glow ring under base
  if (isHovered && !isRug) {
    px(ctx, -11, -1, 22, 5, 'rgba(242, 183, 5, 0.55)');
  }

  // Default ground contact shadow (skip for flat floor rugs)
  if (!isRug) {
    px(ctx, -9, 0, 18, 4, 'rgba(20, 12, 8, 0.34)');
  }

  let topY = -24;
  let halfW = 11;

  switch (itemId) {
    case 'office_chair': {
      topY = -20;
      halfW = 9;
      px(ctx, -5, 1, 10, 2, '#2B2F36');
      px(ctx, -1, -5, 2, 7, '#505763');
      px(ctx, -6, -8, 12, 4, '#1D4E89');
      px(ctx, -5, -9, 10, 2, '#2B6CB5');
      px(ctx, -7, -11, 2, 4, '#2B2F36');
      px(ctx, 5, -11, 2, 4, '#2B2F36');
      px(ctx, -6, -18, 9, 10, '#163D6B');
      px(ctx, -5, -17, 7, 8, '#245791');
      px(ctx, -4, -15, 5, 2, '#3574BA');
      break;
    }

    case 'gaming_chair': {
      topY = -23;
      halfW = 10;
      px(ctx, -6, 1, 12, 2, '#1A110F');
      px(ctx, -1, -5, 2, 7, '#3D424A');
      px(ctx, -7, -9, 14, 5, '#23262E');
      px(ctx, -6, -8, 12, 1, rgbColor);
      px(ctx, -7, -22, 11, 14, '#1A1C22');
      px(ctx, -6, -21, 9, 12, '#2E323D');
      px(ctx, -7, -21, 1, 12, rgbColor);
      px(ctx, 3, -21, 1, 12, rgbColorAlt);
      px(ctx, -4, -19, 5, 3, '#D64933');
      break;
    }

    case 'club_pouf': {
      topY = -13;
      halfW = 10;
      px(ctx, -9, -8, 18, 9, '#C85A32');
      px(ctx, -8, -10, 16, 3, '#DE734B');
      px(ctx, -6, -12, 12, 2, '#E88B66');
      px(ctx, -9, -5, 18, 2, '#F2B705');
      px(ctx, -3, -11, 6, 1, '#FFF2C2');
      px(ctx, -9, 0, 18, 1, '#1A110F');
      break;
    }

    case 'meeting_table': {
      topY = -17;
      halfW = 14;
      px(ctx, -10, -8, 3, 10, '#5A341E');
      px(ctx, 7, -8, 3, 10, '#4A2B18');
      px(ctx, -1, -6, 3, 9, '#3D2213');
      px(ctx, -13, -13, 26, 7, '#9B5F35');
      px(ctx, -11, -15, 22, 3, '#B57444');
      px(ctx, -13, -7, 26, 2, '#6B3E24');
      px(ctx, -7, -14, 7, 4, '#FBF2DC');
      px(ctx, -6, -13, 5, 1, '#245791');
      px(ctx, 3, -14, 3, 3, '#B4381E');
      px(ctx, 7, -12, 3, 3, '#B4381E');
      break;
    }

    case 'grumpy_printer': {
      topY = -20;
      halfW = 10;
      px(ctx, -7, -7, 14, 9, '#6B4229');
      px(ctx, -6, -6, 12, 7, '#875436');
      px(ctx, -9, -15, 18, 9, '#D8D0C0');
      px(ctx, -8, -16, 16, 2, '#EFEAE0');
      px(ctx, -9, -7, 18, 1, '#1A110F');
      const jam = Math.floor(timeSec * 4) % 4 === 0 ? 1 : 0;
      px(ctx, -4, -20 + jam, 8, 5, '#FFFFFF');
      px(ctx, -3, -18 + jam, 5, 1, '#8A94A6');
      px(ctx, -6, -10, 12, 2, '#3D3732');
      const ledBlink = Math.floor(timeSec * 5) % 2 === 0;
      px(ctx, 5, -13, 2, 2, ledBlink ? '#FF4D2E' : '#F2B705');
      break;
    }

    case 'desktop_pc': {
      topY = -25;
      halfW = 12;
      px(ctx, -11, -9, 22, 4, '#6A4125');
      px(ctx, -10, -10, 20, 2, '#9B5F35');
      px(ctx, -10, -6, 2, 8, '#4A2B18');
      px(ctx, 8, -6, 2, 8, '#4A2B18');
      px(ctx, 4, -18, 6, 9, '#232830');
      px(ctx, 5, -17, 1, 7, '#38BDF8');
      px(ctx, -10, -23, 13, 10, '#1C2026');
      px(ctx, -9, -22, 11, 8, '#133C55');
      px(ctx, -8, -20, 7, 1, '#7DD3FC');
      px(ctx, -8, -18, Math.floor(timeSec * 3) % 2 === 0 ? 9 : 5, 1, '#4ADE80');
      px(ctx, -5, -13, 4, 3, '#4A525E');
      break;
    }

    case 'dual_monitor': {
      topY = -25;
      halfW = 14;
      px(ctx, -13, -9, 26, 4, '#242830');
      px(ctx, -12, -10, 24, 1, rgbColor);
      px(ctx, -12, -5, 2, 7, '#16191F');
      px(ctx, 10, -5, 2, 7, '#16191F');
      px(ctx, -13, -23, 12, 10, '#14171C');
      px(ctx, -12, -22, 10, 8, '#1B1F3B');
      px(ctx, -11, -19, 8, 2, rgbColor);
      px(ctx, -10, -16, 6, 1, '#FFFFFF');
      px(ctx, 1, -23, 12, 10, '#14171C');
      px(ctx, 2, -22, 10, 8, '#142E2B');
      px(ctx, 3, -20, 7, 1, rgbColorAlt);
      px(ctx, 3, -18, 8, 2, '#4ADE80');
      px(ctx, -8, -13, 2, 3, '#4A525E');
      px(ctx, 6, -13, 2, 3, '#4A525E');
      px(ctx, -5, -11, 10, 2, rgbColorAlt);
      break;
    }

    case 'smart_board': {
      topY = -30;
      halfW = 13;
      px(ctx, -9, -6, 2, 8, '#7A828E');
      px(ctx, 7, -6, 2, 8, '#7A828E');
      px(ctx, -10, 1, 4, 2, '#2B2F36');
      px(ctx, 6, 1, 4, 2, '#2B2F36');
      px(ctx, -12, -28, 24, 22, '#2C3440');
      px(ctx, -10, -26, 20, 18, '#E6F5FF');
      for (let i = 0; i < 16; i++) {
        const wy = Math.round(Math.sin(timeSec * 4 + i * 0.55) * 3);
        px(ctx, -8 + i, -17 + wy, 1, 2, '#1D4E89');
      }
      px(ctx, -8, -24, 8, 1, '#C84B31');
      px(ctx, 5, -10, 4, 1, '#4ADE80');
      break;
    }

    case 'water_dispenser': {
      topY = -28;
      halfW = 8;
      px(ctx, -6, -15, 12, 17, '#E8ECF0');
      px(ctx, -5, -14, 10, 15, '#F9FBFD');
      px(ctx, -6, -15, 12, 1, '#1A110F');
      px(ctx, -4, -10, 3, 2, '#D64933');
      px(ctx, 1, -10, 3, 2, '#245791');
      px(ctx, -4, -7, 8, 2, '#BCC6D1');
      px(ctx, -5, -26, 10, 11, '#4FA8E0');
      px(ctx, -4, -25, 8, 9, '#7CC9F5');
      px(ctx, -3, -27, 6, 2, '#3584B8');
      const bubbleY = -17 - (Math.floor(timeSec * 5) % 8);
      px(ctx, -1 + (Math.floor(timeSec * 2) % 2), bubbleY, 2, 2, '#FFFFFF');
      break;
    }

    case 'tea_samovar': {
      topY = -27;
      halfW = 9;
      px(ctx, -8, -10, 16, 12, '#6E4125');
      px(ctx, -7, -9, 14, 10, '#8A5432');
      px(ctx, -5, -20, 10, 11, '#B8C2CC');
      px(ctx, -4, -19, 4, 9, '#E6EEF5');
      px(ctx, -6, -17, 1, 4, '#5A341E');
      px(ctx, 5, -17, 1, 4, '#5A341E');
      px(ctx, -1, -13, 2, 2, '#F2B705');
      const glow = Math.floor(timeSec * 3) % 2 === 0 ? '#FF6B35' : '#F2B705';
      px(ctx, -1, -10, 2, 1, glow);
      px(ctx, -3, -24, 6, 4, '#FFFDF7');
      px(ctx, -2, -25, 4, 1, '#C84B31');
      const s1 = Math.floor(timeSec * 4) % 5;
      px(ctx, -1 + (s1 % 2), -27 - s1, 1, 2, 'rgba(255, 250, 240, 0.85)');
      px(ctx, 2, -26 - ((s1 + 2) % 5), 1, 1, 'rgba(255, 250, 240, 0.65)');
      break;
    }

    case 'coffee_machine': {
      topY = -24;
      halfW = 9;
      px(ctx, -8, -10, 16, 12, '#5A3624');
      px(ctx, -7, -9, 14, 10, '#784830');
      px(ctx, -6, -21, 12, 12, '#2B2F36');
      px(ctx, -5, -20, 10, 3, '#4A525E');
      px(ctx, 3, -19, 1, 1, '#FF4D2E');
      px(ctx, -4, -15, 7, 5, '#1D4E89');
      px(ctx, -3, -13, 5, 3, '#4A2511');
      const cs = Math.floor(timeSec * 3.5) % 4;
      px(ctx, -2, -23 - cs, 1, 2, 'rgba(255, 245, 230, 0.8)');
      px(ctx, 1, -22 - ((cs + 2) % 4), 1, 1, 'rgba(255, 245, 230, 0.65)');
      break;
    }

    case 'mini_fridge': {
      topY = -23;
      halfW = 9;
      px(ctx, -8, -21, 16, 22, '#DCE4EA');
      px(ctx, -7, -22, 14, 2, '#F0F5F8');
      px(ctx, 5, -21, 3, 22, '#B6C2CC');
      px(ctx, -8, -14, 16, 1, '#9BA8B4');
      px(ctx, -6, -18, 1, 3, '#525C66');
      px(ctx, -6, -11, 1, 4, '#525C66');
      px(ctx, -2, -19, 3, 2, '#1D4E89');
      px(ctx, 2, -11, 2, 2, '#F2B705');
      px(ctx, -1, -8, 2, 2, '#D64933');
      break;
    }

    case 'corner_cactus': {
      topY = -23;
      halfW = 8;
      px(ctx, -5, -7, 10, 8, '#C45B35');
      px(ctx, -6, -9, 12, 3, '#D96D43');
      px(ctx, -3, -20, 6, 12, '#3F8C42');
      px(ctx, -2, -21, 4, 12, '#59B35C');
      px(ctx, -7, -16, 4, 3, '#3F8C42');
      px(ctx, -7, -19, 2, 4, '#59B35C');
      px(ctx, 3, -14, 4, 3, '#3F8C42');
      px(ctx, 5, -17, 2, 4, '#59B35C');
      const bob = Math.sin(timeSec * 2.4) > 0.4 ? -1 : 0;
      px(ctx, -1, -23 + bob, 3, 2, '#FF7AA2');
      px(ctx, 0, -23 + bob, 1, 1, '#FFE680');
      break;
    }

    case 'newton_cradle': {
      topY = -22;
      halfW = 10;
      px(ctx, -8, -9, 16, 10, '#6A3F25');
      px(ctx, -7, -10, 14, 2, '#965A32');
      px(ctx, -7, -20, 14, 1, '#B8C2CC');
      px(ctx, -7, -20, 1, 10, '#B8C2CC');
      px(ctx, 6, -20, 1, 10, '#B8C2CC');
      const phase = Math.sin(timeSec * 5.2);
      const leftSwing = phase < 0 ? Math.round(phase * 3) : 0;
      const rightSwing = phase > 0 ? Math.round(phase * 3) : 0;
      px(ctx, -3, -14, 2, 2, '#E2E8F0');
      px(ctx, -1, -14, 2, 2, '#CBD5E1');
      px(ctx, 1, -14, 2, 2, '#E2E8F0');
      px(ctx, -5 + leftSwing, -14 - Math.abs(leftSwing) * 0.5, 2, 2, '#FFFFFF');
      px(ctx, 3 + rightSwing, -14 - Math.abs(rightSwing) * 0.5, 2, 2, '#FFFFFF');
      break;
    }

    case 'schrodinger_box': {
      topY = -20;
      halfW = 10;
      px(ctx, -8, -12, 16, 13, '#C78E51');
      px(ctx, -7, -14, 14, 3, '#DFA76A');
      px(ctx, 4, -12, 4, 13, '#A6703B');
      px(ctx, -8, -12, 16, 1, '#5A3624');
      const peek = Math.sin(timeSec * 2.2) > 0.25 ? 1 : 0;
      if (peek) {
        px(ctx, -4, -17, 2, 3, '#E08A3C');
        px(ctx, 2, -17, 2, 3, '#E08A3C');
        px(ctx, -3, -15, 6, 2, '#E08A3C');
        px(ctx, -2, -15, 1, 1, '#1A110F');
        px(ctx, 1, -15, 1, 1, '#1A110F');
      }
      const qBob = Math.round(Math.sin(timeSec * 4));
      px(ctx, -1, -22 + qBob, 3, 1, '#F2B705');
      px(ctx, 1, -21 + qBob, 1, 2, '#F2B705');
      px(ctx, 0, -18 + qBob, 1, 1, '#FFE680');
      break;
    }

    case 'physics_chalkboard': {
      // Legacy floor easel fallback if an old save placed it on the floor
      topY = -30;
      halfW = 13;
      px(ctx, -8, -8, 2, 10, '#6E4125');
      px(ctx, 6, -8, 2, 10, '#6E4125');
      px(ctx, -12, -28, 24, 21, '#7C4928');
      px(ctx, -10, -26, 20, 17, '#1E3D2F');
      px(ctx, -8, -23, 6, 1, '#FBF4E4');
      px(ctx, -8, -21, 9, 1, '#F2B705');
      px(ctx, -8, -18, 12, 1, '#E2F1E7');
      px(ctx, -6, -15, 8, 1, '#7DD3FC');
      break;
    }

    case 'einstein_bust': {
      topY = -28;
      halfW = 9;
      px(ctx, -6, -2, 12, 3, '#D8D4CC');
      px(ctx, -5, -14, 10, 12, '#ECE8DF');
      px(ctx, -4, -13, 2, 10, '#FFFFFF');
      px(ctx, 2, -13, 2, 10, '#CFC9BE');
      px(ctx, -6, -16, 12, 2, '#FFFFFF');
      px(ctx, -4, -23, 8, 7, '#F5F2EB');
      px(ctx, -6, -25, 12, 4, '#FFFFFF');
      px(ctx, -7, -23, 2, 4, '#E0DCD3');
      px(ctx, 5, -23, 2, 4, '#E0DCD3');
      px(ctx, -3, -21, 2, 1, '#7A756C');
      px(ctx, 1, -21, 2, 1, '#7A756C');
      px(ctx, -3, -18, 6, 2, '#D8D4CC');
      break;
    }

    case 'disco_ball': {
      topY = -28;
      halfW = 10;
      px(ctx, -6, 0, 12, 2, '#3D424A');
      px(ctx, -1, -18, 2, 18, '#B8C2CC');
      px(ctx, -5, -26, 10, 10, '#CBD5E1');
      px(ctx, -4, -27, 8, 12, '#E2E8F0');
      px(ctx, -3 + (rgbIdx % 3), -24, 2, 2, rgbColor);
      px(ctx, 1 - (rgbIdx % 2), -20, 2, 2, rgbColorAlt);
      px(ctx, -2, -21, 2, 2, '#FFFFFF');
      const lx1 = Math.round(Math.cos(timeSec * 3) * 11);
      const ly1 = Math.round(Math.sin(timeSec * 3) * 4);
      const lx2 = Math.round(Math.cos(timeSec * 3 + 2.2) * 10);
      const ly2 = Math.round(Math.sin(timeSec * 3 + 2.2) * 4);
      px(ctx, lx1, ly1, 2, 2, rgbColor);
      px(ctx, lx2, ly2, 2, 2, rgbColorAlt);
      break;
    }

    // --- NEW FLOOR LAMPS ---
    case 'corner_floor_lamp': {
      topY = -31;
      halfW = 9;
      // Brass base & slender pole
      px(ctx, -5, -1, 10, 3, '#7C5A24');
      px(ctx, -4, -2, 8, 2, '#C9963B');
      px(ctx, -1, -21, 2, 20, '#B5842A');
      px(ctx, 0, -21, 1, 20, '#E6BA5C');
      // Warm cream fabric shade with soft glowing bottom edge
      const warmShade = Math.sin(timeSec * 2.6) > 0 ? '#FFF3C4' : '#FFE8A1';
      px(ctx, -6, -30, 12, 10, '#E8C57B');
      px(ctx, -5, -29, 10, 8, warmShade);
      px(ctx, -4, -31, 8, 2, '#B5842A');
      px(ctx, -5, -21, 10, 2, '#FFFFFF');
      break;
    }

    case 'desk_lamp_stand': {
      topY = -24;
      halfW = 9;
      // Small wooden side stand
      px(ctx, -7, -10, 14, 12, '#6A3F25');
      px(ctx, -6, -9, 12, 10, '#8A5432');
      px(ctx, -7, -11, 14, 2, '#B57444');
      // Classic green/brass study desk lamp on top
      px(ctx, -3, -13, 6, 2, '#B5842A');
      px(ctx, -1, -19, 2, 6, '#D4A138');
      px(ctx, 0, -21, 5, 2, '#D4A138');
      // Glowing amber lamp hood
      px(ctx, 2, -20, 6, 4, '#2E7D52');
      px(ctx, 3, -16, 4, 2, '#FFF2B2');
      break;
    }

    // --- NEW MARMARA SPECIAL FLOOR ITEMS ---
    case 'marmara_desk_flag': {
      topY = -23;
      halfW = 9;
      // Wooden display plinth
      px(ctx, -6, -8, 12, 10, '#6A3F25');
      px(ctx, -5, -9, 10, 2, '#9B5F35');
      // Brass miniature flagpole + waving Marmara navy flag
      px(ctx, -3, -22, 1, 14, '#E6BA5C');
      px(ctx, -4, -23, 3, 2, '#F2B705');
      const wave = Math.sin(timeSec * 3.5) > 0 ? 1 : 0;
      px(ctx, -2, -21, 11, 8, '#0F3169');
      px(ctx, 7, -21 + wave, 2, 7, '#18468F');
      px(ctx, -2, -21, 11, 1, '#F2B705');
      px(ctx, -2, -14, 11, 1, '#F2B705');
      // Mini white "m" emblem on flag
      px(ctx, 1, -19, 5, 4, '#FFFFFF');
      px(ctx, 2, -18, 3, 2, '#0F3169');
      px(ctx, 3, -18, 1, 2, '#FFFFFF');
      break;
    }

    case 'marmara_club_rug': {
      topY = -10;
      halfW = 16;
      // Flat walkable isometric Marmara Navy & Gold club rug
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(17, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-17, 0);
      ctx.closePath();
      ctx.fillStyle = isHovered ? '#18468F' : '#0F3169';
      ctx.fill();
      ctx.strokeStyle = '#F2B705';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fillStyle = '#1B4B94';
      ctx.fill();

      // Marmara emblem woven in center of rug
      drawMarmaraLogoCanvas(ctx, 0, 0, 8, 0);
      break;
    }

    case 'marmara_tshirt_stand': {
      topY = -28;
      halfW = 11;
      // Wooden retail/club clothing rack frame
      px(ctx, -9, -1, 18, 3, '#5A341E');
      px(ctx, -8, -26, 2, 26, '#7C4928');
      px(ctx, 6, -26, 2, 26, '#7C4928');
      px(ctx, -9, -27, 18, 2, '#A4693E');
      // Hanging Marmara Navy T-Shirt with crisp white/gold crest!
      px(ctx, -2, -25, 4, 2, '#B8C2CC'); // hanger
      px(ctx, -6, -23, 12, 12, '#0F3169');
      px(ctx, -9, -23, 3, 5, '#0F3169'); // sleeve L
      px(ctx, 6, -23, 3, 5, '#0F3169'); // sleeve R
      px(ctx, -2, -23, 4, 2, '#F4F8FF'); // collar
      drawMarmaraLogoCanvas(ctx, 0, -17, 8, 0);
      // Folded stack of club shirts on bottom shelf
      px(ctx, -6, -6, 12, 3, '#1D4E89');
      px(ctx, -5, -9, 10, 3, '#F4F8FF');
      break;
    }

    // --- NEW YEAR THEMED FLOOR ITEMS ---
    case 'newyear_tree': {
      topY = -34;
      halfW = 12;
      // Red decorative tree pot & trunk
      px(ctx, -5, -5, 10, 7, '#B91C1C');
      px(ctx, -6, -6, 12, 2, '#F2B705');
      px(ctx, -2, -9, 4, 4, '#5A341E');
      // Layered pixel evergreen pine tiers
      px(ctx, -11, -13, 22, 6, '#1B5E32');
      px(ctx, -9, -18, 18, 6, '#22723E');
      px(ctx, -7, -23, 14, 6, '#2A8A4B');
      px(ctx, -5, -27, 10, 5, '#34A15A');
      px(ctx, -2, -30, 4, 4, '#3EB567');
      // Sparkling animated ornaments!
      const p = Math.floor(timeSec * 3.2);
      const ornaments: Array<[number, number]> = [
        [-6, -11],
        [4, -12],
        [-1, -14],
        [-5, -17],
        [3, -18],
        [-2, -22],
        [2, -24],
      ];
      ornaments.forEach(([ox, oy], idx) => {
        const c = FESTIVE_LIGHTS[(idx + p) % FESTIVE_LIGHTS.length];
        px(ctx, ox, oy, 2, 2, c);
      });
      // Pulsing golden star on treetop!
      const starCol = p % 2 === 0 ? '#FFE680' : '#F2B705';
      px(ctx, -2, -34, 4, 4, starCol);
      px(ctx, -1, -35, 2, 6, starCol);
      px(ctx, -3, -33, 6, 2, starCol);
      px(ctx, -1, -33, 2, 2, '#FFFFFF');
      break;
    }

    case 'newyear_snowglobe': {
      topY = -22;
      halfW = 9;
      // Wooden mini display table
      px(ctx, -7, -9, 14, 11, '#6A3F25');
      px(ctx, -6, -10, 12, 2, '#9B5F35');
      // Snowglobe dark mahogany base
      px(ctx, -5, -13, 10, 4, '#4A2511');
      px(ctx, -4, -12, 8, 1, '#F2B705');
      // Translucent crystal glass dome
      px(ctx, -5, -21, 10, 8, '#7CC9F5');
      px(ctx, -4, -22, 8, 10, '#BAE6FD');
      // Tiny white snow base & miniature pine inside
      px(ctx, -4, -15, 8, 2, '#FFFFFF');
      px(ctx, -1, -19, 3, 4, '#22723E');
      // Animated falling pixel snowflakes!
      const s1 = Math.floor(timeSec * 4) % 6;
      const s2 = (s1 + 3) % 6;
      px(ctx, -3, -21 + s1, 1, 1, '#FFFFFF');
      px(ctx, 2, -21 + s2, 1, 1, '#FFFFFF');
      px(ctx, 0, -21 + ((s1 + 2) % 5), 1, 1, '#FFFFFF');
      break;
    }

    case 'newyear_gift_boxes': {
      topY = -16;
      halfW = 11;
      // Big red gift box with gold ribbon
      px(ctx, -9, -10, 11, 11, '#C82333');
      px(ctx, -10, -11, 13, 2, '#E53E3E');
      px(ctx, -4, -11, 2, 12, '#F2B705');
      px(ctx, -9, -6, 11, 2, '#F2B705');
      px(ctx, -5, -13, 4, 2, '#FFE680'); // bow
      // Medium Marmara navy gift box with white ribbon
      px(ctx, 1, -8, 9, 9, '#0F3169');
      px(ctx, 0, -9, 11, 2, '#1D4E89');
      px(ctx, 5, -9, 2, 10, '#FFFDF5');
      px(ctx, 1, -4, 9, 2, '#FFFDF5');
      px(ctx, 4, -11, 4, 2, '#FFFFFF');
      // Small emerald gift box stacked on top
      px(ctx, -2, -15, 6, 5, '#2E8B57');
      px(ctx, 0, -15, 2, 5, '#FF5E7E');
      break;
    }

    // Fallback thumbnails for stored starter floor items
    case 'old_desk': {
      topY = -20;
      halfW = 12;
      px(ctx, -11, -10, 22, 6, '#9B5F35');
      px(ctx, -10, -5, 3, 7, '#5A341E');
      px(ctx, 5, -5, 6, 7, '#6B3E24');
      px(ctx, -7, -20, 11, 9, '#DFD4BC');
      px(ctx, -5, -18, 7, 5, '#1B4F4A');
      px(ctx, -4, -17, 4, 1, '#58E6C3');
      break;
    }

    case 'wooden_chair': {
      topY = -17;
      halfW = 8;
      px(ctx, -5, -3, 2, 6, '#5A341E');
      px(ctx, 3, -3, 2, 6, '#4B2A18');
      px(ctx, -6, -7, 12, 4, '#965A32');
      px(ctx, -5, -8, 10, 2, '#C84B31');
      px(ctx, -6, -16, 3, 10, '#7D4927');
      break;
    }

    case 'potted_plant':
    default: {
      topY = -23;
      halfW = 9;
      px(ctx, -5, -7, 10, 8, '#C45B35');
      px(ctx, -6, -9, 12, 3, '#D86C44');
      px(ctx, -1, -15, 2, 8, '#3B7532');
      px(ctx, -7, -15, 6, 4, '#4B8B3B');
      px(ctx, 1, -16, 6, 4, '#5DA849');
      px(ctx, -4, -22, 8, 5, '#7CC95F');
      break;
    }
  }

  ctx.restore();

  const scaledHalfW = Math.round(halfW * scale);
  const scaledTopY = Math.round(topY * scale);
  return {
    x: cx - scaledHalfW,
    y: cy + scaledTopY,
    w: scaledHalfW * 2,
    h: -scaledTopY + Math.round(4 * scale),
    anchorX: cx,
    anchorY: cy + scaledTopY - 2,
  };
}

interface FurnitureSpritePreviewProps {
  itemId: FurnitureId;
  className?: string;
}

/**
 * Reusable crisp pixel-art thumbnail preview component for the Shop cards and Edit Mode inventory tray.
 * Automatically renders wall items straight-on against a mini wall backdrop and floor items on a mini tile!
 */
export const FurnitureSpritePreview: React.FC<FurnitureSpritePreviewProps> = ({
  itemId,
  className = 'w-14 h-14',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 40, 40);

    const placementKind = getItemPlacementKind(itemId);
    if (placementKind === 'wall') {
      // Cozy cream wall swatch behind wall-mounted items
      ctx.fillStyle = '#4B362B';
      ctx.fillRect(3, 3, 34, 34);
      ctx.fillStyle = '#D9C39A';
      ctx.fillRect(5, 5, 30, 24);
      ctx.fillStyle = '#92613B';
      ctx.fillRect(5, 29, 30, 6);
      // Draw straight-on (no isometric skew) inside thumbnail
      ctx.save();
      ctx.translate(20, 20);
      drawWallDecorPreviewStraight(ctx, itemId);
      ctx.restore();
      return;
    }

    // Subtle isometric tile cushion beneath floor preview
    ctx.fillStyle = '#3B2821';
    ctx.beginPath();
    ctx.moveTo(20, 25);
    ctx.lineTo(34, 31);
    ctx.lineTo(20, 37);
    ctx.lineTo(6, 31);
    ctx.closePath();
    ctx.fill();

    if (itemId === 'newyear_tree') {
      drawFurnitureItemSprite(ctx, itemId, 20, 34, 0.8, false, 1, 0.88);
    } else if (itemId === 'marmara_club_rug') {
      drawFurnitureItemSprite(ctx, itemId, 20, 28, 0.8, false, 1, 0.95);
    } else {
      drawFurnitureItemSprite(ctx, itemId, 20, 32, 0.8, false, 1, 0.95);
    }
  }, [itemId]);

  return (
    <canvas
      ref={canvasRef}
      width={40}
      height={40}
      aria-hidden="true"
      className={`pixelated block shrink-0 ${className}`}
    />
  );
};

/**
 * Helper to draw wall items upright without isometric skew inside 40x40 shop cards.
 */
function drawWallDecorPreviewStraight(ctx: CanvasRenderingContext2D, itemId: FurnitureId): void {
  // Temporarily counteract skew by calling drawWallDecorItemSprite at (0,0) with inverse skew!
  ctx.save();
  ctx.transform(1, -0.45, 0, 1, 0, 0);
  drawWallDecorItemSprite(ctx, itemId, 0, 0, 'wall-right', 0.8, false, 1, 1.05);
  ctx.restore();
}
