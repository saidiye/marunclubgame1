import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getItemDisplayMeta } from '../data/shopItems';
import {
  buildBlockedTileSet,
  coordKey,
  findGridPath,
  getWalkableTiles,
  isoToGrid,
  isWithinGrid,
} from '../game/grid';
import {
  getAvailableWallSlots,
  getRoomTierConfig,
  WallSlotSpec,
} from '../game/roomExpansion';
import {
  buildOccupiedFloorTileSet,
  buildOccupiedWallSlotSet,
  wallSlotKey,
} from '../game/shopLogic';
import {
  drawFurnitureItemSprite,
  drawWallDecorItemSprite,
  drawWarmLightGlow,
} from '../pixel/FurnitureSprites';
import { PixelEditIcon } from '../pixel/HudIcons';
import {
  CharacterRenderState,
  drawBoardMemberSprite,
  drawCampusWindow,
  drawClubPennant,
  drawCorkboard,
  drawExecutiveBoardTable,
  drawOldDesk,
  drawPottedPlant,
  drawPresident,
  drawRoomShell,
  drawWallSlotOverlays,
  drawWoodenChair,
  FacingDir,
  getWallSlotScreenCenter,
  ROOM_CANVAS_H,
  ROOM_CANVAS_W,
  RoomHitBox,
  tierGridToIso,
} from '../pixel/pixelSprites';
import {
  ActiveSpeechBubble,
  CampusSeason,
  CharacterAppearance,
  FloatingTextItem,
  FurnitureItem,
  GridCoord,
  ItemPlacementKind,
} from '../types/game';

interface ClubRoomCanvasProps {
  roomLevel?: number;
  furniture: FurnitureItem[];
  inventoryCount: number;
  appearance: CharacterAppearance;
  season: CampusSeason;
  showGrid: boolean;
  editMode: boolean;
  selectedInventoryId: string | null;
  movingInstanceId: string | null;
  activePlacementKind: ItemPlacementKind | null;
  lastPlacedEvent: {
    instanceId: string;
    coord: GridCoord;
    wall?: 'wall-left' | 'wall-right';
    ts: number;
  } | null;
  speechBubble: ActiveSpeechBubble | null;
  floatingTexts: FloatingTextItem[];
  onEnterEditMode: () => void;
  onInspectFurniture: (instanceId: string, xPercent: number, yPercent: number) => void;
  onInspectSpecial: (speaker: string, text: string, xPercent: number, yPercent: number) => void;
  onInspectPresident: (xPercent: number, yPercent: number) => void;
  onPlaceAtTile: (coord: GridCoord) => void;
  onPlaceAtWallSlot: (slot: WallSlotSpec) => void;
  onSelectMovingItem: (instanceId: string) => void;
  onStoreFurniture: (instanceId: string) => void;
  onDismissBubble: () => void;
}

interface ConfettiParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface SelectedEditPopover {
  instanceId: string;
  name: string;
  xPercent: number;
  yPercent: number;
}

interface SimState {
  char: CharacterRenderState;
  path: GridCoord[];
  waitTimer: number;
  nextBlinkIn: number;
  hoveredId: string | null;
  hoveredTile: GridCoord | null;
  hoveredWallSlotId: string | null;
  hitBoxes: Array<RoomHitBox & { instanceId?: string; specialSpeaker?: string; specialQuote?: string }>;
  timeSec: number;
  popAnims: Map<string, number>;
  particles: ConfettiParticle[];
}

const CONFETTI_COLORS = ['#F2B705', '#4ADE80', '#38BDF8', '#FF6B57', '#FFF8E7'];

function computeFacing(fromCol: number, fromRow: number, toCol: number, toRow: number): FacingDir {
  const dc = toCol - fromCol;
  const dr = toRow - fromRow;
  if (Math.abs(dc) >= Math.abs(dr)) {
    return dc >= 0 ? 'se' : 'nw';
  }
  return dr >= 0 ? 'sw' : 'ne';
}

