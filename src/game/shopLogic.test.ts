import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOP_ITEMS, getShopItemById } from '../data/shopItems';
import { createInitialGameState } from './engine';
import { buildBlockedTileSet, findGridPath } from './grid';
import {
  canPlaceAt,
  getPurchaseEligibility,
  moveRoomFurniture,
  placeInventoryItem,
  purchaseShopItem,
  storeRoomFurniture,
} from './shopLogic';

test('shop catalog contains at least 18 unique pixel-art items across all 4 categories', () => {
  assert.ok(SHOP_ITEMS.length >= 18);
  const ids = new Set(SHOP_ITEMS.map((i) => i.id));
  assert.equal(ids.size, SHOP_ITEMS.length);
  const categories = new Set(SHOP_ITEMS.map((i) => i.category));
  assert.equal(categories.size, 4);
});

test('purchase enforces minScore lock and budget check, then awards instant score/reputation bonus', () => {
  const state = createInitialGameState(); // score=120, budget=1250
  const lockedItem = getShopItemById('dual_monitor')!; // minScore=320
  assert.deepEqual(getPurchaseEligibility(state, lockedItem), {
    canBuy: false,
    reason: 'locked_score',
  });

  const samovar = getShopItemById('tea_samovar')!; // minScore=0, price=350
  const bought = purchaseShopItem(state, 'tea_samovar', () => 'inst_samovar_1');
  assert.equal(bought.success, true);
  assert.equal(bought.nextState.resources.budget, state.resources.budget - samovar.price);
  assert.equal(bought.nextState.resources.score, state.resources.score + samovar.scoreBonus);
  assert.equal(
    bought.nextState.resources.reputation,
    state.resources.reputation + samovar.reputationBonus
  );
  assert.equal(bought.nextState.inventory.length, 1);
  assert.equal(bought.nextState.inventory[0].itemId, 'tea_samovar');
});

test('placing, moving, and storing items updates 6x6 collision and character BFS pathfinding', () => {
  const state = createInitialGameState();
  const bought = purchaseShopItem(state, 'tea_samovar', () => 'inst_samovar_1');

  // Cannot place on occupied old_desk tile (1, 1)
  assert.equal(canPlaceAt(bought.nextState.furniture, { col: 1, row: 1 }), false);
  const failedPlace = placeInventoryItem(bought.nextState, 'inst_samovar_1', { col: 1, row: 1 });
  assert.equal(failedPlace.success, false);

  // Can place on empty tile (3, 2)
  const placed = placeInventoryItem(bought.nextState, 'inst_samovar_1', { col: 3, row: 2 });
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

  // Move samovar to (5, 4)
  const moved = moveRoomFurniture(placed.nextState, 'inst_samovar_1', { col: 5, row: 4 });
  assert.equal(moved.success, true);
  assert.deepEqual(moved.movedItem?.coord, { col: 5, row: 4 });

  // Store back into inventory
  const stored = storeRoomFurniture(moved.nextState, 'inst_samovar_1');
  assert.equal(stored.success, true);
  assert.equal(stored.nextState.inventory.length, 1);
  assert.equal(
    stored.nextState.furniture.some((f) => f.instanceId === 'inst_samovar_1'),
    false
  );
});
