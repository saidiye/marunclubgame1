import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOP_ITEMS, getShopItemById } from '../data/shopItems';
import { createInitialGameState } from './engine';
import { buildBlockedTileSet, findGridPath } from './grid';
import { computeRoomMultipliers } from './economy';
import { getAvailableWallSlots } from './roomExpansion';
import {
  canPlaceAt,
  getPurchaseEligibility,
  moveRoomFurniture,
  moveWallFurniture,
  placeInventoryItem,
  placeWallInventoryItem,
  purchaseShopItem,
  storeRoomFurniture,
  upgradeClubRoom,
} from './shopLogic';

test('shop catalog contains 34 unique pixel-art items across all 4 shop categories (floor, wall_lamps, marmara, newyear)', () => {
  assert.ok(SHOP_ITEMS.length >= 34);
  const ids = new Set(SHOP_ITEMS.map((i) => i.id));
  assert.equal(ids.size, SHOP_ITEMS.length);
  const categories = new Set(SHOP_ITEMS.map((i) => i.category));
  assert.deepEqual(categories, new Set(['floor', 'wall_lamps', 'marmara', 'newyear']));
});

test('purchase enforces minScore lock and budget check, deducts price, and stores item in inventory', () => {
  const state = createInitialGameState(); // score=50, budget=750
  const lockedItem = getShopItemById('dual_monitor')!; // minScore=700
  assert.deepEqual(getPurchaseEligibility(state, lockedItem), {
    canBuy: false,
    reason: 'locked_score',
  });

  const dispenser = getShopItemById('water_dispenser')!; // minScore=0, price=450
  const bought = purchaseShopItem(state, 'water_dispenser', () => 'inst_dispenser_1');
  assert.equal(bought.success, true);
  assert.equal(bought.nextState.resources.budget, state.resources.budget - dispenser.price);
  assert.equal(bought.nextState.resources.score, state.resources.score);
  assert.equal(bought.nextState.resources.reputation, state.resources.reputation);
  assert.equal(bought.nextState.inventory.length, 1);
  assert.equal(bought.nextState.inventory[0].itemId, 'water_dispenser');
});

test('placing, moving, and storing items updates 6x6 collision and character BFS pathfinding', () => {
  const state = createInitialGameState();
  const bought = purchaseShopItem(state, 'water_dispenser', () => 'inst_dispenser_1');

  // Cannot place on occupied old_desk tile (1, 1) or central board table (2, 4)
  assert.equal(canPlaceAt(bought.nextState.furniture, { col: 1, row: 1 }), false);
  assert.equal(canPlaceAt(bought.nextState.furniture, { col: 2, row: 4 }), false);
  const failedPlace = placeInventoryItem(bought.nextState, 'inst_dispenser_1', { col: 1, row: 1 });
  assert.equal(failedPlace.success, false);

  // Can place on empty tile (3, 2)
  const placed = placeInventoryItem(bought.nextState, 'inst_dispenser_1', { col: 3, row: 2 });
  assert.equal(placed.success, true);
  assert.equal(placed.nextState.inventory.length, 0);

  // Pathfinding avoids newly placed tile (3, 2)
  const blocked = buildBlockedTileSet(placed.nextState.furniture);
  assert.equal(blocked.has('3,2'), true);
  const path = findGridPath({ col: 2, row: 2 }, { col: 4, row: 2 }, blocked);
  assert.ok(path.length > 0);
  assert.equal(
    path.some((p) => p.col === 3 && p.row === 2),
    false
  );

  // Move dispenser to (5, 4)
  const moved = moveRoomFurniture(placed.nextState, 'inst_dispenser_1', { col: 5, row: 4 });
  assert.equal(moved.success, true);
  assert.deepEqual(moved.movedItem?.coord, { col: 5, row: 4 });

  // Store back into inventory
  const stored = storeRoomFurniture(moved.nextState, 'inst_dispenser_1');
  assert.equal(stored.success, true);
  assert.equal(stored.nextState.inventory.length, 1);
  assert.equal(
    stored.nextState.furniture.some((f) => f.instanceId === 'inst_dispenser_1'),
    false
  );
});

