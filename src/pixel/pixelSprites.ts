import { gridToIso } from '../game/grid';
import {
  BoardMemberSpec,
  getRoomTierConfig,
  RoomTierConfig,
  WallSlotSpec,
} from '../game/roomExpansion';
import { CampusSeason, CharacterAppearance, GridCoord } from '../types/game';
import { CharacterPose, drawPixelCharacter, FacingDir } from './characterRenderer';
import { drawMarmaraLogoCanvas } from './MarmaraLogo';

export const ROOM_CANVAS_W = 320;
export const ROOM_CANVAS_H = 240;

// Legacy Level-1 exports kept for any helper compatibility
export const ROOM_ORIGIN_X = 160;
export const ROOM_ORIGIN_Y = 92;
export const WALL_HEIGHT = 66;

export type { CharacterPose, FacingDir };

export interface CharacterRenderState {
  /** Fractional grid coords for smooth walking interpolation */
  col: number;
  row: number;
  pose: CharacterPose;
  facing: FacingDir;
  walkPhase: number;
  blinkTimer: number;
  excitedTimer: number;
}

export interface RoomHitBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
}

/** Crisp pixel helper */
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

function fillPoly(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  ctx.moveTo(Math.round(points[0][0]), Math.round(points[0][1]));
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(Math.round(points[i][0]), Math.round(points[i][1]));
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export interface EditGridVisualConfig {
  active: boolean;
  occupiedTiles: Set<string>;
  canPlaceTarget: boolean;
  /** When placing/moving a wall item, soften floor tile highlights so wall slots stand out */
  placingWall?: boolean;
}

/**
 * Helper to project a grid coord using a RoomTierConfig's dynamic scale & origin.
 */
export function tierGridToIso(col: number, row: number, tier: RoomTierConfig) {
  return gridToIso(col, row, tier.originX, tier.originY, tier.tileW, tier.tileH);
}

/**
 * Computes the logical center point (x, y) on the back wall for any WallSlotSpec.
 */
export function getWallSlotScreenCenter(
  slot: WallSlotSpec,
  tier: RoomTierConfig
): { x: number; y: number } {
  const mountElevation = Math.round(tier.wallHeight * 0.56);
  if (slot.wall === 'wall-left') {
    const p = tierGridToIso(0, slot.coord.row + 0.5, tier);
    return { x: p.x, y: p.y - mountElevation };
  }
  const p = tierGridToIso(slot.coord.col + 0.5, 0, tier);
  return { x: p.x, y: p.y - mountElevation };
}

/**
 * Draws the isometric cutaway club room shell supporting 6x6 (Level 1), 8x8 (Level 2), and 10x10 (Level 3).
 */
export function drawRoomShell(
  ctx: CanvasRenderingContext2D,
  showGridCoords: boolean,
  hoveredTile: GridCoord | null,
  season: CampusSeason,
  editConfig?: EditGridVisualConfig,
  tier: RoomTierConfig = getRoomTierConfig(1)
): void {
  const { gridSize, tileW, tileH, wallHeight } = tier;

  // Warm dark study wood backdrop
  ctx.fillStyle = '#231917';
  ctx.fillRect(0, 0, ROOM_CANVAS_W, ROOM_CANVAS_H);

  // Subtle retro dither vignette tiles around the room
  ctx.fillStyle = '#2A1E1B';
  for (let gx = 0; gx < ROOM_CANVAS_W; gx += 16) {
    for (let gy = 0; gy < ROOM_CANVAS_H; gy += 16) {
      if (((gx + gy) / 16) % 2 === 0) {
        ctx.fillRect(gx, gy, 8, 8);
      }
    }
  }

  const topCorner = tierGridToIso(0, 0, tier);
  const leftCorner = tierGridToIso(0, gridSize, tier);
  const rightCorner = tierGridToIso(gridSize, 0, tier);
  const bottomCorner = tierGridToIso(gridSize, gridSize, tier);

  // Drop shadow beneath the isometric room cutaway
  fillPoly(
    ctx,
    [
      [leftCorner.x - 4, leftCorner.y + 11],
      [bottomCorner.x, bottomCorner.y + 15],
      [rightCorner.x + 4, rightCorner.y + 11],
      [topCorner.x, topCorner.y + 8],
    ],
    'rgba(10, 6, 5, 0.55)'
  );

  // Exterior wall thickness (Tuber Simulator cutaway rim)
  const wallT = 6;
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wallHeight - 3],
      [leftCorner.x - wallT, leftCorner.y - wallHeight],
      [leftCorner.x - wallT, leftCorner.y + 9],
      [leftCorner.x, leftCorner.y + 10],
      [leftCorner.x, leftCorner.y - wallHeight],
      [topCorner.x, topCorner.y - wallHeight],
    ],
    '#3E2720'
  );
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wallHeight - 3],
      [rightCorner.x + wallT, rightCorner.y - wallHeight],
      [rightCorner.x + wallT, rightCorner.y + 9],
      [rightCorner.x, rightCorner.y + 10],
      [rightCorner.x, rightCorner.y - wallHeight],
      [topCorner.x, topCorner.y - wallHeight],
    ],
    '#2D1C17'
  );

  // Interior walls (slightly richer tone as room tier upgrades!)
  const leftWallColor =
    season === 'winter'
      ? '#E7DAC0'
      : tier.level === 3
        ? '#F4E5C8'
        : '#F0DFBA';
  const rightWallColor =
    season === 'winter'
      ? '#D6C6A7'
      : tier.level === 3
        ? '#E3CEA8'
        : '#DFC89F';

  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wallHeight],
      [leftCorner.x, leftCorner.y - wallHeight],
      [leftCorner.x, leftCorner.y],
      [topCorner.x, topCorner.y],
    ],
    leftWallColor
  );

  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wallHeight],
      [rightCorner.x, rightCorner.y - wallHeight],
      [rightCorner.x, rightCorner.y],
      [topCorner.x, topCorner.y],
    ],
    rightWallColor
  );

  // Decorative wainscot wood paneling at lower 13px of walls
  const wainscotH = 13;
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wainscotH],
      [leftCorner.x, leftCorner.y - wainscotH],
      [leftCorner.x, leftCorner.y],
      [topCorner.x, topCorner.y],
    ],
    '#A46E44'
  );
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - wainscotH],
      [rightCorner.x, rightCorner.y - wainscotH],
      [rightCorner.x, rightCorner.y],
      [topCorner.x, topCorner.y],
    ],
    '#8B5A36'
  );

  ctx.strokeStyle = '#6A4125';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x, leftCorner.y - wainscotH);
  ctx.lineTo(topCorner.x, topCorner.y - wainscotH);
  ctx.lineTo(rightCorner.x, rightCorner.y - wainscotH);
  ctx.stroke();

  // Corner vertical seam
  ctx.strokeStyle = '#B49A74';
  ctx.beginPath();
  ctx.moveTo(topCorner.x, topCorner.y - wallHeight);
  ctx.lineTo(topCorner.x, topCorner.y);
  ctx.stroke();

  // Top wall cap molding
  ctx.strokeStyle = '#6A4738';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x - wallT, leftCorner.y - wallHeight);
  ctx.lineTo(topCorner.x, topCorner.y - wallHeight - 3);
  ctx.lineTo(rightCorner.x + wallT, rightCorner.y - wallHeight);
  ctx.stroke();

  // Draw the dynamic NxN isometric parquet floor tiles
  const showFloorEditColors = Boolean(editConfig?.active && !editConfig.placingWall);
  for (let col = 0; col < gridSize; col++) {
    for (let row = 0; row < gridSize; row++) {
      const t = tierGridToIso(col, row, tier);
      const isAlt = (col + row) % 2 === 0;
      const isHovered =
        hoveredTile !== null && hoveredTile.col === col && hoveredTile.row === row;
      const isOccupied = showFloorEditColors && editConfig!.occupiedTiles.has(`${col},${row}`);

      let tileFill = isAlt ? '#C98E55' : '#BD814A';
      let tileStroke = showGridCoords ? '#633B1F' : '#A46A39';

      if (showFloorEditColors) {
        if (isOccupied) {
          tileFill = isHovered ? '#C45B4D' : '#AE564B';
          tileStroke = '#6E2219';
        } else {
          tileFill =
            isHovered && editConfig!.canPlaceTarget
              ? '#7CD47D'
              : isAlt
                ? '#82B572'
                : '#73A664';
          tileStroke = '#2B5929';
        }
      } else if (isHovered && !editConfig?.active) {
        tileFill = '#E2AF6F';
      }

      fillPoly(
        ctx,
        [
          [t.x, t.y],
          [t.x + tileW / 2, t.y + tileH / 2],
          [t.x, t.y + tileH],
          [t.x - tileW / 2, t.y + tileH / 2],
        ],
        tileFill,
        tileStroke
      );

      if (!showFloorEditColors) {
        px(ctx, t.x - 3, t.y + tileH * 0.4, 4, 1, isAlt ? '#D69D63' : '#C98E55');
        px(ctx, t.x + 1, t.y + tileH * 0.6, 3, 1, isAlt ? '#B57B44' : '#AA703D');
      }

      if ((showGridCoords || showFloorEditColors) && gridSize <= 8) {
        ctx.fillStyle = showFloorEditColors
          ? 'rgba(20, 14, 10, 0.72)'
          : 'rgba(42, 24, 15, 0.72)';
        ctx.font = 'bold 5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${col},${row}`, Math.round(t.x), Math.round(t.y + tileH * 0.62));
      }
    }
  }

  // Front cutaway floor slab thickness
  const slabH = 10;
  fillPoly(
    ctx,
    [
      [leftCorner.x, leftCorner.y],
      [bottomCorner.x, bottomCorner.y],
      [bottomCorner.x, bottomCorner.y + slabH],
      [leftCorner.x, leftCorner.y + slabH],
    ],
    '#6B4229'
  );
  fillPoly(
    ctx,
    [
      [rightCorner.x, rightCorner.y],
      [bottomCorner.x, bottomCorner.y],
      [bottomCorner.x, bottomCorner.y + slabH],
      [rightCorner.x, rightCorner.y + slabH],
    ],
    '#4E2E1D'
  );

  ctx.strokeStyle = '#1A110F';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x, leftCorner.y + slabH);
  ctx.lineTo(bottomCorner.x, bottomCorner.y + slabH);
  ctx.lineTo(rightCorner.x, rightCorner.y + slabH);
  ctx.stroke();
}

