import React, { useEffect, useRef } from 'react';
import { CharacterAppearance, PhotoSceneType } from '../types/game';
import { drawMarmaraLogoCanvas } from './MarmaraLogo';

interface PolaroidPhotoCanvasProps {
  sceneType: PhotoSceneType;
  appearance: CharacterAppearance;
  className?: string;
}

const PHOTO_W = 180;
const PHOTO_H = 132;

interface MiniPerson {
  skin: string;
  hair: string;
  outfit: string;
  longHair?: boolean;
  glasses?: boolean;
  waving?: boolean;
}

function drawPixelPerson(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  person: MiniPerson,
  scale = 1
) {
  const s = scale;
  const x = Math.round(cx);
  const y = Math.round(footY);
  const rect = (rx: number, ry: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(x + rx * s),
      Math.round(y + ry * s),
      Math.max(1, Math.round(rw * s)),
      Math.max(1, Math.round(rh * s))
    );
  };

  // Legs
  rect(-5, -10, 4, 10, '#273043');
  rect(1, -10, 4, 10, '#273043');
  // Shoes
  rect(-6, -2, 5, 2, '#1A110F');
  rect(1, -2, 5, 2, '#1A110F');

  // Torso
  rect(-7, -23, 14, 13, '#140D0B');
  rect(-6, -22, 12, 11, person.outfit);

  // Arms
  if (person.waving) {
    rect(-10, -28, 4, 9, person.outfit);
    rect(-10, -31, 4, 3, person.skin);
    rect(6, -22, 4, 9, person.outfit);
    rect(6, -13, 3, 3, person.skin);
  } else {
    rect(-9, -22, 3, 9, person.outfit);
    rect(6, -22, 3, 9, person.outfit);
    rect(-9, -13, 3, 2, person.skin);
    rect(6, -13, 3, 2, person.skin);
  }

  // Head
  rect(-6, -35, 12, 12, '#140D0B');
  rect(-5, -34, 10, 10, person.skin);

  // Hair
  rect(-6, -37, 12, 5, person.hair);
  if (person.longHair) {
    rect(-7, -33, 2, 11, person.hair);
    rect(5, -33, 2, 11, person.hair);
  }

  // Happy eyes & smile
  rect(-3, -30, 2, 2, '#140D0B');
  rect(1, -30, 2, 2, '#140D0B');
  rect(-2, -26, 4, 1, '#7A2E25');

  if (person.glasses) {
    rect(-4, -31, 4, 3, '#1A110F');
    rect(0, -31, 4, 3, '#1A110F');
    rect(-3, -30, 2, 1, '#BCE3F7');
    rect(1, -30, 2, 1, '#BCE3F7');
  }
}

function drawPresidentFromAppearance(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  appearance: CharacterAppearance,
  scale = 1,
  waving = true
) {
  drawPixelPerson(
    ctx,
    cx,
    footY,
    {
      skin: appearance.skinColor,
      hair: appearance.hairStyle === 'beanie' ? '#C84B31' : appearance.hairColor,
      outfit: appearance.outfitStyle === 'labcoat' ? '#F3F1EA' : appearance.outfitColor,
      longHair: appearance.hairStyle === 'long' || appearance.hairStyle === 'curly',
      glasses:
        appearance.accessory === 'round_glasses' ||
        appearance.accessory === 'square_glasses' ||
        appearance.accessory === 'sunglasses',
      waving,
    },
    scale
  );
  // Subtle beanie gold band or headphones accent
  if (appearance.hairStyle === 'beanie') {
    ctx.fillStyle = '#F2B705';
    ctx.fillRect(
      Math.round(cx - 6 * scale),
      Math.round(footY - 33 * scale),
      Math.round(12 * scale),
      Math.max(1, Math.round(2 * scale))
    );
  } else if (appearance.accessory === 'headphones') {
    ctx.fillStyle = '#F2B705';
    ctx.fillRect(
      Math.round(cx - 7 * scale),
      Math.round(footY - 32 * scale),
      Math.max(1, Math.round(2 * scale)),
      Math.max(2, Math.round(5 * scale))
    );
    ctx.fillRect(
      Math.round(cx + 5 * scale),
      Math.round(footY - 32 * scale),
      Math.max(1, Math.round(2 * scale)),
      Math.max(2, Math.round(5 * scale))
    );
  }
}

