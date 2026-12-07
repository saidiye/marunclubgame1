import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GRID_SIZE } from '../data/clubConfig';
import {
  buildBlockedTileSet,
  coordKey,
  findGridPath,
  getWalkableTiles,
  gridToIso,
  isoToGrid,
  isWithinGrid,
} from '../game/grid';
import { buildOccupiedFloorTileSet } from '../game/shopLogic';
import { drawFurnitureItemSprite } from '../pixel/FurnitureSprites';
import { PixelEditIcon } from '../pixel/HudIcons';
import {
  CharacterRenderState,
  drawCampusWindow,
  drawClubPennant,
  drawCorkboard,
  drawOldDesk,
  drawPottedPlant,
  drawPresident,
  drawRoomShell,
  drawWoodenChair,
  FacingDir,
  ROOM_CANVAS_H,
  ROOM_CANVAS_W,
  ROOM_ORIGIN_X,
  ROOM_ORIGIN_Y,
  RoomHitBox,
} from '../pixel/pixelSprites';
import {
  ActiveSpeechBubble,
  CampusSeason,
  CharacterAppearance,
  FloatingTextItem,
  FurnitureItem,
  GridCoord,
} from '../types/game';

interface ClubRoomCanvasProps {
  furniture: FurnitureItem[];
  inventoryCount: number;
  appearance: CharacterAppearance;
  season: CampusSeason;
  showGrid: boolean;
  editMode: boolean;
  selectedInventoryId: string | null;
  movingInstanceId: string | null;
  lastPlacedEvent: { instanceId: string; coord: GridCoord; ts: number } | null;
  speechBubble: ActiveSpeechBubble | null;
  floatingTexts: FloatingTextItem[];
  onEnterEditMode: () => void;
  onInspectFurniture: (instanceId: string, xPercent: number, yPercent: number) => void;
  onInspectPresident: (xPercent: number, yPercent: number) => void;
  onPlaceAtTile: (coord: GridCoord) => void;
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
  hitBoxes: Array<RoomHitBox & { instanceId?: string }>;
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
  furniture,
  inventoryCount,
  appearance,
  season,
  showGrid,
  editMode,
  selectedInventoryId,
  movingInstanceId,
  lastPlacedEvent,
  speechBubble,
  floatingTexts,
  onEnterEditMode,
  onInspectFurniture,
  onInspectPresident,
  onPlaceAtTile,
  onSelectMovingItem,
  onStoreFurniture,
  onDismissBubble,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presidentBtnRef = useRef<HTMLButtonElement | null>(null);
  const [cursorPointer, setCursorPointer] = useState(false);
  const [editPopover, setEditPopover] = useState<SelectedEditPopover | null>(null);

  const occupiedTiles = useMemo(
    () => buildOccupiedFloorTileSet(furniture, movingInstanceId ?? undefined),
    [furniture, movingInstanceId]
  );

  // Close item edit popover when leaving edit mode or starting a move/placement
  useEffect(() => {
    if (!editMode || selectedInventoryId || movingInstanceId) {
      setEditPopover(null);
    }
  }, [editMode, selectedInventoryId, movingInstanceId]);

  // Keep latest props in ref for decoupled 60fps canvas loop
  const propsRef = useRef({
    furniture,
    appearance,
    season,
    showGrid,
    editMode,
    occupiedTiles,
    canPlaceTarget: Boolean(selectedInventoryId || movingInstanceId),
    onInspectFurniture,
    onInspectPresident,
    onPlaceAtTile,
  });
  propsRef.current = {
    furniture,
    appearance,
    season,
    showGrid,
    editMode,
    occupiedTiles,
    canPlaceTarget: Boolean(selectedInventoryId || movingInstanceId),
    onInspectFurniture,
    onInspectPresident,
    onPlaceAtTile,
  };