/**
 * Draws glowing green/red Wall Mounting Slot frames on both back walls when placing or moving a wall item!
 */
export function drawWallSlotOverlays(
  ctx: CanvasRenderingContext2D,
  tier: RoomTierConfig,
  slots: WallSlotSpec[],
  occupiedSlotIds: Set<string>,
  hoveredSlotId: string | null
): void {
  for (const slot of slots) {
    const center = getWallSlotScreenCenter(slot, tier);
    const occupied = occupiedSlotIds.has(slot.id);
    const hovered = hoveredSlotId === slot.id;
    const skewY = slot.wall === 'wall-left' ? -0.45 : 0.45;
    const w = Math.max(12, Math.round(tier.tileW * 0.48));
    const h = Math.max(16, Math.round(tier.wallHeight * 0.34));

    ctx.save();
    ctx.translate(Math.round(center.x), Math.round(center.y));
    ctx.transform(1, skewY, 0, 1, 0, 0);

    ctx.fillStyle = occupied
      ? 'rgba(196, 75, 60, 0.42)'
      : hovered
        ? 'rgba(116, 232, 125, 0.62)'
        : 'rgba(116, 212, 120, 0.36)';
    ctx.fillRect(-w / 2, -h / 2, w, h);

    ctx.strokeStyle = occupied ? '#7D2016' : hovered ? '#FFF8B8' : '#2E6B32';
    ctx.lineWidth = 1;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    if (!occupied) {
      // Crisp "+" mount target inside free slot
      ctx.fillStyle = hovered ? '#FFFFFF' : '#E6FFE9';
      ctx.fillRect(-3, 0, 6, 1);
      ctx.fillRect(0, -3, 1, 6);
    }

    ctx.restore();
  }
}