export const ClubRoomCanvas: React.FC<ClubRoomCanvasProps> = ({
  roomLevel = 1,
  furniture,
  inventoryCount,
  appearance,
  season,
  showGrid,
  editMode,
  selectedInventoryId,
  movingInstanceId,
  activePlacementKind,
  lastPlacedEvent,
  speechBubble,
  floatingTexts,
  onEnterEditMode,
  onInspectFurniture,
  onInspectSpecial,
  onInspectPresident,
  onPlaceAtTile,
  onPlaceAtWallSlot,
  onSelectMovingItem,
  onStoreFurniture,
  onDismissBubble,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presidentBtnRef = useRef<HTMLButtonElement | null>(null);
  const [cursorPointer, setCursorPointer] = useState(false);
  const [editPopover, setEditPopover] = useState<SelectedEditPopover | null>(null);

  const tier = useMemo(() => getRoomTierConfig(roomLevel), [roomLevel]);
  const wallSlots = useMemo(() => getAvailableWallSlots(roomLevel), [roomLevel]);

  const occupiedTiles = useMemo(
    () => buildOccupiedFloorTileSet(furniture, movingInstanceId ?? undefined, roomLevel),
    [furniture, movingInstanceId, roomLevel]
  );

  const occupiedWallSlots = useMemo(
    () => buildOccupiedWallSlotSet(furniture, movingInstanceId ?? undefined),
    [furniture, movingInstanceId]
  );

  const isPlacingWall = editMode && activePlacementKind === 'wall';
  const isPlacingFloor = editMode && activePlacementKind === 'floor';

  // Close item edit popover when leaving edit mode or starting a move/placement
  useEffect(() => {
    if (!editMode || selectedInventoryId || movingInstanceId) {
      setEditPopover(null);
    }
  }, [editMode, selectedInventoryId, movingInstanceId]);

  // Keep latest props in ref for decoupled 60fps canvas loop
  const propsRef = useRef({
    tier,
    wallSlots,
    furniture,
    appearance,
    season,
    showGrid,
    editMode,
    occupiedTiles,
    occupiedWallSlots,
    isPlacingWall,
    isPlacingFloor,
    onInspectFurniture,
    onInspectSpecial,
    onInspectPresident,
    onPlaceAtTile,
    onPlaceAtWallSlot,
  });
  propsRef.current = {
    tier,
    wallSlots,
    furniture,
    appearance,
    season,
    showGrid,
    editMode,
    occupiedTiles,
    occupiedWallSlots,
    isPlacingWall,
    isPlacingFloor,
    onInspectFurniture,
    onInspectSpecial,
    onInspectPresident,
    onPlaceAtTile,
    onPlaceAtWallSlot,
  };

  // Pre-allocate pooled confetti particle ring buffer (zero GC in rAF)
  const simRef = useRef<SimState>({
    char: {
      col: 1,
      row: 3,
      pose: 'idle',
      facing: 'se',
      walkPhase: 0,
      blinkTimer: 0,
      excitedTimer: 0,
    },
    path: [],
    waitTimer: 1.6,
    nextBlinkIn: 2.8,
    hoveredId: null,
    hoveredTile: null,
    hoveredWallSlotId: null,
    hitBoxes: [],
    timeSec: 0,
    popAnims: new Map(),
    particles: Array.from({ length: 24 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.6,
      color: '#F2B705',
    })),
  });

  // Trigger elastic pop animation & pixel confetti burst whenever an item is placed or moved
  useEffect(() => {
    if (!lastPlacedEvent) return;
    const sim = simRef.current;
    sim.popAnims.set(lastPlacedEvent.instanceId, 0);

    let burstX = tier.originX;
    let burstY = tier.originY;
    if (lastPlacedEvent.wall) {
      const slot = wallSlots.find(
        (s) =>
          s.wall === lastPlacedEvent.wall &&
          s.coord.col === lastPlacedEvent.coord.col &&
          s.coord.row === lastPlacedEvent.coord.row
      );
      if (slot) {
        const c = getWallSlotScreenCenter(slot, tier);
        burstX = c.x;
        burstY = c.y;
      }
    } else {
      const tileIso = tierGridToIso(lastPlacedEvent.coord.col, lastPlacedEvent.coord.row, tier);
      burstX = tileIso.x;
      burstY = tileIso.y + 4;
    }

    let spawned = 0;
    for (let i = 0; i < sim.particles.length && spawned < 14; i++) {
      const p = sim.particles[i];
      const angle = (spawned / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = 18 + Math.random() * 26;
      p.active = true;
      p.x = burstX;
      p.y = burstY;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed * 0.65 - 24;
      p.life = 0;
      p.maxLife = 0.48 + Math.random() * 0.25;
      p.color = CONFETTI_COLORS[spawned % CONFETTI_COLORS.length];
      spawned++;
    }
  }, [lastPlacedEvent, tier, wallSlots]);

  // Keep character out of newly blocked furniture or expanded board table tiles immediately
  useEffect(() => {
    const sim = simRef.current;
    const blocked = buildBlockedTileSet(furniture, roomLevel, true);
    const curTile: GridCoord = {
      col: Math.round(sim.char.col),
      row: Math.round(sim.char.row),
    };

    if (sim.path.some((step) => blocked.has(coordKey(step)) || !isWithinGrid(step, tier.gridSize))) {
      sim.path = [];
      sim.char.pose = 'idle';
      sim.waitTimer = 0.8;
    }

    if (blocked.has(coordKey(curTile)) || !isWithinGrid(curTile, tier.gridSize)) {
      const walkable = getWalkableTiles(furniture, tier.gridSize, roomLevel);
      if (walkable.length > 0) {
        let nearest = walkable[0];
        let bestDist = Infinity;
        for (const t of walkable) {
          const d = Math.hypot(t.col - curTile.col, t.row - curTile.row);
          if (d < bestDist) {
            bestDist = d;
            nearest = t;
          }
        }
        sim.char.col = nearest.col;
        sim.char.row = nearest.row;
        sim.char.pose = 'idle';
        sim.path = [];
      }
    }
  }, [furniture, roomLevel, tier.gridSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const stepSimulation = (dt: number) => {
      const sim = simRef.current;
      const { furniture: currentFurniture, editMode: inEditMode, tier: curTier } = propsRef.current;
      const char = sim.char;

      sim.timeSec += dt;

      sim.popAnims.forEach((progress, key) => {
        const next = progress + dt * 2.4;
        if (next >= 1) {
          sim.popAnims.delete(key);
        } else {
          sim.popAnims.set(key, next);
        }
      });

      for (const p of sim.particles) {
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 68 * dt;
      }

      if (char.blinkTimer > 0) {
        char.blinkTimer = Math.max(0, char.blinkTimer - dt);
      } else {
        sim.nextBlinkIn -= dt;
        if (sim.nextBlinkIn <= 0) {
          char.blinkTimer = 0.14;
          sim.nextBlinkIn = 2.6 + Math.random() * 2.8;
        }
      }

      if (char.excitedTimer > 0) {
        char.excitedTimer = Math.max(0, char.excitedTimer - dt);
        if (char.excitedTimer === 0 && char.pose === 'excited') {
          char.pose = 'idle';
        }
      }

      if (inEditMode) {
        if (char.pose === 'walking') {
          char.pose = 'idle';
          sim.path = [];
        }
        return;
      }

      // Walking along BFS path on dynamic NxN grid
      if (sim.path.length > 0) {
        const nextTile = sim.path[0];
        const dx = nextTile.col - char.col;
        const dy = nextTile.row - char.row;
        const dist = Math.hypot(dx, dy);
        const speed = 1.65 + (curTier.level - 1) * 0.2;

        char.pose = 'walking';
        char.facing = computeFacing(char.col, char.row, nextTile.col, nextTile.row);
        char.walkPhase = (char.walkPhase + dt * 2.8) % 1;

        if (dist <= speed * dt) {
          char.col = nextTile.col;
          char.row = nextTile.row;
          sim.path.shift();

          if (sim.path.length === 0) {
            const seat = currentFurniture.find(
              (f) => f.isSeat && f.coord.col === char.col && f.coord.row === char.row
            );
            if (seat) {
              char.pose = 'sitting';
              char.facing = 'ne';
              sim.waitTimer = 4.5 + Math.random() * 3.5;
            } else {
              char.pose = 'idle';
              char.facing = Math.random() > 0.5 ? 'sw' : 'se';
              sim.waitTimer = 2.4 + Math.random() * 2.8;
            }
          }
        } else {
          char.col += (dx / dist) * speed * dt;
          char.row += (dy / dist) * speed * dt;
        }
      } else if (char.pose !== 'excited') {
        sim.waitTimer -= dt;
        if (sim.waitTimer <= 0) {
          const blocked = buildBlockedTileSet(currentFurniture, curTier.level, true);
          const walkable = getWalkableTiles(currentFurniture, curTier.gridSize, curTier.level);
          const seats = currentFurniture.filter((f) => f.isSeat && f.placement === 'floor');
          const curTile: GridCoord = {
            col: Math.round(char.col),
            row: Math.round(char.row),
          };

          let target: GridCoord | null = null;
          if (seats.length > 0 && char.pose !== 'sitting' && Math.random() < 0.38) {
            const pickSeat = seats[Math.floor(Math.random() * seats.length)];
            target = pickSeat.coord;
          } else if (walkable.length > 0) {
            const candidates = walkable.filter(
              (t) => !(t.col === curTile.col && t.row === curTile.row)
            );
            if (candidates.length > 0) {
              target = candidates[Math.floor(Math.random() * candidates.length)];
            }
          }

          if (target) {
            const path = findGridPath(curTile, target, blocked, curTier.gridSize);
            if (path.length > 0) {
              sim.path = path;
              char.pose = 'walking';
            } else {
              sim.waitTimer = 2.0;
            }
          } else {
            sim.waitTimer = 2.0;
          }
        }
      }
    };

    const renderFrame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      stepSimulation(dt);

      const sim = simRef.current;
      const {
        tier: curTier,
        wallSlots: curWallSlots,
        furniture: curFurniture,
        appearance: curAppearance,
        season: curSeason,
        showGrid: curShowGrid,
        editMode: curEditMode,
        occupiedTiles: curOccupied,
        occupiedWallSlots: curOccupiedWalls,
        isPlacingWall: curPlacingWall,
        isPlacingFloor: curPlacingFloor,
      } = propsRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, ROOM_CANVAS_W, ROOM_CANVAS_H);

      // 1. Dynamic isometric room shell (6x6, 8x8, or 10x10)
      drawRoomShell(
        ctx,
        curShowGrid,
        sim.hoveredTile,
        curSeason,
        {
          active: curEditMode,
          occupiedTiles: curOccupied,
          canPlaceTarget: curPlacingFloor,
          placingWall: curPlacingWall,
        },
        curTier
      );

      // 2. Fixed Wall Architecture (Campus Window, Marmara 1883 Wall Crest Plaque, Corkboard)
      const windowItem = curFurniture.find((f) => f.id === 'campus_window');
      const corkItem = curFurniture.find((f) => f.id === 'corkboard');

      const windowBox = drawCampusWindow(
        ctx,
        sim.timeSec,
        curSeason,
        !curEditMode && sim.hoveredId === windowItem?.instanceId,
        curTier
      );
      const marmaraPlaqueBox = drawClubPennant(
        ctx,
        curTier,
        !curEditMode && sim.hoveredId === 'marmara_wall_plaque'
      );
      const corkBox = drawCorkboard(
        ctx,
        sim.timeSec,
        !curEditMode && sim.hoveredId === corkItem?.instanceId,
        curTier
      );

      // 2b. Highlight Wall Mounting Slots when placing or moving a wall item in Edit Mode
      if (curPlacingWall) {
        drawWallSlotOverlays(ctx, curTier, curWallSlots, curOccupiedWalls, sim.hoveredWallSlotId);
      }

      // Collect warm lighting positions for the soft glow pass
      const warmGlows: Array<{ x: number; y: number; radius: number; tint: 'warm' | 'festive' }> = [];

      // 2c. Draw editable player WALL DECOR items on left & right back walls!
      const wallBoxes: Array<RoomHitBox & { instanceId?: string }> = [];
      for (const item of curFurniture) {
        if (item.placement === 'floor' || item.editable === false) continue;
        const slot = curWallSlots.find(
          (s) =>
            s.wall === item.placement &&
            s.coord.col === item.coord.col &&
            s.coord.row === item.coord.row
        );
        const center = slot
          ? getWallSlotScreenCenter(slot, curTier)
          : getWallSlotScreenCenter(
              { id: 'fallback', wall: item.placement, coord: item.coord, label: '' },
              curTier
            );
        const popProgress = sim.popAnims.get(item.instanceId) ?? 1;
        const isItemHovered = sim.hoveredId === item.instanceId;
        const bounds = drawWallDecorItemSprite(
          ctx,
          item.id,
          center.x,
          center.y,
          item.placement,
          sim.timeSec,
          isItemHovered,
          popProgress,
          curTier.spriteScale
        );
        wallBoxes.push({
          id: item.id,
          label: item.name,
          instanceId: item.instanceId,
          ...bounds,
        });

        const meta = getItemDisplayMeta(item.id);
        if (meta.emitsWarmGlow) {
          warmGlows.push({
            x: center.x,
            y: center.y,
            radius: item.id === 'newyear_string_lights' ? 28 : 24,
            tint: item.id === 'newyear_string_lights' ? 'festive' : 'warm',
          });
        }
      }

      // 3. Depth-sorted floor entities (rugs, board members + growing board table, shop/starter furniture, President)
      const drawables: Array<{
        depth: number;
        draw: () => RoomHitBox & {
          instanceId?: string;
          specialSpeaker?: string;
          specialQuote?: string;
        };
      }> = [];

      // Central Executive Board Table
      const tableDepth =
        curTier.boardTableOrigin.col +
        curTier.boardTableCols * 0.5 +
        curTier.boardTableOrigin.row +
        curTier.boardTableRows * 0.5;
      drawables.push({
        depth: tableDepth,
        draw: () => {
          const b = drawExecutiveBoardTable(
            ctx,
            curTier,
            sim.timeSec,
            !curEditMode && sim.hoveredId === 'board_table'
          );
          return {
            ...b,
            specialSpeaker: `Yönetim Kurulu Masası (Seviye ${curTier.level})`,
            specialQuote:
              curTier.level === 3
                ? '10x10 dev kulüp merkezi! 6 YK üyesi tam kadro büyük etkinlikleri yönetiyor.'
                : curTier.level === 2
                  ? '8x8 geniş ofiste 4 YK üyesi dizüstü başında etkinlik ve sponsorluk yetiştiriyor!'
                  : 'Küçük masada 2 YK üyesi canla başla çalışıyor. Mağazadan odayı genişletebilirsin!',
          };
        },
      });

      // Seated Animated Executive Board Members (2 / 4 / 6)
      curTier.boardMembers.forEach((member, idx) => {
        drawables.push({
          depth: member.col + member.row + 0.05,
          draw: () => {
            const b = drawBoardMemberSprite(
              ctx,
              member,
              curTier,
              sim.timeSec,
              idx,
              !curEditMode && sim.hoveredId === member.id
            );
            return {
              ...b,
              specialSpeaker: member.name,
              specialQuote: member.quotes[Math.floor(sim.timeSec / 8 + idx) % member.quotes.length],
            };
          },
        });
      });

      // Floor furniture items
      for (const item of curFurniture) {
        if (item.placement !== 'floor') continue;
        const popProgress = sim.popAnims.get(item.instanceId) ?? 1;
        const isItemHovered = sim.hoveredId === item.instanceId;
        const meta = getItemDisplayMeta(item.id);

        if (item.id === 'old_desk') {
          drawables.push({
            depth: item.coord.col + item.coord.row + 0.5,
            draw: () => {
              const b = drawOldDesk(
                ctx,
                item.coord.col,
                item.coord.row,
                sim.timeSec,
                sim.char.pose === 'sitting',
                isItemHovered,
                popProgress,
                curTier
              );
              return { ...b, instanceId: item.instanceId };
            },
          });
        } else if (item.id === 'wooden_chair') {
          drawables.push({
            depth: item.coord.col + item.coord.row,
            draw: () => {
              const b = drawWoodenChair(
                ctx,
                item.coord.col,
                item.coord.row,
                isItemHovered,
                popProgress,
                curTier
              );
              return { ...b, instanceId: item.instanceId };
            },
          });
        } else if (item.id === 'potted_plant') {
          drawables.push({
            depth: item.coord.col + item.coord.row,
            draw: () => {
              const b = drawPottedPlant(
                ctx,
                item.coord.col,
                item.coord.row,
                sim.timeSec,
                isItemHovered,
                popProgress,
                curTier
              );
              return { ...b, instanceId: item.instanceId };
            },
          });
        } else {
          // Flat walkable rugs render underneath characters and other items
          const depthOffset = meta.isRug ? -0.65 : 0;
          drawables.push({
            depth: item.coord.col + item.coord.row + depthOffset,
            draw: () => {
              const iso = tierGridToIso(item.coord.col, item.coord.row, curTier);
              const cy = iso.y + curTier.tileH * 0.5;
              const b = drawFurnitureItemSprite(
                ctx,
                item.id,
                iso.x,
                cy,
                sim.timeSec,
                isItemHovered,
                popProgress,
                curTier.spriteScale
              );
              if (meta.emitsWarmGlow) {
                warmGlows.push({
                  x: iso.x,
                  y: cy - Math.round(18 * curTier.spriteScale),
                  radius: item.id === 'corner_floor_lamp' ? 38 : item.id === 'newyear_tree' ? 32 : 26,
                  tint: item.id === 'newyear_tree' ? 'festive' : 'warm',
                });
              }
              return {
                id: item.id,
                label: item.name,
                instanceId: item.instanceId,
                ...b,
              };
            },
          });
        }
      }

      // Club President
      const charDepth = sim.char.col + sim.char.row + 0.15;
      drawables.push({
        depth: charDepth,
        draw: () =>
          drawPresident(
            ctx,
            sim.char,
            curAppearance,
            sim.timeSec,
            !curEditMode && sim.hoveredId === 'president',
            curTier
          ),
      });

      drawables.sort((a, b) => a.depth - b.depth);
      const floorBoxes = drawables.map((d) => d.draw());

      // 4. Warm Lamp & Festive Lighting Glow Pass (soft golden pools without washing out pixel art)
      for (const g of warmGlows) {
        drawWarmLightGlow(ctx, g.x, g.y, g.radius, sim.timeSec, g.tint);
      }

      // 5. Pixel confetti/sparkle particles on top of room
      for (const p of sim.particles) {
        if (!p.active) continue;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
      ctx.globalAlpha = 1;

      sim.hitBoxes = [
        ...floorBoxes.reverse(),
        ...wallBoxes.reverse(),
        {
          ...marmaraPlaqueBox,
          specialSpeaker: 'Marmara Üniversitesi (1883)',
          specialQuote:
            '1883’ten bugüne köklü Marmara geleneği! Fizik Eğitim Kulübü duvarında gururla parlıyor.',
        },
        { ...corkBox, instanceId: corkItem?.instanceId },
        { ...windowBox, instanceId: windowItem?.instanceId },
      ];

      // Sync accessible President hotspot position without React re-renders
      const presBox = floorBoxes.find((b) => b.id === 'president');
      if (presBox && presidentBtnRef.current) {
        presidentBtnRef.current.style.left = `${(presBox.x / ROOM_CANVAS_W) * 100}%`;
        presidentBtnRef.current.style.top = `${(presBox.y / ROOM_CANVAS_H) * 100}%`;
        presidentBtnRef.current.style.width = `${(presBox.w / ROOM_CANVAS_W) * 100}%`;
        presidentBtnRef.current.style.height = `${(presBox.h / ROOM_CANVAS_H) * 100}%`;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toLogicalPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * ROOM_CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * ROOM_CANVAS_H,
    };
  };

  const triggerPresidentTap = (anchorX?: number, anchorY?: number) => {
    if (editMode) return;
    const sim = simRef.current;
    if (sim.char.pose !== 'sitting') {
      sim.path = [];
      sim.char.pose = 'excited';
      sim.char.excitedTimer = 0.65;
      sim.waitTimer = 2.6;
    }
    const presBox = sim.hitBoxes.find((b) => b.id === 'president');
    const xPct =
      anchorX !== undefined
        ? anchorX
        : presBox
          ? (presBox.anchorX / ROOM_CANVAS_W) * 100
          : 50;
    const yPct =
      anchorY !== undefined
        ? anchorY
        : presBox
          ? (presBox.anchorY / ROOM_CANVAS_H) * 100
          : 48;
    propsRef.current.onInspectPresident(xPct, yPct);
  };

  const openEditActionsFor = (item: FurnitureItem) => {
    let x = tier.originX;
    let y = tier.originY;
    if (item.placement === 'floor') {
      const iso = tierGridToIso(item.coord.col, item.coord.row, tier);
      x = iso.x;
      y = iso.y - 14;
    } else {
      const slot = wallSlots.find(
        (s) => s.wall === item.placement && s.coord.col === item.coord.col && s.coord.row === item.coord.row
      );
      if (slot) {
        const c = getWallSlotScreenCenter(slot, tier);
        x = c.x;
        y = c.y - 12;
      }
    }
    setEditPopover({
      instanceId: item.instanceId,
      name: item.name,
      xPercent: (x / ROOM_CANVAS_W) * 100,
      yPercent: (y / ROOM_CANVAS_H) * 100,
    });
  };

  const findWallSlotAtPoint = (pt: { x: number; y: number }): WallSlotSpec | null => {
    let best: WallSlotSpec | null = null;
    let bestDist = 18;
    for (const slot of wallSlots) {
      const c = getWallSlotScreenCenter(slot, tier);
      const d = Math.hypot(pt.x - c.x, pt.y - c.y);
      if (d < bestDist) {
        bestDist = d;
        best = slot;
      }
    }
    return best;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogicalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const sim = simRef.current;

    if (isPlacingWall) {
      const wallSlot = findWallSlotAtPoint(pt);
      sim.hoveredWallSlotId = wallSlot ? wallSlot.id : null;
      sim.hoveredTile = null;
      sim.hoveredId = null;
      const shouldPtr = Boolean(wallSlot && !occupiedWallSlots.has(wallSlot.id));
      if (shouldPtr !== cursorPointer) setCursorPointer(shouldPtr);
      return;
    }

    sim.hoveredWallSlotId = null;

    const hit = sim.hitBoxes.find(
      (b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
    );
    sim.hoveredId = hit ? (hit.instanceId ?? hit.id) : null;

    const tile = isoToGrid(pt.x, pt.y, tier.originX, tier.originY, tier.tileW, tier.tileH);
    sim.hoveredTile = isWithinGrid(tile, tier.gridSize) ? tile : null;

    const shouldBePointer = Boolean(hit || sim.hoveredTile);
    if (shouldBePointer !== cursorPointer) {
      setCursorPointer(shouldBePointer);
    }
  };

  const handlePointerLeave = () => {
    simRef.current.hoveredId = null;
    simRef.current.hoveredTile = null;
    simRef.current.hoveredWallSlotId = null;
    setCursorPointer(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = toLogicalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const sim = simRef.current;
    const tile = isoToGrid(pt.x, pt.y, tier.originX, tier.originY, tier.tileW, tier.tileH);

    // EDIT MODE INTERACTION
    if (editMode) {
      if (isPlacingWall) {
        const slot = findWallSlotAtPoint(pt);
        if (slot && !occupiedWallSlots.has(slot.id)) {
          onPlaceAtWallSlot(slot);
        }
        return;
      }

      if (isPlacingFloor) {
        if (isWithinGrid(tile, tier.gridSize)) {
          onPlaceAtTile(tile);
        }
        return;
      }

      // Tap any editable floor OR wall item -> open Move / Store popover!
      const hit = sim.hitBoxes.find(
        (b) =>
          b.instanceId &&
          pt.x >= b.x &&
          pt.x <= b.x + b.w &&
          pt.y >= b.y &&
          pt.y <= b.y + b.h
      );
      if (hit?.instanceId) {
        const found = furniture.find((f) => f.instanceId === hit.instanceId);
        if (found && found.editable !== false) {
          openEditActionsFor(found);
          return;
        }
      }
      setEditPopover(null);
      return;
    }

    // NORMAL PLAY MODE INTERACTION
    const hit = sim.hitBoxes.find(
      (b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
    );
    if (hit) {
      const xPct = (hit.anchorX / ROOM_CANVAS_W) * 100;
      const yPct = (hit.anchorY / ROOM_CANVAS_H) * 100;
      if (hit.id === 'president') {
        triggerPresidentTap(xPct, yPct);
      } else if (hit.specialSpeaker && hit.specialQuote) {
        onInspectSpecial(hit.specialSpeaker, hit.specialQuote, xPct, yPct);
      } else if (hit.instanceId) {
        propsRef.current.onInspectFurniture(hit.instanceId, xPct, yPct);
      }
      return;
    }

    // Click empty floor tile -> command President to walk there!
    if (isWithinGrid(tile, tier.gridSize)) {
      const blocked = buildBlockedTileSet(propsRef.current.furniture, tier.level, true);
      const startTile: GridCoord = {
        col: Math.round(sim.char.col),
        row: Math.round(sim.char.row),
      };
      const path = findGridPath(startTile, tile, blocked, tier.gridSize);
      if (path.length > 0) {
        sim.path = path;
        sim.char.pose = 'walking';
        onDismissBubble();
      }
    } else {
      onDismissBubble();
    }
  };

  // Dynamic accessible hotspots for placed floor & wall furniture
  const furnitureHotspots = useMemo(() => {
    return furniture.map((item) => {
      if (item.id === 'campus_window') {
        const p = tierGridToIso(0, 2.4, tier);
        return {
          item,
          left: ((p.x - 24) / ROOM_CANVAS_W) * 100,
          top: ((p.y - tier.wallHeight * 0.78) / ROOM_CANVAS_H) * 100,
          width: 16,
          height: 21,
          anchorX: (p.x / ROOM_CANVAS_W) * 100,
          anchorY: ((p.y - tier.wallHeight * 0.82) / ROOM_CANVAS_H) * 100,
        };
      }
      if (item.id === 'corkboard') {
        const p = tierGridToIso(3.0, 0, tier);
        return {
          item,
          left: ((p.x - 20) / ROOM_CANVAS_W) * 100,
          top: ((p.y - tier.wallHeight * 0.76) / ROOM_CANVAS_H) * 100,
          width: 14,
          height: 19,
          anchorX: (p.x / ROOM_CANVAS_W) * 100,
          anchorY: ((p.y - tier.wallHeight * 0.8) / ROOM_CANVAS_H) * 100,
        };
      }
      if (item.placement !== 'floor') {
        const slot = wallSlots.find(
          (s) => s.wall === item.placement && s.coord.col === item.coord.col && s.coord.row === item.coord.row
        );
        const c = slot
          ? getWallSlotScreenCenter(slot, tier)
          : getWallSlotScreenCenter(
              { id: wallSlotKey(item.placement, item.coord), wall: item.placement, coord: item.coord, label: '' },
              tier
            );
        return {
          item,
          left: ((c.x - 11) / ROOM_CANVAS_W) * 100,
          top: ((c.y - 11) / ROOM_CANVAS_H) * 100,
          width: 7.5,
          height: 10,
          anchorX: (c.x / ROOM_CANVAS_W) * 100,
          anchorY: ((c.y - 14) / ROOM_CANVAS_H) * 100,
        };
      }
      const iso = tierGridToIso(item.coord.col, item.coord.row, tier);
      const wPct = item.id === 'old_desk' ? 15 : 8;
      const hPct = 12;
      const leftPct = ((iso.x - (item.id === 'old_desk' ? 14 : 11)) / ROOM_CANVAS_W) * 100;
      const topPct = ((iso.y - 14) / ROOM_CANVAS_H) * 100;
      return {
        item,
        left: leftPct,
        top: topPct,
        width: wPct,
        height: hPct,
        anchorX: (iso.x / ROOM_CANVAS_W) * 100,
        anchorY: ((iso.y - 16) / ROOM_CANVAS_H) * 100,
      };
    });
  }, [furniture, tier, wallSlots]);

  // Accessible floor tile placement buttons when actively placing/moving a FLOOR item in Edit Mode
  const editTileHotspots = useMemo(() => {
    if (!isPlacingFloor) return [];
    const tiles: Array<{ col: number; row: number; left: number; top: number; occupied: boolean }> = [];
    for (let col = 0; col < tier.gridSize; col++) {
      for (let row = 0; row < tier.gridSize; row++) {
        const iso = tierGridToIso(col, row, tier);
        tiles.push({
          col,
          row,
          left: ((iso.x - tier.tileW * 0.25) / ROOM_CANVAS_W) * 100,
          top: ((iso.y + tier.tileH * 0.15) / ROOM_CANVAS_H) * 100,
          occupied: occupiedTiles.has(`${col},${row}`),
        });
      }
    }
    return tiles;
  }, [isPlacingFloor, tier, occupiedTiles]);

  // Accessible wall mounting slot buttons when actively placing/moving a WALL item in Edit Mode
  const editWallSlotHotspots = useMemo(() => {
    if (!isPlacingWall) return [];
    return wallSlots.map((slot) => {
      const c = getWallSlotScreenCenter(slot, tier);
      return {
        slot,
        left: ((c.x - 10) / ROOM_CANVAS_W) * 100,
        top: ((c.y - 10) / ROOM_CANVAS_H) * 100,
        occupied: occupiedWallSlots.has(slot.id),
      };
    });
  }, [isPlacingWall, wallSlots, tier, occupiedWallSlots]);

  const bubbleLeft = speechBubble ? Math.max(18, Math.min(82, speechBubble.xPercent)) : 50;
  const bubbleTop = speechBubble ? Math.max(18, Math.min(72, speechBubble.yPercent)) : 35;

  const popoverLeft = editPopover ? Math.max(20, Math.min(80, editPopover.xPercent)) : 50;
  const popoverTop = editPopover ? Math.max(20, Math.min(75, editPopover.yPercent)) : 40;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden px-1 sm:px-3">
      {/* Room Level Indicator + "Odayı Düzenle" trigger button in normal room mode */}
      {!editMode && (
        <div className="absolute top-2 right-2.5 sm:top-3 sm:right-4 z-20 flex items-center gap-1.5">
          <span
            data-testid="room-level-badge"
            className="hidden sm:inline-flex items-center px-2 py-1.5 bg-[#261915]/95 border-2 border-[#140D0B] text-[11px] font-bold text-[#F2B705] whitespace-nowrap"
          >
            Oda Sv.{tier.level} ({tier.gridSize}x{tier.gridSize}) · {tier.boardMemberCount} YK
          </span>
          <button
            type="button"
            data-testid="edit-room-btn"
            onClick={onEnterEditMode}
            className="pixel-btn min-h-[38px] px-2.5 sm:px-3 py-1.5 bg-[#4A332B] text-[#FFF8E7] text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <PixelEditIcon className="w-4 h-4 shrink-0" />
            <span>Odayı Düzenle</span>
            {inventoryCount > 0 && (
              <span className="text-[#F2B705] font-bold">({inventoryCount})</span>
            )}
          </button>
        </div>
      )}

      <div
        className="relative w-full max-w-[840px] max-h-[calc(100%-24px)] aspect-[4/3] flex items-center justify-center"
        data-testid="club-room-stage"
        data-room-level={tier.level}
        data-grid-size={tier.gridSize}
      >
        <canvas
          ref={canvasRef}
          width={ROOM_CANVAS_W}
          height={ROOM_CANVAS_H}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          data-testid="club-room-canvas"
          className={`w-full h-full pixelated block ${cursorPointer ? 'cursor-pointer' : 'cursor-default'}`}
        />

        {/* Accessible hotspots for all placed furniture (normal inspect OR edit select) */}
        {(!editMode || (!selectedInventoryId && !movingInstanceId)) &&
          furnitureHotspots.map(({ item, left, top, width, height, anchorX, anchorY }) => {
            if (editMode && item.editable === false) {
              return null;
            }
            return (
              <button
                key={item.instanceId}
                type="button"
                data-testid={`furniture-hotspot-${item.id}`}
                aria-label={editMode ? `${item.name} düzenle` : `${item.name} incele`}
                title={item.name}
                onClick={(e) => {
                  e.stopPropagation();
                  if (editMode) {
                    openEditActionsFor(item);
                  } else {
                    onInspectFurniture(item.instanceId, anchorX, anchorY);
                  }
                }}
                onMouseEnter={() => {
                  simRef.current.hoveredId = item.instanceId;
                }}
                onMouseLeave={() => {
                  if (simRef.current.hoveredId === item.instanceId) {
                    simRef.current.hoveredId = null;
                  }
                }}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                }}
                className="absolute z-10 bg-transparent border-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
              />
            );
          })}

        {/* Accessible floor tile placement buttons when placing/moving a FLOOR item in Edit Mode */}
        {editTileHotspots.map((t) => (
          <button
            key={`tile_${t.col}_${t.row}`}
            type="button"
            disabled={t.occupied}
            aria-label={`Kare ${t.col},${t.row} ${t.occupied ? 'dolu' : 'yerleştir'}`}
            data-testid={`grid-tile-${t.col}-${t.row}`}
            onClick={(e) => {
              e.stopPropagation();
              if (!t.occupied) onPlaceAtTile({ col: t.col, row: t.row });
            }}
            onMouseEnter={() => {
              simRef.current.hoveredTile = { col: t.col, row: t.row };
            }}
            onMouseLeave={() => {
              simRef.current.hoveredTile = null;
            }}
            style={{
              left: `${t.left}%`,
              top: `${t.top}%`,
              width: `${(tier.tileW * 0.52 / ROOM_CANVAS_W) * 100}%`,
              height: `${(tier.tileH * 0.65 / ROOM_CANVAS_H) * 100}%`,
            }}
            className="absolute z-20 bg-transparent border-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          />
        ))}

        {/* Accessible WALL SLOT placement buttons when placing/moving a WALL item in Edit Mode */}
        {editWallSlotHotspots.map(({ slot, left, top, occupied }) => (
          <button
            key={slot.id}
            type="button"
            disabled={occupied}
            aria-label={`${slot.label} ${occupied ? 'dolu' : 'duvara as'}`}
            data-testid={`wall-slot-${slot.id}`}
            onClick={(e) => {
              e.stopPropagation();
              if (!occupied) onPlaceAtWallSlot(slot);
            }}
            onMouseEnter={() => {
              simRef.current.hoveredWallSlotId = slot.id;
            }}
            onMouseLeave={() => {
              simRef.current.hoveredWallSlotId = null;
            }}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: '6.5%',
              height: '9%',
            }}
            className="absolute z-20 bg-transparent border-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          />
        ))}

        {/* Accessible moving hotspot tracking the Club President (normal mode only) */}
        {!editMode && (
          <button
            ref={presidentBtnRef}
            type="button"
            aria-label="Kulüp Başkanı ile konuş"
            title="Kulüp Başkanı"
            onClick={(e) => {
              e.stopPropagation();
              triggerPresidentTap();
            }}
            onMouseEnter={() => {
              simRef.current.hoveredId = 'president';
            }}
            onMouseLeave={() => {
              if (simRef.current.hoveredId === 'president') {
                simRef.current.hoveredId = null;
              }
            }}
            style={{ left: '47%', top: '52%', width: '7%', height: '15%' }}
            className="absolute z-20 bg-transparent border-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          />
        )}

        {/* Edit Mode Popover: Move (Taşı) or Store (Depoya Kaldır) */}
        {editMode && editPopover && (
          <div
            role="dialog"
            aria-label={`${editPopover.name} düzenleme seçenekleri`}
            data-testid="edit-item-popover"
            style={{ left: `${popoverLeft}%`, top: `${popoverTop}%` }}
            className="absolute z-30 animate-bubble-pop pointer-events-auto"
          >
            <div className="pixel-box bg-[#382620] text-[#FFF8E7] p-2.5 flex flex-col gap-2 min-w-[170px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#F2B705] truncate">
                  {editPopover.name}
                </span>
                <button
                  type="button"
                  onClick={() => setEditPopover(null)}
                  aria-label="Kapat"
                  className="text-xs font-bold text-[#C8B294] hover:text-white px-1 cursor-pointer"
                >
                  ×
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="popover-move-btn"
                  onClick={() => {
                    onSelectMovingItem(editPopover.instanceId);
                    setEditPopover(null);
                  }}
                  className="pixel-btn flex-1 bg-[#245791] text-[#FFFDF5] px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Taşı
                </button>
                <button
                  type="button"
                  data-testid="popover-store-btn"
                  onClick={() => {
                    onStoreFurniture(editPopover.instanceId);
                    setEditPopover(null);
                  }}
                  className="pixel-btn flex-1 bg-[#9E3829] text-[#FFFDF5] px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Depoya Kaldır
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pixel Speech Bubble on Furniture / Character / Board Member Tap (normal mode) */}
        {!editMode && speechBubble && (
          <div
            key={speechBubble.id}
            role="status"
            aria-live="polite"
            style={{ left: `${bubbleLeft}%`, top: `${bubbleTop}%` }}
            className="absolute z-30 pointer-events-auto animate-bubble-pop max-w-[235px] sm:max-w-[280px]"
          >
            <div className="pixel-box-cream px-3 py-2 text-left relative">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[11px] sm:text-xs font-bold text-[#1D4E89] tracking-wide">
                  {speechBubble.speaker}
                </span>
                <button
                  type="button"
                  onClick={onDismissBubble}
                  aria-label="Konuşma balonunu kapat"
                  className="text-xs font-bold text-[#7A5C4E] hover:text-[#2B1C17] leading-none px-1 cursor-pointer"
                >
                  ×
                </button>
              </div>
              <p className="text-xs sm:text-sm leading-snug text-[#2B1C17] font-medium">
                {speechBubble.text}
              </p>
              <div
                aria-hidden="true"
                className="w-3 h-3 bg-[#FBF2DC] border-r-[3px] border-b-[3px] border-[#2B1C17] rotate-45 absolute left-1/2 -bottom-[8px] -translate-x-1/2"
              />
            </div>
          </div>
        )}

        {/* Floating Resource Delta Texts (+Skor, -₺, +İtibar) */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {floatingTexts.map((ft) => (
            <div
              key={ft.id}
              style={{
                left: `${ft.xPercent}%`,
                top: `${ft.yPercent}%`,
                color: ft.color,
              }}
              className="absolute animate-pixel-float font-pixel text-base sm:text-xl font-bold whitespace-nowrap pixel-text-shadow"
            >
              {ft.text}
            </div>
          ))}
        </div>
      </div>

      {!editMode && (
        <p className="shrink-0 text-[11px] sm:text-xs text-[#A89179] py-0.5 leading-tight text-center px-2 pointer-events-none">
          Eşyalara, YK üyelerine veya başkana dokun · Boş kareye tıkla, başkan yürüsün
        </p>
      )}
    </div>
  );
};
