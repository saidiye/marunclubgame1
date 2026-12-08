import { getItemDisplayMeta, getShopItemById } from '../data/shopItems';
import {
  FurnitureItem,
  GameState,
  GridCoord,
  InventoryEntry,
  ResourceDelta,
  ShopItemDefinition,
  ShopItemId,
} from '../types/game';
import { applyResourceDeltas } from './engine';
import { coordKey, isWithinGrid } from './grid';
import {
  getAvailableWallSlots,
  getBoardTableFootprint,
  getRoomGridSize,
  getRoomTierConfig,
  getRoomUpgradeEligibility,
  RoomLevel,
  WallSlotSpec,
} from './roomExpansion';

export interface PurchaseEligibility {
  canBuy: boolean;
  reason: 'locked_score' | 'insufficient_budget' | null;
}

export function getPurchaseEligibility(
  state: GameState,
  item: ShopItemDefinition
): PurchaseEligibility {
  if (state.resources.score < item.minScore) {
    return { canBuy: false, reason: 'locked_score' };
  }
  if (state.resources.budget < item.price) {
    return { canBuy: false, reason: 'insufficient_budget' };
  }
  return { canBuy: true, reason: null };
}

export interface PurchaseResult {
  success: boolean;
  nextState: GameState;
  createdEntry: InventoryEntry | null;
  deltas: ResourceDelta;
}

export function purchaseShopItem(
  state: GameState,
  itemId: ShopItemId,
  idFactory: () => string = () => `inst_${itemId}_${Date.now()}_${Math.floor(Math.random() * 10000)}`
): PurchaseResult {
  const item = getShopItemById(itemId);
  if (!item) {
    return { success: false, nextState: state, createdEntry: null, deltas: {} };
  }

  const check = getPurchaseEligibility(state, item);
  if (!check.canBuy) {
    return { success: false, nextState: state, createdEntry: null, deltas: {} };
  }

  const deltas: ResourceDelta = {
    budget: -item.price,
    score: item.scoreBonus,
    reputation: item.reputationBonus,
  };

  const createdEntry: InventoryEntry = {
    instanceId: idFactory(),
    itemId: item.id,
  };

  const nextResources = applyResourceDeltas(state.resources, deltas, false);
  const nextPurchased = state.purchasedItemIds.includes(item.id)
    ? state.purchasedItemIds
    : [...state.purchasedItemIds, item.id];

  return {
    success: true,
    createdEntry,
    deltas,
    nextState: {
      ...state,
      resources: nextResources,
      inventory: [...state.inventory, createdEntry],
      purchasedItemIds: nextPurchased,
    },
  };
}

/**
 * Returns Set of "col,row" keys occupied by any floor furniture item AND the central board table
 * (excluding an optional instanceId).
 */
export function buildOccupiedFloorTileSet(
  furniture: FurnitureItem[],
  ignoreInstanceId?: string,
  roomLevel?: number
): Set<string> {
  const occupied = new Set<string>();
  for (const item of furniture) {
    if (item.placement !== 'floor') continue;
    if (ignoreInstanceId && item.instanceId === ignoreInstanceId) continue;
    for (const tile of item.footprint) {
      occupied.add(coordKey(tile));
    }
  }
  for (const tile of getBoardTableFootprint(roomLevel)) {
    occupied.add(coordKey(tile));
  }
  return occupied;
}

/**
 * Returns Set of wall slot IDs (e.g. "wall-left_0_4", "wall-right_4_0") currently occupied
 * by editable wall decor items. Completely independent from floor tiles!
 */
export function buildOccupiedWallSlotSet(
  furniture: FurnitureItem[],
  ignoreInstanceId?: string
): Set<string> {
  const occupied = new Set<string>();
  for (const item of furniture) {
    if (item.placement === 'floor') continue;
    if (item.editable === false) continue;
    if (ignoreInstanceId && item.instanceId === ignoreInstanceId) continue;
    occupied.add(`${item.placement}_${item.coord.col}_${item.coord.row}`);
  }
  return occupied;
}

export function wallSlotKey(wall: 'wall-left' | 'wall-right', coord: GridCoord): string {
  return `${wall}_${coord.col}_${coord.row}`;
}

export function computeFootprint(origin: GridCoord, footprintCols = 1): GridCoord[] {
  const tiles: GridCoord[] = [];
  for (let i = 0; i < footprintCols; i++) {
    tiles.push({ col: origin.col + i, row: origin.row });
  }
  return tiles;
}

export function canPlaceAt(
  furniture: FurnitureItem[],
  origin: GridCoord,
  footprintCols = 1,
  ignoreInstanceId?: string,
  gridSize?: number,
  roomLevel?: number
): boolean {
  const resolvedGrid = gridSize ?? getRoomGridSize(roomLevel);
  const occupied = buildOccupiedFloorTileSet(furniture, ignoreInstanceId, roomLevel);
  const tiles = computeFootprint(origin, footprintCols);
  for (const tile of tiles) {
    if (!isWithinGrid(tile, resolvedGrid)) return false;
    if (occupied.has(coordKey(tile))) return false;
  }
  return true;
}