/**
 * Draws the animated Marmara Göztepe Campus Window on the left back wall (rows 1.2..3.6).
 */
export function drawCampusWindow(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  season: CampusSeason,
  isHovered: boolean,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const p1 = tierGridToIso(0, 1.2, tier);
  const p2 = tierGridToIso(0, 3.6, tier);
  const winTop = Math.round(tier.wallHeight * 0.78);
  const winBot = Math.round(tier.wallHeight * 0.32);

  const tl: [number, number] = [p1.x, p1.y - winTop];
  const tr: [number, number] = [p2.x, p2.y - winTop];
  const br: [number, number] = [p2.x, p2.y - winBot];
  const bl: [number, number] = [p1.x, p1.y - winBot];

  fillPoly(
    ctx,
    [
      [tl[0] + 2, tl[1] - 2],
      [tr[0] - 2, tr[1] - 2],
      [br[0] - 2, br[1] + 2],
      [bl[0] + 2, bl[1] + 2],
    ],
    isHovered ? '#8C5634' : '#6A3F25',
    '#2B1912'
  );

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tl[0], tl[1]);
  ctx.lineTo(tr[0], tr[1]);
  ctx.lineTo(br[0], br[1]);
  ctx.lineTo(bl[0], bl[1]);
  ctx.closePath();
  ctx.clip();

  const minX = Math.min(tl[0], tr[0]) - 2;
  const maxX = Math.max(tl[0], tr[0]) + 2;
  const minY = Math.min(tl[1], tr[1]) - 2;
  const maxY = Math.max(bl[1], br[1]) + 2;

  const skyTop =
    season === 'winter' ? '#7AA7C7' : season === 'spring' ? '#5AB1E6' : '#6AA9DB';
  const skyMid =
    season === 'winter' ? '#B2D1E5' : season === 'spring' ? '#95D6F7' : '#A9D6F0';
  const skyHorizon =
    season === 'winter' ? '#E4EFF5' : season === 'spring' ? '#E2F5D8' : '#FBE4B4';

  px(ctx, minX, minY, maxX - minX, 13, skyTop);
  px(ctx, minX, minY + 13, maxX - minX, 13, skyMid);
  px(ctx, minX, minY + 26, maxX - minX, maxY - minY, skyHorizon);

  const cloudWrap = maxX - minX + 24;
  const c1x = minX + ((timeSec * 4.5) % cloudWrap) - 12;
  const c2x = minX + ((timeSec * 3.1 + 34) % cloudWrap) - 12;
  px(ctx, c1x, minY + 8, 12, 3, '#FFFDF7');
  px(ctx, c1x + 2, minY + 6, 7, 2, '#FFFDF7');
  px(ctx, c2x, minY + 16, 10, 3, '#F4F8FB');

  const baseLine = minY + 32;
  px(ctx, minX + 6, baseLine - 8, 14, 14, '#E2C9A4');
  px(ctx, minX + 5, baseLine - 10, 16, 3, '#B84A32');
  px(ctx, minX + 9, baseLine - 5, 2, 3, '#3B5C7A');
  px(ctx, minX + 14, baseLine - 5, 2, 3, '#3B5C7A');

  const treeColor =
    season === 'autumn' ? '#C97B36' : season === 'winter' ? '#5E7C6B' : '#4E9A4E';
  const treeLight =
    season === 'autumn' ? '#E4A14D' : season === 'winter' ? '#9BB5A8' : '#73BF60';
  px(ctx, minX + 23, baseLine - 6, 11, 10, treeColor);
  px(ctx, minX + 25, baseLine - 8, 7, 3, treeLight);
  px(ctx, minX + 35, baseLine - 3, 12, 10, treeColor);

  if (season === 'winter') {
    for (let i = 0; i < 6; i++) {
      const sx = minX + ((i * 11 + timeSec * 5) % (maxX - minX));
      const sy = minY + ((i * 9 + timeSec * 12) % (maxY - minY));
      px(ctx, sx, sy, 1, 1, '#FFFFFF');
    }
  } else if (season === 'spring') {
    for (let i = 0; i < 4; i++) {
      const sx = minX + ((i * 14 + timeSec * 6) % (maxX - minX));
      const sy = minY + ((i * 11 + timeSec * 8) % (maxY - minY));
      px(ctx, sx, sy, 2, 1, '#FFB7C5');
    }
  }

  // Cute tiny Marmara ginger campus cat on outer sill
  const catCycle = timeSec % 14;
  if (catCycle > 2 && catCycle < 11) {
    const catX = minX + 18;
    const catY = baseLine + 1;
    px(ctx, catX, catY, 5, 4, '#E08A3C');
    px(ctx, catX + 1, catY - 3, 4, 3, '#E08A3C');
    px(ctx, catX + 1, catY - 4, 1, 1, '#C46C24');
    px(ctx, catX + 4, catY - 4, 1, 1, '#C46C24');
    if (Math.floor(timeSec * 2) % 7 !== 0) {
      px(ctx, catX + 2, catY - 2, 1, 1, '#1A110F');
      px(ctx, catX + 4, catY - 2, 1, 1, '#1A110F');
    }
  }

  ctx.restore();

  const midTop: [number, number] = [(tl[0] + tr[0]) / 2, (tl[1] + tr[1]) / 2];
  const midBot: [number, number] = [(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2];
  const midLeft: [number, number] = [(tl[0] + bl[0]) / 2, (tl[1] + bl[1]) / 2];
  const midRight: [number, number] = [(tr[0] + br[0]) / 2, (tr[1] + br[1]) / 2];

  ctx.strokeStyle = '#5B351E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(midTop[0], midTop[1]);
  ctx.lineTo(midBot[0], midBot[1]);
  ctx.moveTo(midLeft[0], midLeft[1]);
  ctx.lineTo(midRight[0], midRight[1]);
  ctx.stroke();

  // Window sill ledge
  fillPoly(
    ctx,
    [
      [bl[0] + 3, bl[1] + 1],
      [br[0] - 3, br[1] + 2],
      [br[0] + 1, br[1] + 5],
      [bl[0] + 7, bl[1] + 4],
    ],
    '#8B5736',
    '#2B1912'
  );

  // Soft sunlit rays + dust motes
  const rayPulse = 0.08 + Math.sin(timeSec * 1.1) * 0.02;
  fillPoly(
    ctx,
    [
      [bl[0], bl[1] + 3],
      [br[0], br[1] + 3],
      [br[0] + 48, br[1] + 26],
      [bl[0] + 48, bl[1] + 26],
    ],
    `rgba(255, 236, 179, ${rayPulse.toFixed(3)})`
  );

  for (let i = 0; i < 4; i++) {
    const t = (timeSec * 0.25 + i * 0.25) % 1;
    const mx = bl[0] + 6 + t * 40 - i * 4;
    const my = bl[1] + 6 + t * 20 + Math.sin(timeSec * 1.8 + i) * 2;
    px(ctx, mx, my, 1, 1, 'rgba(255, 248, 214, 0.7)');
  }

  const boxX = Math.min(tl[0], tr[0]) - 2;
  const boxY = Math.min(tl[1], tr[1]) - 3;
  const boxW = Math.abs(tl[0] - tr[0]) + 4;
  const boxH = Math.max(bl[1], br[1]) - boxY + 5;

  return {
    id: 'campus_window',
    label: 'Marmara Kampüs Penceresi',
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    anchorX: (tl[0] + tr[0]) / 2,
    anchorY: Math.min(tl[1], tr[1]) - 4,
  };
}

