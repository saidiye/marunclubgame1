import { GRID_SIZE } from '../data/clubConfig';
import { FurnitureItem, GridCoord } from '../types/game';
import { getBoardTableFootprint, getRoomGridSize } from './roomExpansion';

export const ISO_TILE_W = 36;
export const ISO_TILE_H = 18;

export interface Point2D {
  x: number;
  y: number;
}

export function coordKey(c: GridCoord): string {
  return `${c.col},${c.row}`;
}

export function isWithinGrid(c: GridCoord, gridSize = GRID_SIZE): boolean {
  return c.col >= 0 && c.col < gridSize && c.row >= 0 && c.row < gridSize;
}

/**
 * Projects a grid tile top corner (col, row) to logical pixel coordinates
 * relative to the top diamond corner (originX, originY).
 */
export function gridToIso(
  col: number,
  row: number,
  originX: number,
  originY: number,
  tileW = ISO_TILE_W,
  tileH = ISO_TILE_H
): Point2D {
  return {
    x: originX + (col - row) * (tileW / 2),
    y: originY + (col + row) * (tileH / 2),
  };
}

/**
 * Inverse projection from logical canvas coordinates to integer grid coordinates.
 */
export function isoToGrid(
  px: number,
  py: number,
  originX: number,
  originY: number,
  tileW = ISO_TILE_W,
  tileH = ISO_TILE_H
): GridCoord {
  const dx = px - originX;
  const dy = py - originY;
  const halfW = tileW / 2;
  const halfH = tileH / 2;
  const col = Math.floor((dx / halfW + dy / halfH) / 2);
  const row = Math.floor((dy / halfH - dx / halfW) / 2);
  return { col, row };
}

/**
 * Returns a Set of "col,row" keys that block character movement.
 * Includes non-walkable floor furniture AND the central Executive Board Table (when roomLevel is provided or default).
 */
export function buildBlockedTileSet(
  furniture: FurnitureItem[],
  roomLevel?: number,
  includeBoardTable = true
): Set<string> {
  const blocked = new Set<string>();
  for (const item of furniture) {
    if (item.placement !== 'floor') continue;
    if (!item.walkable) {
      for (const tile of item.footprint) {
        blocked.add(coordKey(tile));
      }
    }
  }
  if (includeBoardTable) {
    for (const tile of getBoardTableFootprint(roomLevel)) {
      blocked.add(coordKey(tile));
    }
  }
  return blocked;
}

export function getWalkableTiles(
  furniture: FurnitureItem[],
  gridSize?: number,
  roomLevel?: number
): GridCoord[] {
  const resolvedSize = gridSize ?? getRoomGridSize(roomLevel);
  const blocked = buildBlockedTileSet(furniture, roomLevel, true);
  const walkable: GridCoord[] = [];
  for (let col = 0; col < resolvedSize; col++) {
    for (let row = 0; row < resolvedSize; row++) {
      if (!blocked.has(`${col},${row}`)) {
        walkable.push({ col, row });
      }
    }
  }
  return walkable;
}

/**
 * Breadth-First Search shortest path on the room grid (6x6, 8x8, or 10x10).
 * Returns array of coordinates from the first step to target (excluding start).
 */
export function findGridPath(
  start: GridCoord,
  target: GridCoord,
  blocked: Set<string>,
  gridSize = GRID_SIZE
): GridCoord[] {
  if (!isWithinGrid(start, gridSize) || !isWithinGrid(target, gridSize)) {
    return [];
  }
  if (start.col === target.col && start.row === target.row) {
    return [];
  }
  if (blocked.has(coordKey(target))) {
    return [];
  }

  const queue: GridCoord[] = [start];
  const visited = new Set<string>([coordKey(start)]);
  const parent = new Map<string, GridCoord>();

  const dirs: GridCoord[] = [
    { col: 1, row: 0 },
    { col: -1, row: 0 },
    { col: 0, row: 1 },
    { col: 0, row: -1 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.col === target.col && current.row === target.row) {
      const path: GridCoord[] = [];
      let step: GridCoord | undefined = current;
      while (step && !(step.col === start.col && step.row === start.row)) {
        path.unshift(step);
        step = parent.get(coordKey(step));
      }
      return path;
    }

    for (const d of dirs) {
      const next: GridCoord = { col: current.col + d.col, row: current.row + d.row };
      const key = coordKey(next);
      if (isWithinGrid(next, gridSize) && !visited.has(key) && !blocked.has(key)) {
        visited.add(key);
        parent.set(key, current);
        queue.push(next);
      }
    }
  }

  return [];
}