export function canPlaceOnWallSlot(
  furniture: FurnitureItem[],
  slot: WallSlotSpec,
  roomLevel?: number,
  ignoreInstanceId?: string
): boolean {
  const validSlots = getAvailableWallSlots(roomLevel);
  const exists = validSlots.some((s) => s.id === slot.id);
  if (!exists) return false;
  const occupied = buildOccupiedWallSlotSet(furniture, ignoreInstanceId);
  return !occupied.has(slot.id);
}

/**
 * Places a floor inventory item onto a valid empty tile on the room's isometric grid (6x6, 8x8, or 10x10).
 */
export function placeInventoryItem(
  state: GameState,
  instanceId: string,
  targetCoord: GridCoord
): { success: boolean; nextState: GameState; placedItem: FurnitureItem | null } {
  const entryIndex = state.inventory.findIndex((e) => e.instanceId === instanceId);
  if (entryIndex === -1) {
    return { success: false, nextState: state, placedItem: null };
  }

  const entry = state.inventory[entryIndex];
  const meta = getItemDisplayMeta(entry.itemId);
  if (meta.placementKind === 'wall') {
    return { success: false, nextState: state, placedItem: null };
  }

  const gridSize = getRoomGridSize(state.roomLevel);
  if (!canPlaceAt(state.furniture, targetCoord, meta.footprintCols, undefined, gridSize, state.roomLevel)) {
    return { success: false, nextState: state, placedItem: null };
  }

  const placedItem: FurnitureItem = {
    instanceId: entry.instanceId,
    id: entry.itemId,
    name: meta.name,
    placement: 'floor',
    coord: { ...targetCoord },
    footprint: computeFootprint(targetCoord, meta.footprintCols),
    walkable: meta.walkable,
    isSeat: meta.isSeat,
    editable: true,
    quotes: [...meta.quotes],
  };

  const nextInventory = [
    ...state.inventory.slice(0, entryIndex),
    ...state.inventory.slice(entryIndex + 1),
  ];

  return {
    success: true,
    placedItem,
    nextState: {
      ...state,
      furniture: [...state.furniture, placedItem],
      inventory: nextInventory,
    },
  };
}

/**
 * Mounts a wall inventory item onto an open wall decor slot (left or right back wall).
 * Never collides with floor furniture!
 */
export function placeWallInventoryItem(
  state: GameState,
  instanceId: string,
  slot: WallSlotSpec
): { success: boolean; nextState: GameState; placedItem: FurnitureItem | null } {
  const entryIndex = state.inventory.findIndex((e) => e.instanceId === instanceId);
  if (entryIndex === -1) {
    return { success: false, nextState: state, placedItem: null };
  }

  const entry = state.inventory[entryIndex];
  const meta = getItemDisplayMeta(entry.itemId);
  if (meta.placementKind !== 'wall') {
    return { success: false, nextState: state, placedItem: null };
  }

  if (!canPlaceOnWallSlot(state.furniture, slot, state.roomLevel)) {
    return { success: false, nextState: state, placedItem: null };
  }

  const placedItem: FurnitureItem = {
    instanceId: entry.instanceId,
    id: entry.itemId,
    name: meta.name,
    placement: slot.wall,
    coord: { ...slot.coord },
    footprint: [],
    walkable: true,
    editable: true,
    quotes: [...meta.quotes],
  };

  const nextInventory = [
    ...state.inventory.slice(0, entryIndex),
    ...state.inventory.slice(entryIndex + 1),
  ];

  return {
    success: true,
    placedItem,
    nextState: {
      ...state,
      furniture: [...state.furniture, placedItem],
      inventory: nextInventory,
    },
  };
}

/**
 * Moves an existing editable floor furniture item to a new free coordinate on the room grid.
 */
export function moveRoomFurniture(
  state: GameState,
  instanceId: string,
  targetCoord: GridCoord
): { success: boolean; nextState: GameState; movedItem: FurnitureItem | null } {
  const targetIdx = state.furniture.findIndex((f) => f.instanceId === instanceId);
  if (targetIdx === -1) {
    return { success: false, nextState: state, movedItem: null };
  }

  const existing = state.furniture[targetIdx];
  if (existing.placement !== 'floor' || existing.editable === false) {
    return { success: false, nextState: state, movedItem: null };
  }

  const footprintCols = Math.max(1, existing.footprint.length);
  const gridSize = getRoomGridSize(state.roomLevel);
  if (!canPlaceAt(state.furniture, targetCoord, footprintCols, existing.instanceId, gridSize, state.roomLevel)) {
    return { success: false, nextState: state, movedItem: null };
  }

  const movedItem: FurnitureItem = {
    ...existing,
    coord: { ...targetCoord },
    footprint: computeFootprint(targetCoord, footprintCols),
  };

  const nextFurniture = [...state.furniture];
  nextFurniture[targetIdx] = movedItem;

  return {
    success: true,
    movedItem,
    nextState: {
      ...state,
      furniture: nextFurniture,
    },
  };
}