/**
 * Draws the official pixel-art Marmara University (1883) Crest Plaque proudly on the club room's main right wall!
 */
export function drawClubPennant(
  ctx: CanvasRenderingContext2D,
  tier: RoomTierConfig = getRoomTierConfig(1),
  isHovered = false
): RoomHitBox {
  const anchor = tierGridToIso(1.48, 0, tier);
  const cx = anchor.x;
  const cy = anchor.y - Math.round(tier.wallHeight * 0.56);
  const plaqueSize = tier.level === 1 ? 18 : tier.level === 2 ? 16 : 15;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.transform(1, 0.45, 0, 1, 0, 0);

  // Wooden framed museum plaque behind the official circular Marmara 1883 logo
  const half = Math.floor(plaqueSize / 2) + 3;
  px(ctx, -half, -half, half * 2, half * 2, isHovered ? '#A46A39' : '#6A3F25');
  px(ctx, -half + 1, -half + 1, half * 2 - 2, half * 2 - 2, '#F2B705');
  px(ctx, -half + 2, -half + 2, half * 2 - 4, half * 2 - 4, '#F7F1E1');

  // Crisp Marmara University (1883) circular logo with white wavy "m"
  drawMarmaraLogoCanvas(ctx, 0, 0, plaqueSize, 0);
  ctx.restore();

  return {
    id: 'marmara_wall_plaque',
    label: 'Marmara Üniversitesi 1883 Arması',
    x: cx - half,
    y: cy - half,
    w: half * 2,
    h: half * 2,
    anchorX: cx,
    anchorY: cy - half - 3,
  };
}

/**
 * Draws the animated Corkboard (Mantar İlan Panosu) on the right back wall (cols 2.2..3.8).
 */