const FRIENDS: MiniPerson[] = [
  { skin: '#F2C6A0', hair: '#2B1B17', outfit: '#245791', longHair: true, waving: true },
  { skin: '#E0AC7E', hair: '#6E3B23', outfit: '#C84B31', glasses: true },
  { skin: '#F8D7BA', hair: '#C68B2C', outfit: '#46964B', longHair: true },
  { skin: '#C98E5B', hair: '#1A110F', outfit: '#D97706', waving: true },
];

function drawSelfieClubScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Cozy warm cream club room wall
  ctx.fillStyle = '#F2DFC0';
  ctx.fillRect(0, 0, PHOTO_W, 92);
  ctx.fillStyle = '#C9945E';
  ctx.fillRect(0, 88, PHOTO_W, 44);
  ctx.fillStyle = '#6E4431';
  ctx.fillRect(0, 86, PHOTO_W, 4);

  // Back wall Marmara crest + physics chalkboard
  ctx.fillStyle = '#1E4A36';
  ctx.fillRect(14, 14, 58, 36);
  ctx.fillStyle = '#704328';
  ctx.fillRect(12, 12, 62, 3);
  ctx.fillRect(12, 48, 62, 3);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(20, 24, 18, 2);
  ctx.fillRect(20, 30, 30, 2);
  ctx.fillRect(20, 36, 22, 2);

  drawMarmaraLogoCanvas(ctx, 142, 30, 22);

  // Corkboard notes
  ctx.fillStyle = '#C68642';
  ctx.fillRect(84, 18, 34, 24);
  ctx.fillStyle = '#F2B705';
  ctx.fillRect(88, 22, 10, 8);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(102, 24, 12, 10);

  // Two club friends smiling behind
  drawPixelPerson(ctx, 50, 128, FRIENDS[0], 1.5);
  drawPixelPerson(ctx, 134, 128, FRIENDS[1], 1.5);

  // Close-up customized President front & center taking the selfie!
  drawPresidentFromAppearance(ctx, 92, 146, appearance, 2.05, true);

  // Cute pixel sparkle near camera corner
  ctx.fillStyle = '#FFF8C4';
  ctx.fillRect(20, 104, 5, 1);
  ctx.fillRect(22, 102, 1, 5);
}

function drawConferenceHallScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Amphitheater wall & wooden trim
  ctx.fillStyle = '#2B2338';
  ctx.fillRect(0, 0, PHOTO_W, 84);
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(0, 82, PHOTO_W, 50);
  ctx.fillStyle = '#5C3720';
  ctx.fillRect(0, 80, PHOTO_W, 4);

  // Wide green physics lecture chalkboard
  ctx.fillStyle = '#1E5238';
  ctx.fillRect(24, 16, 132, 52);
  ctx.fillStyle = '#6E4431';
  ctx.fillRect(22, 14, 136, 3);
  ctx.fillRect(22, 66, 136, 3);
  // Chalk wave & formula marks
  ctx.fillStyle = '#E8F7EE';
  ctx.fillRect(34, 26, 24, 2);
  ctx.fillRect(34, 34, 16, 2);
  for (let x = 68; x < 142; x += 6) {
    const wy = 44 + Math.round(Math.sin(x * 0.22) * 8);
    ctx.fillRect(x, wy, 4, 2);
  }
  drawMarmaraLogoCanvas(ctx, 142, 28, 16);

  // Group photo in front of chalkboard (President + 4 club members)
  drawPixelPerson(ctx, 34, 124, FRIENDS[0], 1.15);
  drawPixelPerson(ctx, 64, 124, FRIENDS[2], 1.15);
  drawPresidentFromAppearance(ctx, 92, 125, appearance, 1.25, true);
  drawPixelPerson(ctx, 120, 124, FRIENDS[1], 1.15);
  drawPixelPerson(ctx, 148, 124, FRIENDS[3], 1.15);
}

function drawGardenCampusScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Sunny Göztepe sky
  ctx.fillStyle = '#6CC2F2';
  ctx.fillRect(0, 0, PHOTO_W, 74);
  ctx.fillStyle = '#97D8FA';
  ctx.fillRect(0, 48, PHOTO_W, 26);
  // Sun & pixel clouds
  ctx.fillStyle = '#FFE066';
  ctx.fillRect(146, 10, 16, 16);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(18, 14, 28, 8);
  ctx.fillRect(24, 10, 16, 5);
  ctx.fillRect(86, 18, 24, 7);

  // Marmara stone faculty building in background
  ctx.fillStyle = '#E7D4B5';
  ctx.fillRect(38, 34, 104, 42);
  ctx.fillStyle = '#B84A39';
  ctx.fillRect(34, 28, 112, 8);
  ctx.fillStyle = '#2A5D94';
  for (let wx = 46; wx < 134; wx += 14) {
    ctx.fillRect(wx, 42, 8, 10);
    ctx.fillRect(wx, 56, 8, 10);
  }

  // Lush Göztepe trees on left and right
  ctx.fillStyle = '#6E4431';
  ctx.fillRect(12, 48, 8, 30);
  ctx.fillRect(158, 48, 8, 30);
  ctx.fillStyle = '#3A8B42';
  ctx.fillRect(2, 24, 28, 28);
  ctx.fillRect(148, 22, 28, 30);
  ctx.fillStyle = '#5BB85D';
  ctx.fillRect(6, 20, 18, 12);
  ctx.fillRect(152, 18, 18, 12);

  // Green lawn
  ctx.fillStyle = '#53A84F';
  ctx.fillRect(0, 74, PHOTO_W, 58);
  ctx.fillStyle = '#3E8A3B';
  ctx.fillRect(0, 96, PHOTO_W, 36);

  // Club members posing on campus lawn
  drawPixelPerson(ctx, 42, 122, FRIENDS[2], 1.15);
  drawPresidentFromAppearance(ctx, 78, 123, appearance, 1.25, true);
  drawPixelPerson(ctx, 114, 122, FRIENDS[0], 1.15);
  drawPixelPerson(ctx, 146, 122, FRIENDS[3], 1.15);

  // Famous Göztepe ginger campus cat sitting in front!
  ctx.fillStyle = '#E58D2E';
  ctx.fillRect(18, 114, 11, 8);
  ctx.fillRect(20, 109, 7, 6);
  ctx.fillRect(20, 107, 2, 2);
  ctx.fillRect(25, 107, 2, 2);
  ctx.fillRect(14, 116, 4, 2);
  ctx.fillStyle = '#140D0B';
  ctx.fillRect(21, 111, 1, 1);
  ctx.fillRect(25, 111, 1, 1);
}

function drawMarmaraSignScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Bright campus sky & paving stones
  ctx.fillStyle = '#7BC4F0';
  ctx.fillRect(0, 0, PHOTO_W, 82);
  ctx.fillStyle = '#C9BFA8';
  ctx.fillRect(0, 82, PHOTO_W, 50);
  ctx.fillStyle = '#ADA18A';
  for (let x = 0; x < PHOTO_W; x += 20) {
    ctx.fillRect(x, 96, 18, 2);
    ctx.fillRect(x + 8, 112, 18, 2);
  }

  // Hedge bushes behind sign
  ctx.fillStyle = '#357D3B';
  ctx.fillRect(0, 66, PHOTO_W, 18);
  ctx.fillStyle = '#4CA350';
  ctx.fillRect(6, 62, 42, 12);
  ctx.fillRect(132, 62, 44, 12);

  // Iconic Marmara Üniversitesi 1883 entrance monument sign
  ctx.fillStyle = '#140D0B';
  ctx.fillRect(24, 16, 132, 56);
  ctx.fillStyle = '#0F3169';
  ctx.fillRect(26, 18, 128, 52);
  ctx.fillStyle = '#F4F8FF';
  ctx.fillRect(28, 20, 124, 2);
  ctx.fillRect(28, 66, 124, 2);

  drawMarmaraLogoCanvas(ctx, 50, 44, 26);

  // Crisp pixel lettering bars for "MARMARA ÜNİVERSİTESİ 1883"
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(72, 30, 70, 5);
  ctx.fillStyle = '#B8D4F8';
  ctx.fillRect(72, 40, 58, 4);
  ctx.fillStyle = '#F2B705';
  ctx.fillRect(72, 50, 36, 4);

  // Proud club members standing in front of Marmara sign
  drawPixelPerson(ctx, 42, 124, FRIENDS[1], 1.18);
  drawPresidentFromAppearance(ctx, 84, 126, appearance, 1.28, true);
  drawPixelPerson(ctx, 124, 124, FRIENDS[0], 1.18);
  drawPixelPerson(ctx, 152, 124, FRIENDS[2], 1.12);
}

function drawNewYearTreeScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Cozy warm winter celebration room
  ctx.fillStyle = '#221B33';
  ctx.fillRect(0, 0, PHOTO_W, 86);
  ctx.fillStyle = '#75492E';
  ctx.fillRect(0, 86, PHOTO_W, 46);

  // Snowy window on left
  ctx.fillStyle = '#1B3860';
  ctx.fillRect(12, 14, 38, 40);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(12, 12, 38, 3);
  ctx.fillRect(12, 54, 38, 3);
  ctx.fillRect(30, 14, 2, 40);
  ctx.fillRect(12, 33, 38, 2);
  // Snowflakes
  ctx.fillRect(18, 20, 2, 2);
  ctx.fillRect(40, 24, 2, 2);
  ctx.fillRect(22, 42, 2, 2);
  ctx.fillRect(42, 44, 2, 2);

  // Ceiling fairy lights
  const lightColors = ['#F2B705', '#FF5C77', '#6FD17D', '#7DD3FC'];
  for (let i = 0; i < 11; i += 1) {
    ctx.fillStyle = lightColors[i % lightColors.length];
    ctx.fillRect(8 + i * 16, 6 + (i % 2) * 3, 4, 4);
  }

  // Glowing pixel Christmas Tree in center!
  ctx.fillStyle = '#5C3720';
  ctx.fillRect(84, 82, 12, 18);
  ctx.fillStyle = '#1F6E38';
  ctx.fillRect(62, 66, 56, 18);
  ctx.fillRect(68, 48, 44, 20);
  ctx.fillRect(76, 32, 28, 18);
  ctx.fillRect(84, 20, 12, 14);
  // Golden star topper
  ctx.fillStyle = '#F2B705';
  ctx.fillRect(86, 12, 8, 8);
  ctx.fillStyle = '#FFF8C4';
  ctx.fillRect(88, 14, 4, 4);
  // Colorful tree ornaments
  const ornaments = [
    [74, 72, '#FF5C77'],
    [94, 74, '#F2B705'],
    [106, 70, '#7DD3FC'],
    [78, 56, '#F2B705'],
    [98, 54, '#FF5C77'],
    [88, 40, '#7DD3FC'],
    [84, 62, '#FFE082'],
  ] as const;
  for (const [ox, oy, col] of ornaments) {
    ctx.fillStyle = col;
    ctx.fillRect(ox, oy, 4, 4);
  }

  // Wrapped gift boxes under tree
  ctx.fillStyle = '#C84B31';
  ctx.fillRect(68, 92, 14, 12);
  ctx.fillStyle = '#F2B705';
  ctx.fillRect(74, 92, 2, 12);
  ctx.fillStyle = '#245791';
  ctx.fillRect(98, 94, 14, 10);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(104, 94, 2, 10);

  // President & friends celebrating around the tree
  drawPixelPerson(ctx, 36, 124, FRIENDS[0], 1.18);
  drawPresidentFromAppearance(ctx, 64, 126, appearance, 1.24, true);
  drawPixelPerson(ctx, 122, 125, FRIENDS[3], 1.18);
  drawPixelPerson(ctx, 150, 124, FRIENDS[2], 1.14);
}

