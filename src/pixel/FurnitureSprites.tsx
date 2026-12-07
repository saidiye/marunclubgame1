import React, { useEffect, useRef } from 'react';
import { FurnitureId } from '../types/game';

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

/**
 * Draws any of the 18 Stage-3 shop items (or starter thumbnails) centered on floor tile (cx, cy)
 * with crisp pixel shading, micro-animations, hover tint, and placement pop-bounce scale.
 */
export function drawFurnitureItemSprite(
  ctx: CanvasRenderingContext2D,
  itemId: FurnitureId,
  cx: number,
  cy: number,
  timeSec: number,
  isHovered = false,
  popProgress = 1 // 0..1 elastic placement bounce
): DrawnSpriteBounds {
  const rgbIdx = Math.floor(timeSec * 3.5) % RGB_CYCLE.length;
  const rgbColor = RGB_CYCLE[rgbIdx];
  const rgbColorAlt = RGB_CYCLE[(rgbIdx + 2) % RGB_CYCLE.length];

  // Elastic pop bounce offset & slight squash when newly placed
  let scaleY = 1;
  let scaleX = 1;
  let liftY = 0;
  if (popProgress < 1) {
    const bounce = Math.sin(popProgress * Math.PI);
    liftY = -Math.round(bounce * 8);
    scaleY = 1 + bounce * 0.16;
    scaleX = 1 - bounce * 0.08;
  }

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy + liftY));
  if (popProgress < 1) {
    ctx.scale(scaleX, scaleY);
  }

  // Hover glow ring under base
  if (isHovered) {
    px(ctx, -11, -1, 22, 5, 'rgba(242, 183, 5, 0.55)');
  }

  // Default ground contact shadow
  px(ctx, -9, 0, 18, 4, 'rgba(20, 12, 8, 0.34)');

  let topY = -24;
  let halfW = 11;

  switch (itemId) {
    case 'office_chair': {
      topY = -20;
      halfW = 9;
      // 5-star caster wheels
      px(ctx, -5, 1, 10, 2, '#2B2F36');
      px(ctx, -1, -5, 2, 7, '#505763');
      // Padded navy seat & armrests
      px(ctx, -6, -8, 12, 4, '#1D4E89');
      px(ctx, -5, -9, 10, 2, '#2B6CB5');
      px(ctx, -7, -11, 2, 4, '#2B2F36');
      px(ctx, 5, -11, 2, 4, '#2B2F36');
      // Ergonomic backrest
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
      // Bucket seat
      px(ctx, -7, -9, 14, 5, '#23262E');
      px(ctx, -6, -8, 12, 1, rgbColor);
      // Tall racing backrest + RGB edge strip!
      px(ctx, -7, -22, 11, 14, '#1A1C22');
      px(ctx, -6, -21, 9, 12, '#2E323D');
      px(ctx, -7, -21, 1, 12, rgbColor);
      px(ctx, 3, -21, 1, 12, rgbColorAlt);
      // Neck pillow
      px(ctx, -4, -19, 5, 3, '#D64933');
      break;
    }

    case 'club_pouf': {
      topY = -13;
      halfW = 10;
      // Plump striped terracotta & gold beanbag pouf
      px(ctx, -9, -8, 18, 9, '#C85A32');
      px(ctx, -8, -10, 16, 3, '#DE734B');
      px(ctx, -6, -12, 12, 2, '#E88B66');
      px(ctx, -9, -5, 18, 2, '#F2B705'); // golden accent band
      px(ctx, -3, -11, 6, 1, '#FFF2C2'); // top stitch highlight
      px(ctx, -9, 0, 18, 1, '#1A110F');
      break;
    }

    case 'meeting_table': {
      topY = -17;
      halfW = 14;
      // Legs
      px(ctx, -10, -8, 3, 10, '#5A341E');
      px(ctx, 7, -8, 3, 10, '#4A2B18');
      px(ctx, -1, -6, 3, 9, '#3D2213');
      // Large round-isometric oak tabletop
      px(ctx, -13, -13, 26, 7, '#9B5F35');
      px(ctx, -11, -15, 22, 3, '#B57444');
      px(ctx, -13, -7, 26, 2, '#6B3E24');
      // Notebook & two çay glasses on table
      px(ctx, -7, -14, 7, 4, '#FBF2DC');
      px(ctx, -6, -13, 5, 1, '#245791');
      px(ctx, 3, -14, 3, 3, '#B4381E');
      px(ctx, 7, -12, 3, 3, '#B4381E');
      break;
    }

    case 'grumpy_printer': {
      topY = -20;
      halfW = 10;
      // Small stand
      px(ctx, -7, -7, 14, 9, '#6B4229');
      px(ctx, -6, -6, 12, 7, '#875436');
      // Printer body
      px(ctx, -9, -15, 18, 9, '#D8D0C0');
      px(ctx, -8, -16, 16, 2, '#EFEAE0');
      px(ctx, -9, -7, 18, 1, '#1A110F');
      // Paper input top & animated jammed paper wobble
      const jam = Math.floor(timeSec * 4) % 4 === 0 ? 1 : 0;
      px(ctx, -4, -20 + jam, 8, 5, '#FFFFFF');
      px(ctx, -3, -18 + jam, 5, 1, '#8A94A6');
      // Output slot
      px(ctx, -6, -10, 12, 2, '#3D3732');
      // Blinking grumpy orange/red error LED!
      const ledBlink = Math.floor(timeSec * 5) % 2 === 0;
      px(ctx, 5, -13, 2, 2, ledBlink ? '#FF4D2E' : '#F2B705');
      break;
    }

    case 'desktop_pc': {
      topY = -25;
      halfW = 12;
      // Compact modern desk
      px(ctx, -11, -9, 22, 4, '#6A4125');
      px(ctx, -10, -10, 20, 2, '#9B5F35');
      px(ctx, -10, -6, 2, 8, '#4A2B18');
      px(ctx, 8, -6, 2, 8, '#4A2B18');
      // Sleek PC tower
      px(ctx, 4, -18, 6, 9, '#232830');
      px(ctx, 5, -17, 1, 7, '#38BDF8'); // blue LED strip
      // Widescreen monitor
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
      // Black tech desk
      px(ctx, -13, -9, 26, 4, '#242830');
      px(ctx, -12, -10, 24, 1, rgbColor); // RGB desk trim!
      px(ctx, -12, -5, 2, 7, '#16191F');
      px(ctx, 10, -5, 2, 7, '#16191F');
      // Left monitor (RGB waveform)
      px(ctx, -13, -23, 12, 10, '#14171C');
      px(ctx, -12, -22, 10, 8, '#1B1F3B');
      px(ctx, -11, -19, 8, 2, rgbColor);
      px(ctx, -10, -16, 6, 1, '#FFFFFF');
      // Right monitor (code/graph)
      px(ctx, 1, -23, 12, 10, '#14171C');
      px(ctx, 2, -22, 10, 8, '#142E2B');
      px(ctx, 3, -20, 7, 1, rgbColorAlt);
      px(ctx, 3, -18, 8, 2, '#4ADE80');
      // Stands & RGB keyboard
      px(ctx, -8, -13, 2, 3, '#4A525E');
      px(ctx, 6, -13, 2, 3, '#4A525E');
      px(ctx, -5, -11, 10, 2, rgbColorAlt);
      break;
    }

    case 'smart_board': {
      topY = -30;
      halfW = 13;
      // Wheeled aluminum stand
      px(ctx, -9, -6, 2, 8, '#7A828E');
      px(ctx, 7, -6, 2, 8, '#7A828E');
      px(ctx, -10, 1, 4, 2, '#2B2F36');
      px(ctx, 6, 1, 4, 2, '#2B2F36');
      // Interactive bright board
      px(ctx, -12, -28, 24, 22, '#2C3440');
      px(ctx, -10, -26, 20, 18, '#E6F5FF');
      // Animated glowing sine wave physics projection!
      for (let i = 0; i < 16; i++) {
        const wy = Math.round(Math.sin(timeSec * 4 + i * 0.55) * 3);
        px(ctx, -8 + i, -17 + wy, 1, 2, '#1D4E89');
      }
      px(ctx, -8, -24, 8, 1, '#C84B31'); // header bar
      px(ctx, 5, -10, 4, 1, '#4ADE80');
      break;
    }

    case 'water_dispenser': {
      topY = -28;
      halfW = 8;
      // White cooler body
      px(ctx, -6, -15, 12, 17, '#E8ECF0');
      px(ctx, -5, -14, 10, 15, '#F9FBFD');
      px(ctx, -6, -15, 12, 1, '#1A110F');
      // Red & Blue taps
      px(ctx, -4, -10, 3, 2, '#D64933');
      px(ctx, 1, -10, 3, 2, '#245791');
      px(ctx, -4, -7, 8, 2, '#BCC6D1'); // drip tray
      // Translucent blue water jug (damacana)
      px(ctx, -5, -26, 10, 11, '#4FA8E0');
      px(ctx, -4, -25, 8, 9, '#7CC9F5');
      px(ctx, -3, -27, 6, 2, '#3584B8');
      // Animated rising pixel bubble inside the jug!
      const bubbleY = -17 - (Math.floor(timeSec * 5) % 8);
      px(ctx, -1 + (Math.floor(timeSec * 2) % 2), bubbleY, 2, 2, '#FFFFFF');
      break;
    }

    case 'tea_samovar': {
      topY = -27;
      halfW = 9;
      // Wooden tea counter cabinet
      px(ctx, -8, -10, 16, 12, '#6E4125');
      px(ctx, -7, -9, 14, 10, '#8A5432');
      // Gleaming steel & brass Samovar urn
      px(ctx, -5, -20, 10, 11, '#B8C2CC');
      px(ctx, -4, -19, 4, 9, '#E6EEF5'); // metallic shine
      px(ctx, -6, -17, 1, 4, '#5A341E'); // handle L
      px(ctx, 5, -17, 1, 4, '#5A341E'); // handle R
      px(ctx, -1, -13, 2, 2, '#F2B705'); // brass tap
      // Glowing amber heat indicator
      const glow = Math.floor(timeSec * 3) % 2 === 0 ? '#FF6B35' : '#F2B705';
      px(ctx, -1, -10, 2, 1, glow);
      // Porcelain teapot on top!
      px(ctx, -3, -24, 6, 4, '#FFFDF7');
      px(ctx, -2, -25, 4, 1, '#C84B31'); // red lid
      // Animated rising çay steam!
      const s1 = Math.floor(timeSec * 4) % 5;
      px(ctx, -1 + (s1 % 2), -27 - s1, 1, 2, 'rgba(255, 250, 240, 0.85)');
      px(ctx, 2, -26 - ((s1 + 2) % 5), 1, 1, 'rgba(255, 250, 240, 0.65)');
      break;
    }

    case 'coffee_machine': {
      topY = -24;
      halfW = 9;
      // Side cabinet
      px(ctx, -8, -10, 16, 12, '#5A3624');
      px(ctx, -7, -9, 14, 10, '#784830');
      // Coffee brewer body
      px(ctx, -6, -21, 12, 12, '#2B2F36');
      px(ctx, -5, -20, 10, 3, '#4A525E');
      px(ctx, 3, -19, 1, 1, '#FF4D2E'); // hot LED
      // Glass carafe filled with dark coffee
      px(ctx, -4, -15, 7, 5, '#1D4E89');
      px(ctx, -3, -13, 5, 3, '#4A2511');
      // Rising coffee steam!
      const cs = Math.floor(timeSec * 3.5) % 4;
      px(ctx, -2, -23 - cs, 1, 2, 'rgba(255, 245, 230, 0.8)');
      px(ctx, 1, -22 - ((cs + 2) % 4), 1, 1, 'rgba(255, 245, 230, 0.65)');
      break;
    }

    case 'mini_fridge': {
      topY = -23;
      halfW = 9;
      // Rounded retro cream-silver mini fridge
      px(ctx, -8, -21, 16, 22, '#DCE4EA');
      px(ctx, -7, -22, 14, 2, '#F0F5F8');
      px(ctx, 5, -21, 3, 22, '#B6C2CC');
      px(ctx, -8, -14, 16, 1, '#9BA8B4'); // freezer divider
      px(ctx, -6, -18, 1, 3, '#525C66'); // handle top
      px(ctx, -6, -11, 1, 4, '#525C66'); // handle bottom
      // Colorful Fizik Kulübü fridge magnets!
      px(ctx, -2, -19, 3, 2, '#1D4E89');
      px(ctx, 2, -11, 2, 2, '#F2B705');
      px(ctx, -1, -8, 2, 2, '#D64933');
      break;
    }

    case 'corner_cactus': {
      topY = -23;
      halfW = 8;
      // Terracotta pot
      px(ctx, -5, -7, 10, 8, '#C45B35');
      px(ctx, -6, -9, 12, 3, '#D96D43');
      // Ribbed green saguaro cactus
      px(ctx, -3, -20, 6, 12, '#3F8C42');
      px(ctx, -2, -21, 4, 12, '#59B35C');
      // Cactus arms
      px(ctx, -7, -16, 4, 3, '#3F8C42');
      px(ctx, -7, -19, 2, 4, '#59B35C');
      px(ctx, 3, -14, 4, 3, '#3F8C42');
      px(ctx, 5, -17, 2, 4, '#59B35C');
      // Cute pink flower on top gently bobbing
      const bob = Math.sin(timeSec * 2.4) > 0.4 ? -1 : 0;
      px(ctx, -1, -23 + bob, 3, 2, '#FF7AA2');
      px(ctx, 0, -23 + bob, 1, 1, '#FFE680');
      break;
    }

    case 'newton_cradle': {
      topY = -22;
      halfW = 10;
      // Pedestal table
      px(ctx, -8, -9, 16, 10, '#6A3F25');
      px(ctx, -7, -10, 14, 2, '#965A32');
      // Metallic cradle frame
      px(ctx, -7, -20, 14, 1, '#B8C2CC');
      px(ctx, -7, -20, 1, 10, '#B8C2CC');
      px(ctx, 6, -20, 1, 10, '#B8C2CC');
      // 5 Steel balls with alternating left/right Newton swing animation!
      const phase = Math.sin(timeSec * 5.2);
      const leftSwing = phase < 0 ? Math.round(phase * 3) : 0;
      const rightSwing = phase > 0 ? Math.round(phase * 3) : 0;
      // Middle 3 stationary balls
      px(ctx, -3, -14, 2, 2, '#E2E8F0');
      px(ctx, -1, -14, 2, 2, '#CBD5E1');
      px(ctx, 1, -14, 2, 2, '#E2E8F0');
      // Swinging end balls
      px(ctx, -5 + leftSwing, -14 - Math.abs(leftSwing) * 0.5, 2, 2, '#FFFFFF');
      px(ctx, 3 + rightSwing, -14 - Math.abs(rightSwing) * 0.5, 2, 2, '#FFFFFF');
      break;
    }

    case 'schrodinger_box': {
      topY = -20;
      halfW = 10;
      // Cardboard cube box
      px(ctx, -8, -12, 16, 13, '#C78E51');
      px(ctx, -7, -14, 14, 3, '#DFA76A');
      px(ctx, 4, -12, 4, 13, '#A6703B');
      px(ctx, -8, -12, 16, 1, '#5A3624'); // tape seam
      // Cute peeking ginger cat ears occasionally popping out of the quantum box!
      const peek = Math.sin(timeSec * 2.2) > 0.25 ? 1 : 0;
      if (peek) {
        px(ctx, -4, -17, 2, 3, '#E08A3C');
        px(ctx, 2, -17, 2, 3, '#E08A3C');
        px(ctx, -3, -15, 6, 2, '#E08A3C');
        px(ctx, -2, -15, 1, 1, '#1A110F');
        px(ctx, 1, -15, 1, 1, '#1A110F');
      }
      // Floating glowing "?" quantum indicator
      const qBob = Math.round(Math.sin(timeSec * 4));
      px(ctx, -1, -22 + qBob, 3, 1, '#F2B705');
      px(ctx, 1, -21 + qBob, 1, 2, '#F2B705');
      px(ctx, 0, -18 + qBob, 1, 1, '#FFE680');
      break;
    }

    case 'physics_chalkboard': {
      topY = -30;
      halfW = 13;
      // Wooden easel legs
      px(ctx, -8, -8, 2, 10, '#6E4125');
      px(ctx, 6, -8, 2, 10, '#6E4125');
      px(ctx, -1, -5, 2, 7, '#4A2B18');
      // Wooden frame + dark green chalkboard
      px(ctx, -12, -28, 24, 21, '#7C4928');
      px(ctx, -10, -26, 20, 17, '#1E3D2F');
      // Crisp white chalk physics formulas (E=mc², F=ma, wave)
      px(ctx, -8, -23, 6, 1, '#FBF4E4');
      px(ctx, -8, -21, 9, 1, '#F2B705');
      px(ctx, -8, -18, 12, 1, '#E2F1E7');
      px(ctx, -6, -15, 8, 1, '#7DD3FC');
      px(ctx, 4, -23, 4, 4, '#FBF4E4');
      px(ctx, 5, -22, 2, 2, '#1E3D2F');
      // Chalk & eraser on ledge
      px(ctx, -8, -9, 3, 1, '#FFFFFF');
      px(ctx, 4, -10, 4, 2, '#C85A32');
      break;
    }

    case 'einstein_bust': {
      topY = -28;
      halfW = 9;
      // Marble column pedestal
      px(ctx, -6, -2, 12, 3, '#D8D4CC');
      px(ctx, -5, -14, 10, 12, '#ECE8DF');
      px(ctx, -4, -13, 2, 10, '#FFFFFF');
      px(ctx, 2, -13, 2, 10, '#CFC9BE');
      px(ctx, -6, -16, 12, 2, '#FFFFFF');
      // Marble Einstein bust with iconic wild hair & mustache!
      px(ctx, -4, -23, 8, 7, '#F5F2EB');
      px(ctx, -6, -25, 12, 4, '#FFFFFF'); // wild hair puffs
      px(ctx, -7, -23, 2, 4, '#E0DCD3');
      px(ctx, 5, -23, 2, 4, '#E0DCD3');
      px(ctx, -3, -21, 2, 1, '#7A756C'); // eyes
      px(ctx, 1, -21, 2, 1, '#7A756C');
      px(ctx, -3, -18, 6, 2, '#D8D4CC'); // iconic mustache!
      break;
    }

    case 'disco_ball': {
      topY = -28;
      halfW = 10;
      // Chrome tripod stand
      px(ctx, -6, 0, 12, 2, '#3D424A');
      px(ctx, -1, -18, 2, 18, '#B8C2CC');
      // Spinning disco sphere
      px(ctx, -5, -26, 10, 10, '#CBD5E1');
      px(ctx, -4, -27, 8, 12, '#E2E8F0');
      // Animated shimmering disco facets
      px(ctx, -3 + (rgbIdx % 3), -24, 2, 2, rgbColor);
      px(ctx, 1 - (rgbIdx % 2), -20, 2, 2, rgbColorAlt);
      px(ctx, -2, -21, 2, 2, '#FFFFFF');
      // Rotating RGB light beams scattered on floor!
      const lx1 = Math.round(Math.cos(timeSec * 3) * 11);
      const ly1 = Math.round(Math.sin(timeSec * 3) * 4);
      const lx2 = Math.round(Math.cos(timeSec * 3 + 2.2) * 10);
      const ly2 = Math.round(Math.sin(timeSec * 3 + 2.2) * 4);
      px(ctx, lx1, ly1, 2, 2, rgbColor);
      px(ctx, lx2, ly2, 2, 2, rgbColorAlt);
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

  return {
    x: cx - halfW,
    y: cy + topY,
    w: halfW * 2,
    h: -topY + 4,
    anchorX: cx,
    anchorY: cy + topY - 2,
  };
}

interface FurnitureSpritePreviewProps {
  itemId: FurnitureId;
  className?: string;
}

/**
 * Reusable crisp pixel-art thumbnail preview component for the Shop cards and Edit Mode inventory tray.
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

    // Subtle isometric tile cushion beneath preview
    ctx.fillStyle = '#3B2821';
    ctx.beginPath();
    ctx.moveTo(20, 25);
    ctx.lineTo(34, 31);
    ctx.lineTo(20, 37);
    ctx.lineTo(6, 31);
    ctx.closePath();
    ctx.fill();

    drawFurnitureItemSprite(ctx, itemId, 20, 32, 0.8, false, 1);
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