export function drawCorkboard(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isHovered: boolean,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const p1 = tierGridToIso(2.15, 0, tier);
  const p2 = tierGridToIso(3.9, 0, tier);
  const topH = Math.round(tier.wallHeight * 0.76);
  const botH = Math.round(tier.wallHeight * 0.34);

  const tl: [number, number] = [p1.x, p1.y - topH];
  const tr: [number, number] = [p2.x, p2.y - topH];
  const br: [number, number] = [p2.x, p2.y - botH];
  const bl: [number, number] = [p1.x, p1.y - botH];

  fillPoly(
    ctx,
    [
      [tl[0] + 2, tl[1] + 2],
      [tr[0] + 2, tr[1] + 2],
      [br[0] + 2, br[1] + 2],
      [bl[0] + 2, bl[1] + 2],
    ],
    'rgba(30, 18, 12, 0.25)'
  );

  fillPoly(
    ctx,
    [
      [tl[0] - 2, tl[1] - 2],
      [tr[0] + 2, tr[1] - 1],
      [br[0] + 2, br[1] + 2],
      [bl[0] - 2, bl[1] + 1],
    ],
    isHovered ? '#8E5835' : '#6E4125',
    '#2B1912'
  );

  fillPoly(ctx, [tl, tr, br, bl], '#C48A55');

  const spanX = Math.max(10, tr[0] - tl[0]);
  const slope = (tr[1] - tl[1]) / spanX;
  const noteAt = (dxRatio: number, dy: number, w: number, h: number, color: string, pin: string) => {
    const dx = dxRatio * spanX;
    const nx = tl[0] + dx;
    const ny = tl[1] + dx * slope + dy;
    fillPoly(
      ctx,
      [
        [nx, ny],
        [nx + w, ny + w * slope],
        [nx + w, ny + w * slope + h],
        [nx, ny + h],
      ],
      color,
      'rgba(40, 24, 16, 0.45)'
    );
    px(ctx, nx + 2, ny + 3, Math.max(2, w - 4), 1, 'rgba(30, 20, 15, 0.4)');
    px(ctx, nx + w / 2 - 1, ny + 1, 2, 2, pin);
  };

  const nw = Math.max(6, Math.round(spanX * 0.24));
  noteAt(0.08, 4, nw, 10, '#FFF8E7', '#D64933');
  noteAt(0.38, 3, nw, 9, '#8AD0F0', '#F2B705');
  noteAt(0.68, 5, nw, 10, '#FFD466', '#1D4E89');
  const flutter = Math.sin(timeSec * 3.2) > 0.65 ? 1 : 0;
  noteAt(0.18, 15 - flutter, Math.max(5, nw - 2), 6, '#FF9A8B', '#4F9D52');

  const boxX = tl[0] - 2;
  const boxY = Math.min(tl[1], tr[1]) - 2;
  const boxW = tr[0] - tl[0] + 4;
  const boxH = Math.max(bl[1], br[1]) - boxY + 4;

  return {
    id: 'corkboard',
    label: 'Mantar İlan Panosu',
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    anchorX: (tl[0] + tr[0]) / 2,
    anchorY: Math.min(tl[1], tr[1]) - 3,
  };
}

/**
 * Draws the growing central Executive Board Table (scales visually from Level 1 -> 2 -> 3)
 * with Marmara navy runner, notebooks, Turkish tea glasses, and glowing pixel laptops for every board member!
 */
export function drawExecutiveBoardTable(
  ctx: CanvasRenderingContext2D,
  tier: RoomTierConfig,
  timeSec: number,
  isHovered = false
): RoomHitBox {
  const { boardTableOrigin, boardTableCols, boardTableRows } = tier;
  const c0 = boardTableOrigin.col;
  const r0 = boardTableOrigin.row;
  const c1 = c0 + boardTableCols;
  const r1 = r0 + boardTableRows;

  const pTop = tierGridToIso(c0, r0, tier);
  const pRight = tierGridToIso(c1, r0, tier);
  const pBottom = tierGridToIso(c1, r1, tier);
  const pLeft = tierGridToIso(c0, r1, tier);

  const tableH = Math.round(13 * tier.spriteScale);

  // Soft floor contact shadow
  fillPoly(
    ctx,
    [
      [pTop.x, pTop.y + 3],
      [pRight.x - 3, pRight.y + 2],
      [pBottom.x, pBottom.y + 1],
      [pLeft.x + 3, pLeft.y + 2],
    ],
    'rgba(18, 10, 7, 0.36)'
  );

  // Sturdy wooden legs at all 4 corners
  px(ctx, pTop.x - 1, pTop.y - tableH + 4, 3, tableH - 2, '#4A2B18');
  px(ctx, pLeft.x + 3, pLeft.y - tableH + 2, 3, tableH - 1, '#5E3720');
  px(ctx, pRight.x - 6, pRight.y - tableH + 2, 3, tableH - 1, '#4E2D1A');
  px(ctx, pBottom.x - 1, pBottom.y - tableH + 1, 3, tableH, '#3E2213');

  // Oak tabletop surface
  const topFill = isHovered ? '#B57646' : '#9E6236';
  fillPoly(
    ctx,
    [
      [pTop.x, pTop.y - tableH],
      [pRight.x - 2, pRight.y - tableH],
      [pBottom.x, pBottom.y - tableH],
      [pLeft.x + 2, pLeft.y - tableH],
    ],
    topFill,
    '#2B1912'
  );

  // Marmara Navy & Gold central table runner strip!
  const midTop = tierGridToIso(c0 + boardTableCols * 0.25, r0 + boardTableRows * 0.25, tier);
  const midRight = tierGridToIso(c0 + boardTableCols * 0.75, r0 + boardTableRows * 0.25, tier);
  const midBot = tierGridToIso(c0 + boardTableCols * 0.75, r0 + boardTableRows * 0.75, tier);
  const midLeft = tierGridToIso(c0 + boardTableCols * 0.25, r0 + boardTableRows * 0.75, tier);
  fillPoly(
    ctx,
    [
      [midTop.x, midTop.y - tableH],
      [midRight.x, midRight.y - tableH],
      [midBot.x, midBot.y - tableH],
      [midLeft.x, midLeft.y - tableH],
    ],
    '#0F3169',
    '#F2B705'
  );

  // Tabletop front bevel thickness
  fillPoly(
    ctx,
    [
      [pLeft.x + 2, pLeft.y - tableH],
      [pBottom.x, pBottom.y - tableH],
      [pBottom.x, pBottom.y - tableH + 3],
      [pLeft.x + 2, pLeft.y - tableH + 3],
    ],
    '#7C4928'
  );
  fillPoly(
    ctx,
    [
      [pBottom.x, pBottom.y - tableH],
      [pRight.x - 2, pRight.y - tableH],
      [pRight.x - 2, pRight.y - tableH + 3],
      [pBottom.x, pBottom.y - tableH + 3],
    ],
    '#5A331C'
  );

  // Glowing animated pixel laptops on the table in front of each active Board Member!
  tier.boardMembers.forEach((member, idx) => {
    const lp = tierGridToIso(member.laptopOffsetCol, member.laptopOffsetRow, tier);
    const lx = Math.round(lp.x);
    const ly = Math.round(lp.y - tableH);
    const flicker = Math.floor(timeSec * 5 + idx * 1.7) % 3;
    const screenColor = flicker === 0 ? '#7DD3FC' : flicker === 1 ? '#5EEAD4' : '#A5F3FC';

    // Laptop aluminum base + keyboard
    px(ctx, lx - 4, ly - 1, 8, 3, '#CBD5E1');
    px(ctx, lx - 3, ly, 6, 1, '#475569');
    // Laptop open lid + glowing screen!
    px(ctx, lx - 4, ly - 6, 8, 5, '#1E293B');
    px(ctx, lx - 3, ly - 5, 6, 3, screenColor);
    // Tiny code/slide line
    px(ctx, lx - 2, ly - 4, 3 + (flicker % 2), 1, '#0F172A');

    // Subtle soft screen light cast onto the desk
    ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.fillRect(lx - 5, ly - 7, 10, 8);
  });

  // Tiny center tea glass & club binder on table
  const centerIso = tierGridToIso(c0 + boardTableCols / 2, r0 + boardTableRows / 2, tier);
  px(ctx, centerIso.x - 2, centerIso.y - tableH - 2, 3, 3, '#B4381E');
  px(ctx, centerIso.x - 1, centerIso.y - tableH - 3, 1, 1, 'rgba(255,250,240,0.75)');

  return {
    id: 'board_table',
    label: `Yönetim Kurulu Masası (Seviye ${tier.level})`,
    x: pLeft.x,
    y: pTop.y - tableH - 8,
    w: pRight.x - pLeft.x,
    h: pBottom.y - (pTop.y - tableH - 8),
    anchorX: (pLeft.x + pRight.x) / 2,
    anchorY: pTop.y - tableH - 10,
  };
}