test('wall decor mounts on separate back-wall layer without colliding with floor furniture underneath', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    resources: { ...state.resources, budget: 2000, score: 300 },
  };

  // Place a floor item at (0, 0)
  const floorBuy = purchaseShopItem(state, 'corner_cactus', () => 'inst_cactus_0_0');
  assert.equal(floorBuy.success, true);
  const floorPlaced = placeInventoryItem(floorBuy.nextState, 'inst_cactus_0_0', { col: 0, row: 0 });
  assert.equal(floorPlaced.success, true);

  // Buy a wall poster & mount it on wall-left at (0, 0) — must NOT collide with floor cactus!
  const wallBuy = purchaseShopItem(floorPlaced.nextState, 'solar_system_poster', () => 'inst_poster_1');
  assert.equal(wallBuy.success, true);

  // Floor placement API rejects wall items
  const wrongLayer = placeInventoryItem(wallBuy.nextState, 'inst_poster_1', { col: 4, row: 4 });
  assert.equal(wrongLayer.success, false);

  const slots = getAvailableWallSlots(1);
  assert.equal(slots.length, 6);
  const slot0 = slots[0]; // wall-left_0_0
  const slot1 = slots[1]; // wall-left_0_4

  const mounted = placeWallInventoryItem(wallBuy.nextState, 'inst_poster_1', slot0);
  assert.equal(mounted.success, true);
  assert.equal(mounted.placedItem?.placement, 'wall-left');
  assert.equal(mounted.nextState.inventory.length, 0);

  // Move wall poster to another slot
  const movedWall = moveWallFurniture(mounted.nextState, 'inst_poster_1', slot1);
  assert.equal(movedWall.success, true);
  assert.deepEqual(movedWall.movedItem?.coord, slot1.coord);

  // Store wall poster back to inventory
  const storedWall = storeRoomFurniture(movedWall.nextState, 'inst_poster_1');
  assert.equal(storedWall.success, true);
  assert.equal(storedWall.nextState.inventory.length, 1);
});

test('tiered room expansion upgrades 6x6 -> 8x8 -> 10x10, grows board roster, adds multiplier, and relocates colliding furniture', () => {
  let state = createInitialGameState();

  // Cannot skip directly to Level 3
  const skipAttempt = upgradeClubRoom(state, 3);
  assert.equal(skipAttempt.success, false);
  assert.equal(skipAttempt.reason, 'requires_previous');

  // Locked by score initially
  const scoreLocked = upgradeClubRoom(state, 2);
  assert.equal(scoreLocked.success, false);
  assert.equal(scoreLocked.reason, 'locked_score');

  // Give player funds & score, and place an item on (3, 3) which Level 2 board table will occupy
  state = {
    ...state,
    resources: { ...state.resources, score: 600, budget: 6000 },
  };
  const buy = purchaseShopItem(state, 'club_pouf', () => 'inst_pouf_collide');
  const placed = placeInventoryItem(buy.nextState, 'inst_pouf_collide', { col: 3, row: 3 });
  assert.equal(placed.success, true);

  // Upgrade to Level 2 (8x8, 4 board members)
  const lv2 = upgradeClubRoom(placed.nextState, 2);
  assert.equal(lv2.success, true);
  assert.equal(lv2.nextState.roomLevel, 2);
  assert.equal(lv2.nextState.boardMemberCount, 4);
  assert.equal(getAvailableWallSlots(2).length, 10);

  // Relocated pouf must no longer collide with Level 2 board table [(3,3),(4,3),(3,4),(4,4)]
  const movedPouf = lv2.nextState.furniture.find((f) => f.instanceId === 'inst_pouf_collide')!;
  assert.ok(movedPouf);
  assert.notDeepEqual(movedPouf.coord, { col: 3, row: 3 });

  // Level 2 permanent room multiplier bonus (+8% score, +6% rep) stacks with placed furniture
  const multLv2 = computeRoomMultipliers(lv2.nextState.furniture, lv2.nextState.roomLevel);
  assert.ok(multLv2.scoreMultiplierPct >= 8);
  assert.ok(multLv2.reputationMultiplierPct >= 6);

  // Upgrade to Level 3 (10x10, 6 board members)
  const lv3 = upgradeClubRoom(lv2.nextState, 3);
  assert.equal(lv3.success, true);
  assert.equal(lv3.nextState.roomLevel, 3);
  assert.equal(lv3.nextState.boardMemberCount, 6);
  assert.equal(getAvailableWallSlots(3).length, 14);
});
