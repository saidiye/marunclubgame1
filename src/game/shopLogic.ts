import { GRID_SIZE } from '../data/clubConfig';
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
 * Returns Set of "col,row" keys occupied by any floor furniture item (excluding an optional instanceId).
 */
export function buildOccupiedFloorTileSet(
  furniture: FurnitureItem[],
  ignoreInstanceId?: string
): Set<string> {
  const occupied = new Set<string>();
  for (const item of furniture) {
    if (item.placement !== 'floor') continue;
    if (ignoreInstanceId && item.instanceId === ignoreInstanceId) continue;
    for (const tile of item.footprint) {
      occupied.add(coordKey(tile));
    }
  }
  return occupied;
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
  gridSize = GRID_SIZE
): boolean {
  const occupied = buildOccupiedFloorTileSet(furniture, ignoreInstanceId);
  const tiles = computeFootprint(origin, footprintCols);
  for (const tile of tiles) {
    if (!isWithinGrid(tile, gridSize)) return false;
    if (occupied.has(coordKey(tile))) return false;
  }
  return true;
}

/**
 * Places an inventory item onto a valid empty tile on the 6x6 isometric grid.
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

  if (!canPlaceAt(state.furniture, targetCoord, meta.footprintCols)) {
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
 * Moves an existing editable floor furniture item to a new free coordinate on the 6x6 grid.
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
  if (!canPlaceAt(state.furniture, targetCoord, footprintCols, existing.instanceId)) {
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
 * Removes an editable floor item from the room and returns it to the player's inventory (Depo).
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
  if (existing.placement !== 'floor' || existing.editable === false) {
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