/**
 * Draws an animated Executive Board Member seated at the club table,
 * with distinct style, subtle rhythmic typing motion, natural blinking, and laptop screen glow!
 */
export function drawBoardMemberSprite(
  ctx: CanvasRenderingContext2D,
  member: BoardMemberSpec,
  tier: RoomTierConfig,
  timeSec: number,
  memberIndex: number,
  isHovered = false
): RoomHitBox {
  const pos = tierGridToIso(member.col, member.row, tier);
  const cx = Math.round(pos.x);
  const cy = Math.round(pos.y + tier.tileH * 0.48);

  // Subtle typing micro-bob (distinct cadence per board member)
  const typeTick = Math.sin(timeSec * 8.5 + memberIndex * 2.1);
  const typingBob = typeTick > 0.6 ? -1 : 0;
  const isBlinking = Math.floor(timeSec * 1.4 + memberIndex * 1.9) % 8 === 0;

  ctx.save();
  ctx.translate(cx, cy + typingBob);
  if (tier.spriteScale !== 1) {
    ctx.scale(tier.spriteScale, tier.spriteScale);
  }

  // Compact office chair behind seated board member
  px(ctx, -5, -13, 10, 9, '#2A3647');
  px(ctx, -4, -12, 8, 7, '#1D4E89');

  const { headTopY } = drawPixelCharacter(ctx, {
    cx: 0,
    cy: 0,
    appearance: member.appearance,
    pose: 'sitting',
    facing: member.facing,
    walkPhase: 0,
    timeSec: timeSec + memberIndex * 0.7,
    isBlinking,
    excitedTimer: 0,
    showShadow: true,
    isHovered,
  });

  // Animated typing hands tapping lightly in front
  const handShift = typeTick > 0 ? 1 : 0;
  px(ctx, -4, -8 + handShift, 2, 2, member.appearance.skinColor);
  px(ctx, 2, -8 + (1 - handShift), 2, 2, member.appearance.skinColor);

  // Subtle cyan laptop screen glow reflected softly on upper torso/face
  const glowAlpha = 0.09 + (Math.sin(timeSec * 4 + memberIndex) * 0.04 + 0.04);
  ctx.fillStyle = `rgba(125, 211, 252, ${glowAlpha.toFixed(3)})`;
  ctx.fillRect(-5, -19, 10, 10);

  ctx.restore();

  const scaledH = Math.round((0 - headTopY + 4) * tier.spriteScale);
  const halfW = Math.round(8 * tier.spriteScale);
  return {
    id: member.id,
    label: member.name,
    x: cx - halfW,
    y: cy - scaledH,
    w: halfW * 2,
    h: scaledH + 3,
    anchorX: cx,
    anchorY: cy - scaledH - 3,
  };
}

/**
 * Draws the Old Wooden Study Desk + Animated Retro CRT Computer + Steaming Turkish Çay Glass
 * occupying tiles (col, row) and (col + 1, row).
 */