  // Pre-allocate pooled confetti particle ring buffer (zero GC in rAF)
  const simRef = useRef<SimState>({
    char: {
      col: 3,
      row: 3,
      pose: 'idle',
      facing: 'sw',
      walkPhase: 0,
      blinkTimer: 0,
      excitedTimer: 0,
    },
    path: [],
    waitTimer: 1.6,
    nextBlinkIn: 2.8,
    hoveredId: null,
    hoveredTile: null,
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

  // Trigger elastic pop animation & pixel confetti burst whenever an item is placed or moved!
  useEffect(() => {
    if (!lastPlacedEvent) return;
    const sim = simRef.current;
    sim.popAnims.set(lastPlacedEvent.instanceId, 0);

    const tileIso = gridToIso(
      lastPlacedEvent.coord.col,
      lastPlacedEvent.coord.row,
      ROOM_ORIGIN_X,
      ROOM_ORIGIN_Y
    );
    const burstX = tileIso.x;
    const burstY = tileIso.y + 4;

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
  }, [lastPlacedEvent]);

  // Keep character out of newly blocked furniture tiles immediately when room layout changes
  useEffect(() => {
    const sim = simRef.current;
    const blocked = buildBlockedTileSet(furniture);
    const curTile: GridCoord = {
      col: Math.round(sim.char.col),
      row: Math.round(sim.char.row),
    };

    if (sim.path.some((step) => blocked.has(coordKey(step)))) {
      sim.path = [];
      sim.char.pose = 'idle';
      sim.waitTimer = 0.8;
    }

    if (blocked.has(coordKey(curTile))) {
      const walkable = getWalkableTiles(furniture);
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
  }, [furniture]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const stepSimulation = (dt: number) => {
      const sim = simRef.current;
      const { furniture: currentFurniture, editMode: inEditMode } = propsRef.current;
      const char = sim.char;

      sim.timeSec += dt;

      // Advance pop-bounce animations
      sim.popAnims.forEach((progress, key) => {
        const next = progress + dt * 2.4;
        if (next >= 1) {
          sim.popAnims.delete(key);
        } else {
          sim.popAnims.set(key, next);
        }
      });

      // Advance pooled confetti particles
      for (const p of sim.particles) {
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 68 * dt; // gravity
      }

      // Natural blinking timer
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

      // Pause autonomous walking while player is rearranging furniture
      if (inEditMode) {
        if (char.pose === 'walking') {
          char.pose = 'idle';
          sim.path = [];
        }
        return;
      }

      // Walking along BFS path on 6x6 grid
      if (sim.path.length > 0) {
        const nextTile = sim.path[0];
        const dx = nextTile.col - char.col;
        const dy = nextTile.row - char.row;
        const dist = Math.hypot(dx, dy);
        const speed = 1.65;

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
          const blocked = buildBlockedTileSet(currentFurniture);
          const walkable = getWalkableTiles(currentFurniture);
          const seats = currentFurniture.filter((f) => f.isSeat && f.placement === 'floor');
          const curTile: GridCoord = {
            col: Math.round(char.col),
            row: Math.round(char.row),
          };

          let target: GridCoord | null = null;
          if (seats.length > 0 && char.pose !== 'sitting' && Math.random() < 0.4) {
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
            const path = findGridPath(curTile, target, blocked);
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
        furniture: curFurniture,
        appearance: curAppearance,
        season: curSeason,
        showGrid: curShowGrid,
        editMode: curEditMode,
        occupiedTiles: curOccupied,
        canPlaceTarget,
      } = propsRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, ROOM_CANVAS_W, ROOM_CANVAS_H);

      // 1. Isometric room shell & 6x6 floor (with green/red Edit Mode grid overlay!)
      drawRoomShell(ctx, curShowGrid, sim.hoveredTile, curSeason, {
        active: curEditMode,
        occupiedTiles: curOccupied,
        canPlaceTarget,
      });

      // 2. Wall items
      const windowItem = curFurniture.find((f) => f.id === 'campus_window');
      const corkItem = curFurniture.find((f) => f.id === 'corkboard');

      const windowBox = drawCampusWindow(
        ctx,
        sim.timeSec,
        curSeason,
        !curEditMode && sim.hoveredId === windowItem?.instanceId
      );
      drawClubPennant(ctx);
      const corkBox = drawCorkboard(
        ctx,
        sim.timeSec,
        !curEditMode && sim.hoveredId === corkItem?.instanceId
      );

      // 3. Depth-sorted floor entities (all starter + shop items + President)
      const drawables: Array<{
        depth: number;
        draw: () => RoomHitBox & { instanceId?: string };
      }> = [];

      for (const item of curFurniture) {
        if (item.placement !== 'floor') continue;
        const popProgress = sim.popAnims.get(item.instanceId) ?? 1;
        const isItemHovered = sim.hoveredId === item.instanceId;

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
                popProgress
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
                popProgress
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
                popProgress
              );
              return { ...b, instanceId: item.instanceId };
            },
          });
        } else {
          // Any of the 18 Stage-3 Shop items!
          drawables.push({
            depth: item.coord.col + item.coord.row,
            draw: () => {
              const iso = gridToIso(
                item.coord.col,
                item.coord.row,
                ROOM_ORIGIN_X,
                ROOM_ORIGIN_Y
              );
              const b = drawFurnitureItemSprite(
                ctx,
                item.id,
                iso.x,
                iso.y + 9,
                sim.timeSec,
                isItemHovered,
                popProgress
              );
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

      // Add Club President (slightly higher tie-breaker depth when sitting on a seat tile)
      const charDepth = sim.char.col + sim.char.row + 0.15;
      drawables.push({
        depth: charDepth,
        draw: () =>
          drawPresident(
            ctx,
            sim.char,
            curAppearance,
            sim.timeSec,
            !curEditMode && sim.hoveredId === 'president'
          ),
      });

      drawables.sort((a, b) => a.depth - b.depth);
      const floorBoxes = drawables.map((d) => d.draw());

      // 4. Draw pixel confetti/sparkle particles on top of room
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
    const iso = gridToIso(item.coord.col, item.coord.row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    setEditPopover({
      instanceId: item.instanceId,
      name: item.name,
      xPercent: (iso.x / ROOM_CANVAS_W) * 100,
      yPercent: ((iso.y - 14) / ROOM_CANVAS_H) * 100,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogicalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const sim = simRef.current;

    const hit = sim.hitBoxes.find(
      (b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
    );
    sim.hoveredId = hit ? (hit.instanceId ?? hit.id) : null;

    const tile = isoToGrid(pt.x, pt.y, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
    sim.hoveredTile = isWithinGrid(tile) ? tile : null;

    const shouldBePointer = Boolean(hit || sim.hoveredTile);
    if (shouldBePointer !== cursorPointer) {
      setCursorPointer(shouldBePointer);
    }
  };

  const handlePointerLeave = () => {
    simRef.current.hoveredId = null;
    simRef.current.hoveredTile = null;
    setCursorPointer(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = toLogicalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const sim = simRef.current;
    const tile = isoToGrid(pt.x, pt.y, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);

    // EDIT MODE INTERACTION
    if (editMode) {
      // If actively placing from inventory OR moving a room item -> click tile to place!
      if (selectedInventoryId || movingInstanceId) {
        if (isWithinGrid(tile)) {
          onPlaceAtTile(tile);
        }
        return;
      }

      // Otherwise check if user tapped an existing editable floor item -> open Move / Store popover!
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
        if (found && found.placement === 'floor' && found.editable !== false) {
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
      } else if (hit.instanceId) {
        propsRef.current.onInspectFurniture(hit.instanceId, xPct, yPct);
      }
      return;
    }

    // Click empty floor tile -> command President to walk there!
    if (isWithinGrid(tile)) {
      const blocked = buildBlockedTileSet(propsRef.current.furniture);
      const startTile: GridCoord = {
        col: Math.round(sim.char.col),
        row: Math.round(sim.char.row),
      };
      const path = findGridPath(startTile, tile, blocked);
      if (path.length > 0) {
        sim.path = path;
        sim.char.pose = 'walking';
        onDismissBubble();
      }
    } else {
      onDismissBubble();
    }
  };

  // Compute dynamic accessible hotspots for placed furniture (normal play or selecting in edit mode)
  const furnitureHotspots = useMemo(() => {
    return furniture.map((item) => {
      if (item.id === 'campus_window') {
        return {
          item,
          left: 21.5,
          top: 21,
          width: 20,
          height: 24,
          anchorX: 32,
          anchorY: 23,
        };
      }
      if (item.id === 'corkboard') {
        return {
          item,
          left: 64.5,
          top: 20,
          width: 17.5,
          height: 23,
          anchorX: 73,
          anchorY: 22,
        };
      }
      const iso = gridToIso(item.coord.col, item.coord.row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
      const wPct = item.id === 'old_desk' ? 18 : 9;
      const hPct = 14;
      const leftPct = ((iso.x - (item.id === 'old_desk' ? 14 : 12)) / ROOM_CANVAS_W) * 100;
      const topPct = ((iso.y - 15) / ROOM_CANVAS_H) * 100;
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
  }, [furniture]);

  // Accessible 6x6 empty-tile click buttons when actively placing/moving in Edit Mode
  const editTileHotspots = useMemo(() => {
    if (!editMode || (!selectedInventoryId && !movingInstanceId)) return [];
    const tiles: Array<{ col: number; row: number; left: number; top: number; occupied: boolean }> =
      [];
    for (let col = 0; col < GRID_SIZE; col++) {
      for (let row = 0; row < GRID_SIZE; row++) {
        const iso = gridToIso(col, row, ROOM_ORIGIN_X, ROOM_ORIGIN_Y);
        tiles.push({
          col,
          row,
          left: ((iso.x - 10) / ROOM_CANVAS_W) * 100,
          top: ((iso.y + 3) / ROOM_CANVAS_H) * 100,
          occupied: occupiedTiles.has(`${col},${row}`),
        });
      }
    }
    return tiles;
  }, [editMode, selectedInventoryId, movingInstanceId, occupiedTiles]);

  const bubbleLeft = speechBubble ? Math.max(18, Math.min(82, speechBubble.xPercent)) : 50;
  const bubbleTop = speechBubble ? Math.max(18, Math.min(72, speechBubble.yPercent)) : 35;

  const popoverLeft = editPopover ? Math.max(20, Math.min(80, editPopover.xPercent)) : 50;
  const popoverTop = editPopover ? Math.max(20, Math.min(75, editPopover.yPercent)) : 40;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden px-1 sm:px-3">
      {/* Floating "Odayı Düzenle" trigger button in normal room mode */}
      {!editMode && (
        <div className="absolute top-2 right-2.5 sm:top-3 sm:right-4 z-20">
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
        className="relative w-full max-w-[820px] max-h-full aspect-[268/206] flex items-center justify-center"
        data-testid="club-room-stage"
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
            if (editMode && (item.placement !== 'floor' || item.editable === false)) {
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

        {/* Accessible 6x6 tile placement buttons when placing/moving an item in Edit Mode */}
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
              width: '7.5%',
              height: '6%',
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

        {/* Pixel Speech Bubble on Furniture / Character Tap (normal mode) */}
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

      {/* Subtle flat control hint anchored cleanly in bottom safe margin (normal mode only) */}
      {!editMode && (
        <p className="text-[11px] sm:text-xs text-[#A89179] mt-0.5 text-center px-2 pointer-events-none">
          Eşyalara veya başkana dokun · Boş kareye tıkla, başkan yürüsün
        </p>
      )}
    </div>
  );
};