function drawTelescopeNightScene(ctx: CanvasRenderingContext2D, appearance: CharacterAppearance) {
  // Deep starry Marmara night sky
  ctx.fillStyle = '#0D1730';
  ctx.fillRect(0, 0, PHOTO_W, 86);
  ctx.fillStyle = '#17294F';
  ctx.fillRect(0, 56, PHOTO_W, 30);

  // Twinkling pixel stars
  const stars = [
    [18, 14], [42, 26], [68, 12], [94, 22], [116, 10],
    [138, 30], [162, 16], [28, 44], [82, 40], [122, 46],
  ];
  ctx.fillStyle = '#FFF8C4';
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Bright crescent moon
  ctx.fillStyle = '#FFE57F';
  ctx.fillRect(142, 14, 16, 16);
  ctx.fillStyle = '#0D1730';
  ctx.fillRect(148, 12, 12, 12);

  // Campus rooftop / night lawn silhouette
  ctx.fillStyle = '#1C3B2A';
  ctx.fillRect(0, 86, PHOTO_W, 46);
  ctx.fillStyle = '#27523A';
  ctx.fillRect(0, 86, PHOTO_W, 6);

  // Pixel Astronomy Telescope on tripod!
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(114, 90, 2, 28);
  ctx.fillRect(106, 98, 2, 20);
  ctx.fillRect(122, 98, 2, 20);
  ctx.fillStyle = '#245791';
  ctx.fillRect(102, 74, 26, 8);
  ctx.fillStyle = '#F2B705';
  ctx.fillRect(124, 72, 6, 10);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(98, 77, 6, 4);

  // President & friends stargazing
  drawPixelPerson(ctx, 36, 124, FRIENDS[1], 1.16);
  drawPresidentFromAppearance(ctx, 74, 125, appearance, 1.25, true);
  drawPixelPerson(ctx, 148, 124, FRIENDS[0], 1.16);
}

export const PolaroidPhotoCanvas: React.FC<PolaroidPhotoCanvasProps> = ({
  sceneType,
  appearance,
  className = 'w-full h-auto',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, PHOTO_W, PHOTO_H);

    switch (sceneType) {
      case 'selfie_club':
        drawSelfieClubScene(ctx, appearance);
        break;
      case 'conference_hall':
        drawConferenceHallScene(ctx, appearance);
        break;
      case 'garden_campus':
        drawGardenCampusScene(ctx, appearance);
        break;
      case 'marmara_sign':
        drawMarmaraSignScene(ctx, appearance);
        break;
      case 'newyear_tree':
        drawNewYearTreeScene(ctx, appearance);
        break;
      case 'telescope_night':
        drawTelescopeNightScene(ctx, appearance);
        break;
    }

    // Subtle pixel vintage inner border
    ctx.strokeStyle = 'rgba(20, 13, 11, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, PHOTO_W - 2, PHOTO_H - 2);
  }, [appearance, sceneType]);

  return (
    <canvas
      ref={canvasRef}
      width={PHOTO_W}
      height={PHOTO_H}
      className={`block pixelated ${className}`}
    />
  );
};