export function drawOldDesk(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  timeSec: number,
  isTyping: boolean,
  isHovered: boolean,
  popProgress = 1,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  ctx.save();
  ctx.translate(0, liftY);

  const pTop = tierGridToIso(col, row, tier);
  const pRight = tierGridToIso(col + 2, row, tier);
  const pBottom = tierGridToIso(col + 2, row + 1, tier);
  const pLeft = tierGridToIso(col, row + 1, tier);

  const deskH = Math.round(14 * tier.spriteScale);

  fillPoly(
    ctx,
    [
      [pTop.x, pTop.y + 3],
      [pRight.x - 3, pRight.y + 2],
      [pBottom.x, pBottom.y + 1],
      [pLeft.x + 3, pLeft.y + 2],
    ],
    'rgba(24, 14, 10, 0.35)'
  );

  px(ctx, pTop.x - 1, pTop.y - deskH + 5, 3, deskH - 2, '#4A2B18');
  px(ctx, pLeft.x + 4, pLeft.y - deskH + 2, 3, deskH - 1, '#5E3720');

  const midFront = tierGridToIso(col + 1, row + 1, tier);
  fillPoly(
    ctx,
    [
      [midFront.x + 1, midFront.y - deskH + 1],
      [pBottom.x - 2, pBottom.y - deskH],
      [pBottom.x - 2, pBottom.y - 1],
      [midFront.x + 1, midFront.y],
    ],
    '#6B3E24',
    '#2B1912'
  );
  fillPoly(
    ctx,
    [
      [pBottom.x - 2, pBottom.y - deskH],
      [pRight.x - 3, pRight.y - deskH + 1],
      [pRight.x - 3, pRight.y],
      [pBottom.x - 2, pBottom.y - 1],
    ],
    '#522F1B',
    '#2B1912'
  );
  px(ctx, midFront.x + 5, midFront.y - 8, 3, 1, '#E6B84C');
  px(ctx, midFront.x + 5, midFront.y - 4, 3, 1, '#E6B84C');

  fillPoly(
    ctx,
    [
      [pLeft.x + 3, pLeft.y - deskH],
      [midFront.x + 1, midFront.y - deskH + 1],
      [midFront.x + 1, midFront.y - deskH + 5],
      [pLeft.x + 3, pLeft.y - deskH + 4],
    ],
    '#7B492B'
  );

  const topColor = isHovered ? '#B57444' : '#9B5F35';
  fillPoly(
    ctx,
    [
      [pTop.x, pTop.y - deskH + 1],
      [pRight.x - 2, pRight.y - deskH + 1],
      [pBottom.x - 1, pBottom.y - deskH + 1],
      [pLeft.x + 2, pLeft.y - deskH + 1],
    ],
    topColor,
    '#2B1912'
  );
  fillPoly(
    ctx,
    [
      [pLeft.x + 2, pLeft.y - deskH + 1],
      [pBottom.x - 1, pBottom.y - deskH + 1],
      [pBottom.x - 1, pBottom.y - deskH + 4],
      [pLeft.x + 2, pLeft.y - deskH + 4],
    ],
    '#7C4928'
  );
  fillPoly(
    ctx,
    [
      [pBottom.x - 1, pBottom.y - deskH + 1],
      [pRight.x - 2, pRight.y - deskH + 1],
      [pRight.x - 2, pRight.y - deskH + 4],
      [pBottom.x - 1, pBottom.y - deskH + 4],
    ],
    '#5A331C'
  );

  // Retro CRT Monitor
  const pcBase = tierGridToIso(col + 0.25, row + 0.3, tier);
  const s = tier.spriteScale;
  const mx = Math.round(pcBase.x - 5 * s);
  const my = Math.round(pcBase.y - deskH - 12 * s);

  ctx.save();
  ctx.translate(mx, my);
  if (s !== 1) ctx.scale(s, s);

  px(ctx, 3, 12, 8, 2, '#B6AA92');
  px(ctx, 0, 0, 15, 12, '#DFD4BC');
  px(ctx, 14, 1, 2, 10, '#B5A88F');
  px(ctx, 0, 0, 15, 1, '#F5EFE0');
  px(ctx, -1, 0, 1, 12, '#2B1912');
  px(ctx, 0, -1, 15, 1, '#2B1912');
  px(ctx, 0, 12, 15, 1, '#2B1912');

  const screenGlow = isTyping ? '#1B4F4A' : '#143B38';
  px(ctx, 2, 2, 11, 8, screenGlow);
  px(ctx, 3, 3, 6, 1, '#58E6C3');
  px(ctx, 3, 5, isTyping ? 8 : 5, 1, '#41C4A5');
  const blinkRate = isTyping ? 6 : 2.2;
  if (Math.floor(timeSec * blinkRate) % 2 === 0) {
    px(ctx, isTyping ? 9 : 7, 7, 2, 2, '#9CFFEE');
  }
  px(ctx, 12, 11, 1, 1, Math.floor(timeSec * 1.5) % 4 !== 0 ? '#4ADE80' : '#1E6B38');
  px(ctx, 1, 15, 12, 3, '#CFC4AC');
  px(ctx, 2, 16, 10, 1, '#8C816C');
  ctx.restore();

  // Stack of club folders & Turkish tea glass
  const filePos = tierGridToIso(col + 1.35, row + 0.35, tier);
  const fx = filePos.x - 4;
  const fy = filePos.y - deskH - 2;
  px(ctx, fx, fy, 10, 4, '#245791');
  px(ctx, fx + 1, fy - 2, 9, 3, '#C84B31');
  px(ctx, fx + 2, fy - 3, 7, 2, '#FBF2DC');

  const teaX = fx - 5;
  const teaY = fy + 2;
  px(ctx, teaX, teaY, 3, 4, '#B4381E');
  px(ctx, teaX - 1, teaY + 4, 5, 1, '#FBF2DC');
  const steamOffset = Math.floor(timeSec * 3) % 4;
  px(ctx, teaX + (steamOffset % 2), teaY - 2 - steamOffset, 1, 1, 'rgba(255, 250, 240, 0.7)');

  ctx.restore();

  return {
    id: 'old_desk',
    label: 'Eski Çalışma Masası',
    x: pLeft.x,
    y: my - 4,
    w: pRight.x - pLeft.x,
    h: pBottom.y - (my - 4),
    anchorX: (pLeft.x + pRight.x) / 2,
    anchorY: my - 6,
  };
}

