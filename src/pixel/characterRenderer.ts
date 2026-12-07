import { HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES } from '../data/characterOptions';
import { CharacterAppearance } from '../types/game';

export type CharacterPose = 'idle' | 'walking' | 'sitting' | 'excited';
export type FacingDir = 'se' | 'sw' | 'ne' | 'nw';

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

function findShade(hex: string, palette: Array<{ hex: string; shade: string }>): string {
  const match = palette.find((p) => p.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.shade : hex;
}

export interface DrawCharacterParams {
  cx: number;
  cy: number; // foot ground anchor
  appearance: CharacterAppearance;
  pose: CharacterPose;
  facing: FacingDir;
  walkPhase: number;
  timeSec: number;
  isBlinking: boolean;
  excitedTimer: number;
  showShadow?: boolean;
  isHovered?: boolean;
}

/**
 * Shared 1:1 pixel-art character sprite renderer used across:
 * 1) 6x6 Isometric Club Room
 * 2) Live Character Customizer Preview
 * 3) Mini HUD Pixel Portrait
 *
 * Guarantees exact visual fidelity for skin tone, 6 hair styles, 6 outfits (including Lab Coat),
 * and 5 accessories across all poses and directions.
 */
export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  params: DrawCharacterParams
): { headTopY: number; headCenterY: number } {
  const {
    cx,
    cy,
    appearance,
    pose,
    facing,
    walkPhase,
    timeSec,
    isBlinking,
    excitedTimer,
    showShadow = true,
    isHovered = false,
  } = params;

  const skin = appearance.skinColor;
  const skinShade = findShade(skin, SKIN_TONES);
  const hair = appearance.hairColor;
  const hairLight = findShade(hair, HAIR_COLORS);
  const outfit = appearance.outfitColor;
  const outfitLight = findShade(outfit, OUTFIT_COLORS);

  // Motion offsets
  let yOffset = 0;
  if (pose === 'walking') {
    yOffset = -Math.abs(Math.round(Math.sin(walkPhase * Math.PI * 2) * 2));
  } else if (pose === 'excited' && excitedTimer > 0) {
    yOffset = -Math.round(Math.sin(excitedTimer * Math.PI * 5) * 4);
  } else if (pose === 'sitting') {
    yOffset = -4;
  }

  const breath =
    pose === 'idle' || pose === 'sitting'
      ? Math.sin(timeSec * 3.1) > 0.35
        ? -1
        : 0
      : 0;

  if (showShadow && pose !== 'sitting') {
    px(ctx, cx - 5, cy, 10, 3, 'rgba(20, 12, 8, 0.36)');
  }
  if (isHovered) {
    px(ctx, cx - 6, cy + 1, 12, 2, '#F2B705');
  }

  const baseY = cy + yOffset;
  const facingBack = facing === 'ne' || facing === 'nw' || pose === 'sitting';
  const eyeShift = facing === 'se' ? 1 : -1;

  // --- 1. LEGS & SHOES ---
  if (pose === 'sitting') {
    px(ctx, cx - 2, baseY - 2, 3, 5, '#2C3A4E');
    px(ctx, cx + 2, baseY - 3, 3, 5, '#253142');
    px(ctx, cx - 2, baseY + 2, 3, 2, '#4A2B18');
    px(ctx, cx + 2, baseY + 1, 3, 2, '#4A2B18');
  } else {
    const stride =
      pose === 'walking' ? Math.round(Math.sin(walkPhase * Math.PI * 2) * 2) : 0;
    px(ctx, cx - 4, baseY - 5 + Math.max(0, -stride), 3, 5, '#2C3A4E');
    px(ctx, cx - 4, baseY - 1 + Math.max(0, -stride), 3, 2, '#3D251E');
    px(ctx, cx + 1, baseY - 5 + Math.max(0, stride), 3, 5, '#243040');
    px(ctx, cx + 1, baseY - 1 + Math.max(0, stride), 3, 2, '#3D251E');
  }

  // --- 2. TORSO & OUTFIT STYLES ---
  const bodyY = baseY - 13 + breath;
  const isLabCoat = appearance.outfitStyle === 'labcoat';
  const bodyMain = isLabCoat ? '#F4F1E8' : outfit;
  const bodyHighlight = isLabCoat ? '#FFFFFF' : outfitLight;

  // Main torso fill + crisp pixel outline
  px(ctx, cx - 5, bodyY, 10, 8, bodyMain);
  px(ctx, cx - 4, bodyY + 1, 8, 6, bodyHighlight);
  px(ctx, cx - 6, bodyY + 1, 1, 6, '#1A110F');
  px(ctx, cx + 5, bodyY + 1, 1, 6, '#1A110F');
  px(ctx, cx - 5, bodyY + 8, 10, 1, '#1A110F');

  // Outfit-specific pixel details (front view)
  if (!facingBack) {
    switch (appearance.outfitStyle) {
      case 'hoodie':
        // Hood strings & kangaroo pocket
        px(ctx, cx - 2, bodyY + 1, 1, 3, '#FBF4E4');
        px(ctx, cx + 1, bodyY + 1, 1, 3, '#FBF4E4');
        px(ctx, cx - 3, bodyY + 5, 6, 2, outfit);
        px(ctx, cx - 1, bodyY + 2, 2, 2, '#F2B705'); // subtle FEK gold pin
        break;
      case 'shirt':
        // Crisp white collar + center buttons
        px(ctx, cx - 3, bodyY, 2, 2, '#FBF4E4');
        px(ctx, cx + 1, bodyY, 2, 2, '#FBF4E4');
        px(ctx, cx, bodyY + 1, 1, 6, '#1A110F');
        px(ctx, cx - 1, bodyY + 2, 1, 1, '#FBF4E4');
        px(ctx, cx - 1, bodyY + 5, 1, 1, '#FBF4E4');
        break;
      case 'sweater':
        // Warm horizontal knit stripe + ribbed hem
        px(ctx, cx - 5, bodyY + 2, 10, 2, '#FBF2DC');
        px(ctx, cx - 5, bodyY + 3, 10, 1, '#F2B705');
        px(ctx, cx - 5, bodyY + 7, 10, 1, outfit);
        break;
      case 'jacket':
        // Open jacket lapels over cream inner tee
        px(ctx, cx - 2, bodyY, 4, 7, '#FBF4E4');
        px(ctx, cx - 3, bodyY + 1, 1, 6, '#1A110F');
        px(ctx, cx + 2, bodyY + 1, 1, 6, '#1A110F');
        px(ctx, cx - 4, bodyY + 4, 1, 2, '#F2B705');
        break;
      case 'tshirt':
        // Crew neck + sporty physics atom graphic pixel
        px(ctx, cx - 2, bodyY, 4, 1, skin);
        px(ctx, cx - 1, bodyY + 3, 2, 2, '#F2B705');
        px(ctx, cx - 2, bodyY + 4, 4, 1, '#FFF2A6');
        break;
      case 'labcoat':
        // Iconic White Physics Lab Coat over colored inner shirt + coat skirt & pocket!
        px(ctx, cx - 2, bodyY, 4, 5, outfit); // colored inner shirt
        px(ctx, cx - 1, bodyY + 1, 2, 3, outfitLight);
        px(ctx, cx - 5, bodyY + 7, 4, 3, '#ECE7DA'); // lab coat left hem
        px(ctx, cx + 1, bodyY + 7, 4, 3, '#ECE7DA'); // lab coat right hem
        px(ctx, cx + 2, bodyY + 4, 2, 2, '#D5CEBE'); // chest pocket + pen
        px(ctx, cx + 2, bodyY + 3, 1, 1, '#1D4E89');
        break;
    }
  } else if (isLabCoat) {
    // Back of lab coat extends slightly longer
    px(ctx, cx - 5, bodyY + 7, 10, 2, '#E6E0D2');
  }

  // --- 3. ARMS ---
  const armSwing =
    pose === 'walking'
      ? Math.round(Math.sin(walkPhase * Math.PI * 2) * 2)
      : pose === 'sitting'
        ? Math.floor(timeSec * 8) % 2
        : 0;

  const sleeveColor = isLabCoat ? '#E6E0D2' : outfit;
  if (pose === 'sitting') {
    px(ctx, cx + 4, bodyY + 2 - armSwing, 3, 3, sleeveColor);
    px(ctx, cx + 6, bodyY + 3 - armSwing, 2, 2, skin);
  } else if (appearance.outfitStyle === 'tshirt') {
    // Short sleeves showing skin forearms
    px(ctx, cx - 6, bodyY + 1 + armSwing, 2, 3, sleeveColor);
    px(ctx, cx + 4, bodyY + 1 - armSwing, 2, 3, sleeveColor);
    px(ctx, cx - 6, bodyY + 4 + armSwing, 2, 4, skin);
    px(ctx, cx + 4, bodyY + 4 - armSwing, 2, 4, skin);
  } else {
    px(ctx, cx - 6, bodyY + 2 + armSwing, 2, 5, sleeveColor);
    px(ctx, cx + 4, bodyY + 2 - armSwing, 2, 5, sleeveColor);
    px(ctx, cx - 6, bodyY + 6 + armSwing, 2, 2, skin);
    px(ctx, cx + 4, bodyY + 6 - armSwing, 2, 2, skin);
  }

  // --- 4. HEAD & FACE ---
  const headY = bodyY - 9;

  // Back hair layer for long hair behind shoulders
  if (appearance.hairStyle === 'long') {
    px(ctx, cx - 6, headY + 4, 12, 8, hair);
    px(ctx, cx - 7, headY + 5, 1, 6, '#1A110F');
    px(ctx, cx + 6, headY + 5, 1, 6, '#1A110F');
  }

  // Skin head box + crisp outline
  px(ctx, cx - 5, headY, 10, 9, skin);
  px(ctx, cx - 5, headY + 8, 10, 1, skinShade); // chin shadow
  px(ctx, cx - 6, headY + 1, 1, 7, '#1A110F');
  px(ctx, cx + 5, headY + 1, 1, 7, '#1A110F');
  px(ctx, cx - 5, headY - 1, 10, 1, '#1A110F');

  // --- 5. HAIR STYLES (6 DISTINCT PIXEL SILHOUETTES) ---
  let hairTopY = headY - 2;
  switch (appearance.hairStyle) {
    case 'short':
      px(ctx, cx - 5, headY - 1, 10, 4, hair);
      px(ctx, cx - 6, headY, 2, 4, hair);
      px(ctx, cx + 4, headY, 2, 3, hair);
      px(ctx, cx - 3, headY, 4, 1, hairLight);
      break;
    case 'long':
      px(ctx, cx - 5, headY - 1, 10, 4, hair);
      px(ctx, cx - 6, headY, 2, 11, hair);
      px(ctx, cx + 4, headY, 2, 11, hair);
      px(ctx, cx - 3, headY, 5, 1, hairLight);
      break;
    case 'curly':
      hairTopY = headY - 4;
      px(ctx, cx - 6, headY - 2, 12, 5, hair);
      px(ctx, cx - 5, headY - 3, 10, 2, hair);
      px(ctx, cx - 7, headY, 2, 5, hair);
      px(ctx, cx + 5, headY, 2, 5, hair);
      px(ctx, cx - 4, headY - 2, 2, 2, hairLight);
      px(ctx, cx + 1, headY - 2, 2, 2, hairLight);
      px(ctx, cx - 6, headY + 1, 1, 2, hairLight);
      break;
    case 'bun':
      hairTopY = headY - 5;
      // Top bun
      px(ctx, cx - 2, headY - 5, 5, 4, hair);
      px(ctx, cx - 1, headY - 4, 3, 1, hairLight);
      px(ctx, cx - 2, headY - 2, 5, 1, '#F2B705'); // hair tie accent
      // Base hairline
      px(ctx, cx - 5, headY - 1, 10, 4, hair);
      px(ctx, cx - 6, headY, 2, 4, hair);
      px(ctx, cx + 4, headY, 2, 4, hair);
      break;
    case 'messy':
      hairTopY = headY - 4;
      px(ctx, cx - 5, headY - 1, 10, 4, hair);
      // Spiky tousled tufts
      px(ctx, cx - 5, headY - 3, 2, 2, hair);
      px(ctx, cx - 2, headY - 4, 3, 3, hair);
      px(ctx, cx + 2, headY - 3, 3, 2, hair);
      px(ctx, cx - 6, headY, 2, 4, hair);
      px(ctx, cx + 4, headY, 2, 4, hair);
      px(ctx, cx - 1, headY - 2, 3, 1, hairLight);
      break;
    case 'beanie':
      hairTopY = headY - 5;
      // Hair peeking at temples
      px(ctx, cx - 6, headY + 2, 2, 3, hair);
      px(ctx, cx + 4, headY + 2, 2, 3, hair);
      // Cozy knit beanie (uses hairColor as beanie tint or warm contrast!)
      px(ctx, cx - 5, headY - 3, 10, 5, hair);
      px(ctx, cx - 4, headY - 4, 8, 2, hair);
      px(ctx, cx - 1, headY - 5, 3, 2, hairLight); // pom-pom
      px(ctx, cx - 6, headY + 1, 12, 2, hairLight); // ribbed brim
      px(ctx, cx - 5, headY + 2, 10, 1, '#1A110F');
      break;
  }

  // --- 6. FACIAL FEATURES ---
  if (facingBack) {
    px(ctx, cx - 5, headY + 1, 10, 6, hair);
    px(ctx, cx - 3, headY + 2, 5, 2, hairLight);
    if (appearance.hairStyle === 'long') {
      px(ctx, cx - 5, headY + 7, 10, 5, hair);
    }
  } else {
    if (isBlinking) {
      px(ctx, cx - 3 + eyeShift, headY + 5, 2, 1, '#1A110F');
      px(ctx, cx + 1 + eyeShift, headY + 5, 2, 1, '#1A110F');
    } else {
      px(ctx, cx - 3 + eyeShift, headY + 4, 2, 2, '#1A110F');
      px(ctx, cx + 1 + eyeShift, headY + 4, 2, 2, '#1A110F');
      px(ctx, cx - 3 + eyeShift, headY + 4, 1, 1, '#FFFFFF');
      px(ctx, cx + 1 + eyeShift, headY + 4, 1, 1, '#FFFFFF');
    }
    // Rosy cheeks
    px(ctx, cx - 4 + eyeShift, headY + 6, 1, 1, '#E68A7C');
    px(ctx, cx + 3 + eyeShift, headY + 6, 1, 1, '#E68A7C');
    if (pose === 'excited') {
      px(ctx, cx - 1 + eyeShift, headY + 7, 2, 1, '#B84A39');
    }
  }

  // --- 7. ACCESSORIES (5 OPTIONS) ---
  if (!facingBack) {
    if (appearance.accessory === 'round_glasses') {
      // Classic round physics professor / student glasses
      px(ctx, cx - 4 + eyeShift, headY + 3, 4, 1, '#2B221E');
      px(ctx, cx - 4 + eyeShift, headY + 6, 4, 1, '#2B221E');
      px(ctx, cx - 4 + eyeShift, headY + 4, 1, 2, '#2B221E');
      px(ctx, cx - 1 + eyeShift, headY + 4, 1, 2, '#2B221E');
      px(ctx, cx + eyeShift, headY + 4, 1, 1, '#2B221E'); // bridge
      px(ctx, cx + 1 + eyeShift, headY + 3, 4, 1, '#2B221E');
      px(ctx, cx + 1 + eyeShift, headY + 6, 4, 1, '#2B221E');
      px(ctx, cx + 1 + eyeShift, headY + 4, 1, 2, '#2B221E');
      px(ctx, cx + 4 + eyeShift, headY + 4, 1, 2, '#2B221E');
      px(ctx, cx - 3 + eyeShift, headY + 4, 1, 1, 'rgba(180,230,255,0.6)');
      px(ctx, cx + 2 + eyeShift, headY + 4, 1, 1, 'rgba(180,230,255,0.6)');
    } else if (appearance.accessory === 'square_glasses') {
      px(ctx, cx - 4 + eyeShift, headY + 3, 4, 4, 'rgba(180,230,255,0.22)');
      px(ctx, cx + 1 + eyeShift, headY + 3, 4, 4, 'rgba(180,230,255,0.22)');
      // Crisp square frame
      px(ctx, cx - 5 + eyeShift, headY + 3, 5, 1, '#1A110F');
      px(ctx, cx - 5 + eyeShift, headY + 6, 5, 1, '#1A110F');
      px(ctx, cx - 5 + eyeShift, headY + 3, 1, 4, '#1A110F');
      px(ctx, cx - 1 + eyeShift, headY + 3, 1, 4, '#1A110F');
      px(ctx, cx + eyeShift, headY + 4, 1, 1, '#1A110F');
      px(ctx, cx + 1 + eyeShift, headY + 3, 5, 1, '#1A110F');
      px(ctx, cx + 1 + eyeShift, headY + 6, 5, 1, '#1A110F');
      px(ctx, cx + 1 + eyeShift, headY + 3, 1, 4, '#1A110F');
      px(ctx, cx + 5 + eyeShift, headY + 3, 1, 4, '#1A110F');
    } else if (appearance.accessory === 'sunglasses') {
      px(ctx, cx - 4 + eyeShift, headY + 3, 4, 3, '#17171A');
      px(ctx, cx + 1 + eyeShift, headY + 3, 4, 3, '#17171A');
      px(ctx, cx - 5 + eyeShift, headY + 3, 10, 1, '#17171A');
      px(ctx, cx - 3 + eyeShift, headY + 4, 1, 1, '#7DD3FC'); // cool glare
      px(ctx, cx + 2 + eyeShift, headY + 4, 1, 1, '#7DD3FC');
    }
  }

  // Headphones wrap around head in both front and back views
  if (appearance.accessory === 'headphones') {
    px(ctx, cx - 6, headY - 2, 12, 1, '#D64933'); // headband top
    px(ctx, cx - 6, headY - 1, 1, 4, '#D64933');
    px(ctx, cx + 5, headY - 1, 1, 4, '#D64933');
    px(ctx, cx - 7, headY + 3, 2, 4, '#2B1C17'); // left earcup
    px(ctx, cx - 7, headY + 4, 1, 2, '#F2B705');
    px(ctx, cx + 5, headY + 3, 2, 4, '#2B1C17'); // right earcup
    px(ctx, cx + 6, headY + 4, 1, 2, '#F2B705');
  }

  // Excited pixel sparkle
  if (pose === 'excited' && excitedTimer > 0) {
    px(ctx, cx - 1, hairTopY - 4, 3, 3, '#F2B705');
    px(ctx, cx, hairTopY - 5, 1, 5, '#FFF2A6');
    px(ctx, cx - 2, hairTopY - 3, 5, 1, '#FFF2A6');
  }

  return { headTopY: hairTopY, headCenterY: headY + 4 };
}
