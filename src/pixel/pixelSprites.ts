import { GRID_SIZE } from '../data/clubConfig';
import { gridToIso, ISO_TILE_H, ISO_TILE_W } from '../game/grid';
import { CampusSeason, CharacterAppearance, GridCoord } from '../types/game';
import { CharacterPose, drawPixelCharacter, FacingDir } from './characterRenderer';

export const ROOM_CANVAS_W = 268;
export const ROOM_CANVAS_H = 206;
export const ROOM_ORIGIN_X = 134;
export const ROOM_ORIGIN_Y = 82;
export const WALL_HEIGHT = 64;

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
}

/**
 * Draws the isometric cutaway club room shell: walls, molding, 6x6 wooden floor, and outer slab.
 */
export function drawRoomShell(
  ctx: CanvasRenderingContext2D,
  showGridCoords: boolean,
  hoveredTile: GridCoord | null,
  season: CampusSeason,
  editConfig?: EditGridVisualConfig
): void {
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

  const topCorner = gridToIso(0, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const leftCorner = gridToIso(0, GRID_SIZE, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const rightCorner = gridToIso(GRID_SIZE, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const bottomCorner = gridToIso(GRID_SIZE, GRID_SIZE, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);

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
  // Left wall outer rim
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - WALL_HEIGHT - 3],
      [leftCorner.x - wallT, leftCorner.y - WALL_HEIGHT],
      [leftCorner.x - wallT, leftCorner.y + 9],
      [leftCorner.x, leftCorner.y + 10],
      [leftCorner.x, leftCorner.y - WALL_HEIGHT],
      [topCorner.x, topCorner.y - WALL_HEIGHT],
    ],
    '#3E2720'
  );
  // Right wall outer rim
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - WALL_HEIGHT - 3],
      [rightCorner.x + wallT, rightCorner.y - WALL_HEIGHT],
      [rightCorner.x + wallT, rightCorner.y + 9],
      [rightCorner.x, rightCorner.y + 10],
      [rightCorner.x, rightCorner.y - WALL_HEIGHT],
      [topCorner.x, topCorner.y - WALL_HEIGHT],
    ],
    '#2D1C17'
  );

  // Left interior wall (warmer sunlit cream-ochre)
  const leftWallColor = season === 'winter' ? '#E7DAC0' : '#F0DFBA';
  const rightWallColor = season === 'winter' ? '#D6C6A7' : '#DFC89F';

  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - WALL_HEIGHT],
      [leftCorner.x, leftCorner.y - WALL_HEIGHT],
      [leftCorner.x, leftCorner.y],
      [topCorner.x, topCorner.y],
    ],
    leftWallColor
  );

  // Right interior wall (cozy slightly shaded cream)
  fillPoly(
    ctx,
    [
      [topCorner.x, topCorner.y - WALL_HEIGHT],
      [rightCorner.x, rightCorner.y - WALL_HEIGHT],
      [rightCorner.x, rightCorner.y],
      [topCorner.x, topCorner.y],
    ],
    rightWallColor
  );

  // Subtle decorative wall stripes / wainscot wood paneling at lower 14px of walls
  const wainscotH = 14;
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

  // Wainscot rail trim lines
  ctx.strokeStyle = '#6A4125';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x, leftCorner.y - wainscotH);
  ctx.lineTo(topCorner.x, topCorner.y - wainscotH);
  ctx.lineTo(rightCorner.x, rightCorner.y - wainscotH);
  ctx.stroke();

  // Corner shadow line where the two walls meet
  ctx.strokeStyle = '#B49A74';
  ctx.beginPath();
  ctx.moveTo(topCorner.x, topCorner.y - WALL_HEIGHT);
  ctx.lineTo(topCorner.x, topCorner.y);
  ctx.stroke();

  // Top wall cap molding
  ctx.strokeStyle = '#6A4738';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x - wallT, leftCorner.y - WALL_HEIGHT);
  ctx.lineTo(topCorner.x, topCorner.y - WALL_HEIGHT - 3);
  ctx.lineTo(rightCorner.x + wallT, rightCorner.y - WALL_HEIGHT);
  ctx.stroke();

  // Draw the 6x6 isometric parquet floor tiles
  for (let col = 0; col < GRID_SIZE; col++) {
    for (let row = 0; row < GRID_SIZE; row++) {
      const t = gridToIso(col, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
      const isAlt = (col + row) % 2 === 0;
      const isHovered =
        hoveredTile !== null && hoveredTile.col === col && hoveredTile.row === row;
      const isOccupied = editConfig?.active && editConfig.occupiedTiles.has(`${col},${row}`);

      let tileFill = isAlt ? '#C98E55' : '#BD814A';
      let tileStroke = showGridCoords ? '#633B1F' : '#A46A39';

      if (editConfig?.active) {
        if (isOccupied) {
          tileFill = isHovered ? '#C45B4D' : '#AE564B';
          tileStroke = '#6E2219';
        } else {
          tileFill = isHovered && editConfig.canPlaceTarget ? '#7CD47D' : isAlt ? '#82B572' : '#73A664';
          tileStroke = '#2B5929';
        }
      } else if (isHovered) {
        tileFill = '#E2AF6F';
      }

      fillPoly(
        ctx,
        [
          [t.x, t.y],
          [t.x + ISO_TILE_W / 2, t.y + ISO_TILE_H / 2],
          [t.x, t.y + ISO_TILE_H],
          [t.x - ISO_TILE_W / 2, t.y + ISO_TILE_H / 2],
        ],
        tileFill,
        tileStroke
      );

      // Subtle wood grain highlight inside tile (normal mode)
      if (!editConfig?.active) {
        px(ctx, t.x - 4, t.y + 7, 5, 1, isAlt ? '#D69D63' : '#C98E55');
        px(ctx, t.x + 2, t.y + 10, 4, 1, isAlt ? '#B57B44' : '#AA703D');
      }

      // Show crisp grid coordinates when Grid Mode or Edit Mode is active
      if (showGridCoords || editConfig?.active) {
        ctx.fillStyle = editConfig?.active
          ? 'rgba(20, 14, 10, 0.72)'
          : 'rgba(42, 24, 15, 0.72)';
        ctx.font = 'bold 6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${col},${row}`, Math.round(t.x), Math.round(t.y + 11));
      }
    }
  }

  // Cozy Marmara Club rug in center of room (hidden softly during edit mode so green/red tiles stay crystal clear)
  if (!editConfig?.active) {
    const rugTop = gridToIso(2, 2, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    const rugRight = gridToIso(4, 2, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    const rugBottom = gridToIso(4, 4, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    const rugLeft = gridToIso(2, 4, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    fillPoly(
      ctx,
      [
        [rugTop.x, rugTop.y + 2],
        [rugRight.x - 4, rugRight.y],
        [rugBottom.x, rugBottom.y - 2],
        [rugLeft.x + 4, rugLeft.y],
      ],
      '#234E7E',
      '#173557'
    );
    fillPoly(
      ctx,
      [
        [rugTop.x, rugTop.y + 6],
        [rugRight.x - 11, rugRight.y],
        [rugBottom.x, rugBottom.y - 6],
        [rugLeft.x + 11, rugLeft.y],
      ],
      '#2D619B',
      '#E8B43A'
    );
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

  // Crisp pixel outline on cutaway edges
  ctx.strokeStyle = '#1A110F';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftCorner.x, leftCorner.y + slabH);
  ctx.lineTo(bottomCorner.x, bottomCorner.y + slabH);
  ctx.lineTo(rightCorner.x, rightCorner.y + slabH);
  ctx.stroke();
}

/**
 * Draws the animated Marmara Göztepe Campus Window on the left back wall,
 * including drifting clouds, seasonal sky, campus skyline, occasional campus cat, and floor sunbeams!
 */
export function drawCampusWindow(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  season: CampusSeason,
  isHovered: boolean
): RoomHitBox {
  // Window spans row 1.4 to 4.1 along col = 0
  const p1 = gridToIso(0, 1.4, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const p2 = gridToIso(0, 4.1, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const winTop = 50;
  const winBot = 20;

  const tl: [number, number] = [p1.x, p1.y - winTop];
  const tr: [number, number] = [p2.x, p2.y - winTop];
  const br: [number, number] = [p2.x, p2.y - winBot];
  const bl: [number, number] = [p1.x, p1.y - winBot];

  // Outer wooden frame
  fillPoly(
    ctx,
    [
      [tl[0] + 2, tl[1] - 3],
      [tr[0] - 2, tr[1] - 2],
      [br[0] - 2, br[1] + 3],
      [bl[0] + 2, bl[1] + 2],
    ],
    isHovered ? '#8C5634' : '#6A3F25',
    '#2B1912'
  );

  // Clip window glass pane to draw animated sky, clouds & campus silhouette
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

  // Seasonal sky gradient (pixel bands)
  const skyTop =
    season === 'winter' ? '#7AA7C7' : season === 'spring' ? '#5AB1E6' : '#6AA9DB';
  const skyMid =
    season === 'winter' ? '#B2D1E5' : season === 'spring' ? '#95D6F7' : '#A9D6F0';
  const skyHorizon =
    season === 'winter' ? '#E4EFF5' : season === 'spring' ? '#E2F5D8' : '#FBE4B4';

  px(ctx, minX, minY, maxX - minX, 14, skyTop);
  px(ctx, minX, minY + 14, maxX - minX, 14, skyMid);
  px(ctx, minX, minY + 28, maxX - minX, maxY - minY, skyHorizon);

  // Drifting pixel clouds
  const cloudWrap = maxX - minX + 24;
  const c1x = minX + ((timeSec * 4.5) % cloudWrap) - 12;
  const c2x = minX + ((timeSec * 3.1 + 34) % cloudWrap) - 12;
  px(ctx, c1x, minY + 9, 12, 3, '#FFFDF7');
  px(ctx, c1x + 2, minY + 7, 7, 2, '#FFFDF7');
  px(ctx, c2x, minY + 17, 10, 3, '#F4F8FB');
  px(ctx, c2x + 3, minY + 15, 5, 2, '#F4F8FB');

  // Marmara Göztepe distant campus roofline & terracotta clock tower
  const baseLine = minY + 34;
  px(ctx, minX + 8, baseLine - 8, 14, 14, '#E2C9A4'); // faculty building
  px(ctx, minX + 7, baseLine - 10, 16, 3, '#B84A32'); // terracotta roof
  px(ctx, minX + 11, baseLine - 5, 2, 3, '#3B5C7A');
  px(ctx, minX + 16, baseLine - 5, 2, 3, '#3B5C7A');

  // Campus trees (seasonal foliage)
  const treeColor =
    season === 'autumn' ? '#C97B36' : season === 'winter' ? '#5E7C6B' : '#4E9A4E';
  const treeLight =
    season === 'autumn' ? '#E4A14D' : season === 'winter' ? '#9BB5A8' : '#73BF60';
  px(ctx, minX + 26, baseLine - 6, 11, 10, treeColor);
  px(ctx, minX + 28, baseLine - 8, 7, 3, treeLight);
  px(ctx, minX + 38, baseLine - 3, 12, 10, treeColor);

  // Snowflakes in winter / blossom petals in spring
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

  // Cute tiny Marmara ginger campus cat sitting on outer sill occasionally!
  const catCycle = timeSec % 14;
  if (catCycle > 2 && catCycle < 11) {
    const catX = minX + 22;
    const catY = baseLine + 1;
    px(ctx, catX, catY, 5, 4, '#E08A3C'); // body
    px(ctx, catX + 1, catY - 3, 4, 3, '#E08A3C'); // head
    px(ctx, catX + 1, catY - 4, 1, 1, '#C46C24'); // ear
    px(ctx, catX + 4, catY - 4, 1, 1, '#C46C24'); // ear
    const catBlink = Math.floor(timeSec * 2) % 7 === 0;
    if (!catBlink) {
      px(ctx, catX + 2, catY - 2, 1, 1, '#1A110F');
      px(ctx, catX + 4, catY - 2, 1, 1, '#1A110F');
    }
  }

  ctx.restore();

  // Isometric window mullions (wooden crossbars)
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

  // Soft sunlit rays streaming onto the floor + drifting dust motes
  const rayPulse = 0.09 + Math.sin(timeSec * 1.1) * 0.025;
  fillPoly(
    ctx,
    [
      [bl[0], bl[1] + 3],
      [br[0], br[1] + 3],
      [br[0] + 54, br[1] + 30],
      [bl[0] + 54, bl[1] + 30],
    ],
    `rgba(255, 236, 179, ${rayPulse.toFixed(3)})`
  );

  // Drifting golden dust motes in the sunbeam
  for (let i = 0; i < 5; i++) {
    const t = (timeSec * 0.25 + i * 0.23) % 1;
    const mx = bl[0] + 6 + t * 44 - i * 4;
    const my = bl[1] + 6 + t * 22 + Math.sin(timeSec * 1.8 + i) * 2;
    px(ctx, mx, my, 1, 1, 'rgba(255, 248, 214, 0.72)');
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
 * Draws the Marmara University club pennant banner on the right wall near the back corner.
 */
export function drawClubPennant(ctx: CanvasRenderingContext2D): void {
  const p1 = gridToIso(0.7, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const p2 = gridToIso(1.65, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);

  // Hanging pole
  ctx.strokeStyle = '#5A3624';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y - 47);
  ctx.lineTo(p2.x, p2.y - 47);
  ctx.stroke();

  // Marmara Navy pennant with gold trim
  fillPoly(
    ctx,
    [
      [p1.x + 1, p1.y - 46],
      [p2.x - 1, p2.y - 46],
      [p2.x - 1, p2.y - 29],
      [(p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 23],
      [p1.x + 1, p1.y - 29],
    ],
    '#1D4E89',
    '#122F54'
  );
  // Gold crest pixel star in middle of pennant
  const cx = (p1.x + p2.x) / 2;
  const cy = (p1.y + p2.y) / 2 - 36;
  px(ctx, cx - 2, cy - 2, 5, 5, '#F2B705');
  px(ctx, cx - 1, cy - 1, 3, 3, '#1D4E89');
  px(ctx, cx, cy, 1, 1, '#FFE680');
}

/**
 * Draws the animated Corkboard (Mantar İlan Panosu) on the right back wall.
 */
export function drawCorkboard(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isHovered: boolean
): RoomHitBox {
  const p1 = gridToIso(2.3, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const p2 = gridToIso(4.6, 0, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const topH = 49;
  const botH = 22;

  const tl: [number, number] = [p1.x, p1.y - topH];
  const tr: [number, number] = [p2.x, p2.y - topH];
  const br: [number, number] = [p2.x, p2.y - botH];
  const bl: [number, number] = [p1.x, p1.y - botH];

  // Subtle shadow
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

  // Wooden outer frame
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

  // Cork interior
  fillPoly(ctx, [tl, tr, br, bl], '#C48A55');

  // Pinned colorful flyers along the board slope
  const slope = (tr[1] - tl[1]) / (tr[0] - tl[0]);
  const noteAt = (dx: number, dy: number, w: number, h: number, color: string, pin: string) => {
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
    // Tiny text lines inside flyer
    px(ctx, nx + 2, ny + 3, Math.max(2, w - 4), 1, 'rgba(30, 20, 15, 0.4)');
    px(ctx, nx + 2, ny + 5, Math.max(2, w - 5), 1, 'rgba(30, 20, 15, 0.3)');
    // Colored pushpin
    px(ctx, nx + w / 2 - 1, ny + 1, 2, 2, pin);
  };

  noteAt(4, 4, 10, 11, '#FFF8E7', '#D64933'); // white club announcement
  noteAt(16, 3, 9, 10, '#8AD0F0', '#F2B705'); // blue event poster
  noteAt(27, 6, 9, 11, '#FFD466', '#1D4E89'); // yellow flyer
  // Fluttering sticky note in bottom-left of board
  const flutter = Math.sin(timeSec * 3.2) > 0.65 ? 1 : 0;
  noteAt(8, 16 - flutter, 7, 7, '#FF9A8B', '#4F9D52');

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
  popProgress = 1
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  ctx.save();
  ctx.translate(0, liftY);

  // Two tiles: (col, row) and (col + 1, row)
  const pTop = gridToIso(col, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const pRight = gridToIso(col + 2, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const pBottom = gridToIso(col + 2, row + 1, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const pLeft = gridToIso(col, row + 1, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);

  const deskH = 15;

  // Floor contact shadow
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

  // Back wooden legs
  px(ctx, pTop.x - 1, pTop.y - deskH + 5, 3, deskH - 2, '#4A2B18');

  // Front-left leg & side panel
  px(ctx, pLeft.x + 4, pLeft.y - deskH + 2, 3, deskH - 1, '#5E3720');
  // Right drawer pedestal
  const midFront = gridToIso(col + 1, row + 1, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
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
  // Tiny brass drawer handles
  px(ctx, midFront.x + 6, midFront.y - 9, 3, 1, '#E6B84C');
  px(ctx, midFront.x + 6, midFront.y - 4, 3, 1, '#E6B84C');

  // Front-left modesty apron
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

  // Tabletop surface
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
  // Tabletop front bevel thickness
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

  // Retro beige CRT Monitor on left side of desk
  const pcBase = gridToIso(col + 0.25, row + 0.3, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const mx = pcBase.x - 5;
  const my = pcBase.y - deskH - 13;

  // Monitor stand & beige casing
  px(ctx, mx + 3, my + 12, 8, 2, '#B6AA92');
  px(ctx, mx, my, 15, 12, '#DFD4BC');
  px(ctx, mx + 14, my + 1, 2, 10, '#B5A88F');
  px(ctx, mx, my, 15, 1, '#F5EFE0');
  px(ctx, mx - 1, my, 1, 12, '#2B1912');
  px(ctx, mx, my - 1, 15, 1, '#2B1912');
  px(ctx, mx, my + 12, 15, 1, '#2B1912');

  // CRT Screen with glowing animated terminal lines & blinking cursor
  const screenGlow = isTyping ? '#1B4F4A' : '#143B38';
  px(ctx, mx + 2, my + 2, 11, 8, screenGlow);
  px(ctx, mx + 3, my + 3, 6, 1, '#58E6C3');
  px(ctx, mx + 3, my + 5, isTyping ? 8 : 5, 1, '#41C4A5');
  const blinkRate = isTyping ? 6 : 2.2;
  const cursorOn = Math.floor(timeSec * blinkRate) % 2 === 0;
  if (cursorOn) {
    px(ctx, mx + (isTyping ? 9 : 7), my + 7, 2, 2, '#9CFFEE');
  }
  const ledOn = Math.floor(timeSec * 1.5) % 4 !== 0;
  px(ctx, mx + 12, my + 11, 1, 1, ledOn ? '#4ADE80' : '#1E6B38');

  // Keyboard in front of monitor
  px(ctx, mx + 1, my + 15, 12, 3, '#CFC4AC');
  px(ctx, mx + 2, my + 16, 10, 1, '#8C816C');

  // Stack of club folders on right side of desk
  const filePos = gridToIso(col + 1.35, row + 0.35, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const fx = filePos.x - 4;
  const fy = filePos.y - deskH - 2;
  px(ctx, fx, fy, 11, 4, '#245791');
  px(ctx, fx + 1, fy - 2, 10, 3, '#C84B31');
  px(ctx, fx + 2, fy - 3, 8, 2, '#FBF2DC');

  // Classic Turkish tulip glass of hot çay + rising pixel steam
  const teaX = fx - 6;
  const teaY = fy + 2;
  px(ctx, teaX, teaY, 4, 4, '#B4381E');
  px(ctx, teaX + 1, teaY - 1, 2, 1, '#E0F2FE');
  px(ctx, teaX - 1, teaY + 4, 6, 1, '#FBF2DC');
  const steamOffset = Math.floor(timeSec * 3) % 4;
  px(ctx, teaX + 1 + (steamOffset % 2), teaY - 3 - steamOffset, 1, 1, 'rgba(255, 250, 240, 0.7)');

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
  popProgress = 1
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  const c = gridToIso(col, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const cx = c.x;
  const cy = c.y + 9 + liftY;

  px(ctx, cx - 7, cy + 1 - liftY, 14, 4, 'rgba(24, 14, 10, 0.3)');
  px(ctx, cx - 5, cy - 3, 2, 7, '#5A341E');
  px(ctx, cx + 4, cy - 3, 2, 7, '#4B2A18');
  px(ctx, cx - 1, cy - 1, 2, 6, '#3D2213');

  const wood = isHovered ? '#B87646' : '#965A32';
  px(ctx, cx - 6, cy - 6, 13, 4, wood);
  px(ctx, cx - 5, cy - 7, 11, 2, '#C84B31');
  px(ctx, cx - 6, cy - 6, 13, 1, '#2B1912');

  px(ctx, cx - 7, cy - 15, 3, 11, '#7D4927');
  px(ctx, cx - 6, cy - 15, 2, 10, wood);
  px(ctx, cx - 7, cy - 15, 8, 2, '#6A3D21');

  return {
    id: 'wooden_chair',
    label: 'Ahşap Sandalye',
    x: cx - 9,
    y: cy - 16,
    w: 18,
    h: 22,
    anchorX: cx,
    anchorY: cy - 17,
  };
}

/**
 * Draws the Corner Potted Plant (Köşe Saksı Bitkisi) at dynamic tile (col, row) with gentle swaying leaves.
 */
export function drawPottedPlant(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  timeSec: number,
  isHovered: boolean,
  popProgress = 1
): RoomHitBox {
  const liftY = popProgress < 1 ? -Math.round(Math.sin(popProgress * Math.PI) * 7) : 0;
  const c = gridToIso(col, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const cx = c.x;
  const cy = c.y + 9 + liftY;

  px(ctx, cx - 7, cy + 1 - liftY, 14, 4, 'rgba(24, 14, 10, 0.32)');

  const potMain = isHovered ? '#D96D43' : '#C45B35';
  px(ctx, cx - 5, cy - 6, 10, 8, potMain);
  px(ctx, cx - 6, cy - 8, 12, 3, '#D86C44');
  px(ctx, cx + 2, cy - 6, 3, 8, '#9C4222');
  px(ctx, cx - 4, cy - 8, 8, 2, '#4A2F20');

  const sway = Math.round(Math.sin(timeSec * 1.9));

  px(ctx, cx - 1, cy - 15, 2, 8, '#3B7532');
  px(ctx, cx - 8 + sway, cy - 14, 7, 4, '#4B8B3B');
  px(ctx, cx - 7 + sway, cy - 15, 5, 2, '#6BB352');
  px(ctx, cx + 1 + sway, cy - 16, 7, 4, '#3F7D34');
  px(ctx, cx + 2 + sway, cy - 17, 5, 2, '#5DA849');
  px(ctx, cx - 4 + sway, cy - 22, 8, 5, '#59A645');
  px(ctx, cx - 2 + sway, cy - 24, 5, 3, '#7CC95F');

  return {
    id: 'potted_plant',
    label: 'Köşe Saksı Bitkisi',
    x: cx - 10,
    y: cy - 25,
    w: 20,
    h: 29,
    anchorX: cx,
    anchorY: cy - 26,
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
  isHovered: boolean
): RoomHitBox {
  const pos = gridToIso(char.col, char.row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
  const cx = Math.round(pos.x);
  const cy = Math.round(pos.y + 9); // foot anchor at tile center

  const { headTopY } = drawPixelCharacter(ctx, {
    cx,
    cy,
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

  return {
    id: 'president',
    label: 'Kulüp Başkanı',
    x: cx - 8,
    y: headTopY - 2,
    w: 16,
    h: cy - (headTopY - 2) + 3,
    anchorX: cx,
    anchorY: headTopY - 4,
  };
}