/**
 * Draws the Creaky Wooden Chair (Ahşap Sandalye) at dynamic tile (col, row).
 */
export function drawWoodenChair(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  isHovered: boolean,
  popProgress = 1,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  const c = tierGridToIso(col, row, tier);
  const cx = Math.round(c.x);
  const cy = Math.round(c.y + tier.tileH * 0.5 + liftY);
  const s = tier.spriteScale;

  ctx.save();
  ctx.translate(cx, cy);
  if (s !== 1) ctx.scale(s, s);

  px(ctx, -7, 1, 14, 4, 'rgba(24, 14, 10, 0.3)');
  px(ctx, -5, -3, 2, 7, '#5A341E');
  px(ctx, 4, -3, 2, 7, '#4B2A18');
  px(ctx, -1, -1, 2, 6, '#3D2213');

  const wood = isHovered ? '#B87646' : '#965A32';
  px(ctx, -6, -6, 13, 4, wood);
  px(ctx, -5, -7, 11, 2, '#C84B31');
  px(ctx, -6, -6, 13, 1, '#2B1912');

  px(ctx, -7, -15, 3, 11, '#7D4927');
  px(ctx, -6, -15, 2, 10, wood);
  px(ctx, -7, -15, 8, 2, '#6A3D21');

  ctx.restore();

  return {
    id: 'wooden_chair',
    label: 'Ahşap Sandalye',
    x: cx - Math.round(9 * s),
    y: cy - Math.round(16 * s),
    w: Math.round(18 * s),
    h: Math.round(22 * s),
    anchorX: cx,
    anchorY: cy - Math.round(17 * s),
  };
}

/**
 * Draws the Corner Potted Plant (Köşe Saksı Bitkisi) at dynamic tile (col, row).
 */
export function drawPottedPlant(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  timeSec: number,
  isHovered: boolean,
  popProgress = 1,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  const c = tierGridToIso(col, row, tier);
  const cx = Math.round(c.x);
  const cy = Math.round(c.y + tier.tileH * 0.5 + liftY);
  const s = tier.spriteScale;

  ctx.save();
  ctx.translate(cx, cy);
  if (s !== 1) ctx.scale(s, s);

  px(ctx, -7, 1, 14, 4, 'rgba(24, 14, 10, 0.32)');
  const potMain = isHovered ? '#D96D43' : '#C45B35';
  px(ctx, -5, -6, 10, 8, potMain);
  px(ctx, -6, -8, 12, 3, '#D86C44');
  px(ctx, 2, -6, 3, 8, '#9C4222');
  px(ctx, -4, -8, 8, 2, '#4A2F20');

  const sway = Math.round(Math.sin(timeSec * 1.9));
  px(ctx, -1, -15, 2, 8, '#3B7532');
  px(ctx, -8 + sway, -14, 7, 4, '#4B8B3B');
  px(ctx, -7 + sway, -15, 5, 2, '#6BB352');
  px(ctx, 1 + sway, -16, 7, 4, '#3F7D34');
  px(ctx, 2 + sway, -17, 5, 2, '#5DA849');
  px(ctx, -4 + sway, -22, 8, 5, '#59A645');
  px(ctx, -2 + sway, -24, 5, 3, '#7CC95F');

  ctx.restore();

  return {
    id: 'potted_plant',
    label: 'Köşe Saksı Bitkisi',
    x: cx - Math.round(10 * s),
    y: cy - Math.round(25 * s),
    w: Math.round(20 * s),
    h: Math.round(29 * s),
    anchorX: cx,
    anchorY: cy - Math.round(26 * s),
  };
}

/**
 * Draws the animated Club President character using the shared 1:1 CharacterAppearance renderer.
 */
export function drawPresident(
  ctx: CanvasRenderingContext2D,
  char: CharacterRenderState,
  appearance: CharacterAppearance,
  timeSec: number,
  isHovered: boolean,
  tier: RoomTierConfig = getRoomTierConfig(1)
): RoomHitBox {
  const pos = tierGridToIso(char.col, char.row, tier);
  const cx = Math.round(pos.x);
  const cy = Math.round(pos.y + tier.tileH * 0.5);
  const s = tier.spriteScale;

  ctx.save();
  ctx.translate(cx, cy);
  if (s !== 1) ctx.scale(s, s);

  const { headTopY } = drawPixelCharacter(ctx, {
    cx: 0,
    cy: 0,
    appearance,
    pose: char.pose,
    facing: char.facing,
    walkPhase: char.walkPhase,
    timeSec,
    isBlinking: char.blinkTimer > 0,
    excitedTimer: char.excitedTimer,
    showShadow: true,
    isHovered,
  });

  ctx.restore();

  const scaledH = Math.round((0 - (headTopY - 2) + 3) * s);
  const halfW = Math.round(8 * s);
  return {
    id: 'president',
    label: 'Kulüp Başkanı',
    x: cx - halfW,
    y: cy - scaledH + 3,
    w: halfW * 2,
    h: scaledH,
    anchorX: cx,
    anchorY: cy - scaledH,
  };
}