/**
 * Moves an existing editable wall decor item to another free wall mounting slot.
 */
export function moveWallFurniture(
  state: GameState,
  instanceId: string,
  slot: WallSlotSpec
): { success: boolean; nextState: GameState; movedItem: FurnitureItem | null } {
  const targetIdx = state.furniture.findIndex((f) => f.instanceId === instanceId);
  if (targetIdx === -1) {
    return { success: false, nextState: state, movedItem: null };
  }

  const existing = state.furniture[targetIdx];
  if (existing.placement === 'floor' || existing.editable === false) {
    return { success: false, nextState: state, movedItem: null };
  }

  if (!canPlaceOnWallSlot(state.furniture, slot, state.roomLevel, existing.instanceId)) {
    return { success: false, nextState: state, movedItem: null };
  }

  const movedItem: FurnitureItem = {
    ...existing,
    placement: slot.wall,
    coord: { ...slot.coord },
  };

  const nextFurniture = [...state.furniture];
  nextFurniture[targetIdx] = movedItem;

  return {
    success: true,
    movedItem,
    nextState: {
      ...state,
      furniture: nextFurniture,
    },
  };
}

/**
 * Removes an editable floor OR wall item from the room and returns it to the player's inventory (Depo).
 */
export function storeRoomFurniture(
  state: GameState,
  instanceId: string
): { success: boolean; nextState: GameState } {
  const targetIdx = state.furniture.findIndex((f) => f.instanceId === instanceId);
  if (targetIdx === -1) {
    return { success: false, nextState: state };
  }

  const existing = state.furniture[targetIdx];
  if (existing.editable === false) {
    return { success: false, nextState: state };
  }

  const nextFurniture = [
    ...state.furniture.slice(0, targetIdx),
    ...state.furniture.slice(targetIdx + 1),
  ];

  const storedEntry: InventoryEntry = {
    instanceId: existing.instanceId,
    itemId: existing.id,
  };

  return {
    success: true,
    nextState: {
      ...state,
      furniture: nextFurniture,
      inventory: [...state.inventory, storedEntry],
    },
  };
}

/**
 * Safely relocates any editable floor furniture colliding with the central Executive Board Table
 * (used both on room expansion upgrades and when hydrating legacy Firebase saves).
 */
export function relocateFurnitureOffBoardTable(
  furniture: FurnitureItem[],
  roomLevel: RoomLevel
): FurnitureItem[] {
  const gridSize = getRoomGridSize(roomLevel);
  const tableSet = new Set(getBoardTableFootprint(roomLevel).map(coordKey));
  const result = furniture.map((item) => ({
    ...item,
    coord: { ...item.coord },
    footprint: item.footprint.map((t) => ({ ...t })),
  }));

  for (let i = 0; i < result.length; i++) {
    const item = result[i];
    if (item.placement !== 'floor') continue;
    const collides = item.footprint.some((t) => tableSet.has(coordKey(t)));
    if (!collides) continue;

    const footprintCols = Math.max(1, item.footprint.length);
    let moved = false;
    for (let row = 0; row < gridSize && !moved; row++) {
      for (let col = 0; col < gridSize && !moved; col++) {
        if (canPlaceAt(result, { col, row }, footprintCols, item.instanceId, gridSize, roomLevel)) {
          result[i] = {
            ...item,
            coord: { col, row },
            footprint: computeFootprint({ col, row }, footprintCols),
          };
          moved = true;
        }
      }
    }
  }

  return result;
}

export interface RoomUpgradeResult {
  success: boolean;
  reason?: 'already_owned' | 'requires_previous' | 'locked_score' | 'insufficient_budget';
  nextState: GameState;
  deltas: ResourceDelta;
}

/**
 * Expands the club room to Level 2 (8x8, 4 board members) or Level 3 (10x10, 6 board members).
 * Deducts budget, unlocks larger grid + board table + active multiplier, and safely shifts
 * any floor furniture colliding with the enlarged central table.
 */
export function upgradeClubRoom(
  state: GameState,
  targetLevel: RoomLevel
): RoomUpgradeResult {
  const check = getRoomUpgradeEligibility(state, targetLevel);
  if (!check.canUpgrade) {
    return {
      success: false,
      reason: check.reason ?? undefined,
      nextState: state,
      deltas: {},
    };
  }

  const tierCfg = getRoomTierConfig(targetLevel);
  const deltas: ResourceDelta = {
    budget: -tierCfg.price,
  };
  const nextResources = applyResourceDeltas(state.resources, deltas, false);
  const adjustedFurniture = relocateFurnitureOffBoardTable(state.furniture, targetLevel);

  return {
    success: true,
    deltas,
    nextState: {
      ...state,
      resources: nextResources,
      roomLevel: targetLevel,
      boardMemberCount: tierCfg.boardMemberCount,
      furniture: adjustedFurniture,
    },
  };
}
